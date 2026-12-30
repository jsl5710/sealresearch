import React, { useMemo, useState } from 'react';
import data from '../data/conferences.json';
import { Block, Choices, Out, Statement } from '../components/Bits';
import { VenuesDrawing } from '../components/Drawings';
import { fmtDate, fmtRange, papersAt } from '../lib/site';

const STATUS = { targeting: 'Targeting', submitted: 'Submitted', attending: 'Attending', presented: 'Presented', past: 'Past', published: 'Published' };
const DAY = 86400000;
const daysTo = (d, now) => Math.round((new Date(d).getTime() - now) / DAY);
const isPast = (c, now) => !!c.start && daysTo(c.start, now) < -14;
const fieldName = (id) => data.fields.find((f) => f.id === id)?.label || id;

const Entry = ({ c, now }) => {
  const next = (c.deadlines || []).map((d) => ({ ...d, days: daysTo(d.date, now) })).filter((d) => d.days >= 0).sort((a, b) => a.days - b.days)[0];
  const n = papersAt(c);
  const journal = c.type === 'journal';
  return (
    <li>
      <p className="meta">{journal ? 'Rolling' : fmtRange(c.start, c.end)}<span>{STATUS[c.status] || STATUS.targeting}</span></p>
      <div>
        <h3>{c.site ? <Out href={c.site}>{c.name}</Out> : c.name}</h3>
        <p>{c.long}</p>
        {c.note && !(journal && /^Rolling/.test(c.note)) && <p>{c.note}</p>}
        {next && <p className="venue">Next deadline: {next.label}, {fmtDate(next.date)} <b>{next.days === 0 ? 'today' : `${next.days} day${next.days === 1 ? '' : 's'}`}</b></p>}
        <p className="dim">
          {[!journal && (c.location || 'Location TBA'), fieldName(c.field), n === 0 ? 'No papers yet' : `${n} paper${n === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}
        </p>
      </div>
    </li>
  );
};

const Conferences = () => {
  const [when, setWhen] = useState('upcoming');
  const [field, setField] = useState('all');
  const now = useMemo(() => Date.now(), []);
  const inField = (c) => field === 'all' || c.field === field;
  const meetings = data.conferences.filter((c) => c.type !== 'journal');
  const shown = meetings
    .filter((c) => inField(c) && (when === 'all' || (when === 'past') === isPast(c, now)))
    .sort((a, b) => (a.start || '9999').localeCompare(b.start || '9999'));
  const journals = data.conferences.filter((c) => c.type === 'journal' && inField(c));

  return (
    <div className="page">
      <Statement lead="Where we show up.">Venues we've presented at, are attending, or are targeting for submission — with paper deadlines counted down to the day.</Statement>
      <VenuesDrawing venues={meetings} />
      <div className="filters">
        <Choices label="Time" value={when} onChange={setWhen} options={[{ id: 'upcoming', label: 'Upcoming' }, { id: 'past', label: 'Past' }, { id: 'all', label: 'All' }]} />
        <Choices label="Field" value={field} onChange={setField} options={[{ id: 'all', label: 'All Fields' }, ...data.fields]} />
      </div>
      <Block title="Conferences" note={`${shown.length} shown`}>
        {shown.length > 0
          ? <ol className="entries wide">{shown.map((c) => <Entry key={c.id} c={c} now={now} />)}</ol>
          : <p>No conferences match this filter.</p>}
      </Block>
      {journals.length > 0 && (
        <Block title="Journals" note="Rolling submissions rather than a deadline, so these sit outside the countdown above.">
          <ol className="entries wide">{journals.map((c) => <Entry key={c.id} c={c} now={now} />)}</ol>
        </Block>
      )}
      <Block title="Canonical sources">
        <p>Deadlines are cross-checked against the trackers below. Where a CFP isn't posted yet, we mark deadlines TBA rather than guess.</p>
        <ul className="plainlist">
          {data.sources.map((s) => <li key={s.url}><Out href={s.url}>{s.name}</Out><p>{s.note}</p></li>)}
        </ul>
        <h3>Coming soon: automated tracker</h3>
        <p>
          Same Phase-3 backbone as Grants: a scheduled agent will poll the mlciv.com feed and conference sites, surface
          deadline changes, and auto-PR updates to conferences.json — so the countdowns never go stale.
        </p>
      </Block>
    </div>
  );
};

export default Conferences;
