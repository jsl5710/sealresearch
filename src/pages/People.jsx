import React from 'react';
import people from '../data/people.json';
import courses from '../data/courses.json';
import { Dawn, Out } from '../components/Bits';
import { asset, file, fmtPeriod } from '../lib/site';
import { ALL_STUDENTS } from '../lib/students';

const LINK_NAMES = { website: 'Website', cv: 'CV (PDF)', scholar: 'Google Scholar', orcid: 'ORCID', alphaxiv: 'alphaXiv', github: 'GitHub', linkedin: 'LinkedIn', twitter: 'Twitter/X' };

const Links = ({ links = {} }) => (
  <p className="linkrow">
    {Object.keys(LINK_NAMES).filter((k) => links[k]).map((k) => (
      <Out key={k} href={k === 'cv' ? file(links[k]) : links[k]} rel={k === 'orcid' ? 'me noopener noreferrer' : 'noopener noreferrer'}>{LINK_NAMES[k]}</Out>
    ))}
    {links.email && <a href={`mailto:${links.email}`}>{links.email}</a>}
  </p>
);

/* A student's card. The name and the button both open their research story. */
const Student = ({ s }) => {
  const story = s.steps.length > 0 && `#story/${s.id}`;
  return (
    <article className="soft student">
      {s.photo && <img src={asset(s.photo)} alt="" width="320" height="320" loading="lazy" />}
      <h3>{story ? <a href={story}>{s.name}</a> : s.name}</h3>
      {s.role && <p className="dim">{s.role}</p>}
      {s.education.length > 0 && (
        <ul className="schools" aria-label="Education">
          {s.education.map((e) => <li key={e.title + e.where}><b>{e.title}</b>{e.where && <span>{e.where}</span>}{e.when && <span>{e.when}</span>}</li>)}
        </ul>
      )}
      {s.country?.name && <p>From {/^United /.test(s.country.name) ? 'the ' : ''}{s.country.name}</p>}
      {s.bio && <p>{s.bio}</p>}
      <Links links={s.links} />
      {story && <a className="pill" href={story}>Research story<span className="sr-only"> of {s.name}</span></a>}
    </article>
  );
};

/* A card held for a student to come, laid out like a finished one. */
const Place = ({ title }) => (
  <article className="soft student place">
    <svg viewBox="0 0 220 220" fill="none" stroke="#152272" strokeWidth="1.3" aria-hidden="true">
      <circle cx="110" cy="84" r="33" />
      <path d="M44 220c0-52 27-82 66-82s66 30 66 82" />
      <path d="M62 220c0-40 19-64 48-64s48 24 48 64" />
      <path d="M80 220c0-28 11-46 30-46s30 18 30 46" />
    </svg>
    <h3>{title}</h3>
    <p className="dim">Name to come</p>
    <ul className="schools">
      <li><b>Past degrees</b><i aria-hidden="true" /><i aria-hidden="true" /></li>
    </ul>
    <p className="pill">Story to come</p>
  </article>
);

const People = () => {
  const { pi, places = [], students, alumni, collaborators } = people;
  const lab = ALL_STUDENTS.filter((s) => s.group === 'student');
  const mentees = ALL_STUDENTS.filter((s) => s.group === 'mentee');
  // A mentee gets a card once there is something to put on it, and a line until then.
  const full = (s) => s.steps.length + s.education.length > 0 || s.bio;
  const known = mentees.filter(full);
  const named = mentees.filter((s) => !full(s));
  const teaches = (pi.teachesCourseIds || []).map((id) => courses.find((c) => c.id === id)).filter(Boolean);
  return (
    <>
      <Dawn title="The people behind the work." tone="left" />

      <section className="wrap pi">
        <img src={asset(pi.photo)} alt={pi.name} width="1254" height="1254" />
        <div>
          <h2 className="display">{pi.name}</h2>
          <p className="role">{pi.role}<br />{pi.title}</p>
          <p className="big">{pi.bio}</p>
          {teaches.length > 0 && <p>Teaches {teaches.map((c, i) => <React.Fragment key={c.id}>{i > 0 && ' and '}<a href="#courses">{c.title}, {c.term}</a></React.Fragment>)}</p>}
          <Links links={pi.links} />
        </div>
      </section>

      <section className="wrap">
        <h2 className="display small">Appointments</h2>
        <ol className="posts">
          {pi.appointments.map((a) => (
            <li key={a.role + a.program}>
              <p className="when">{fmtPeriod(a.start, a.end)}</p>
              <div>
                <h3>{a.role}</h3>
                <p>{a.program}</p>
                <p className="dim">{a.organization}{a.location ? `, ${a.location}` : ''}</p>
                {a.links?.length > 0 && <p className="linkrow">{a.links.map((l) => <Out key={l.url} href={l.url}>{l.label}</Out>)}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap">
        <h2 className="display small">Lab students</h2>
        <p className="big lede">PhD and master’s students who are admitted to CU Boulder and do their research in SEAL.</p>
        {lab.length + places.length > 0 && (
          <div className={`cards ${(lab.length + places.length) % 4 ? 'three' : 'four'}`}>
            {lab.map((s) => <Student key={s.id} s={s} />)}
            {places.map((t) => <Place key={t} title={t} />)}
          </div>
        )}
        <div className="cards two">
          {students.map((s) => (
            <article key={s.name} className="soft">
              <h3>{s.name}</h3>
              <p className="dim">{s.role}</p>
              <p>{s.bio}</p>
              {/^(Open|Future)/.test(s.name) ? <a className="pill" href="#join">See Join Us</a> : <Links links={s.links} />}
            </article>
          ))}
        </div>
      </section>

      <section className="wrap">
        <h2 className="display small">Mentees</h2>
        <p className="big lede">Students and early researchers, here and at other universities, whom Dr. Lucas mentors on research.</p>
        {known.length > 0 && <div className={known.length > 1 ? 'cards three' : 'cards'}>{known.map((s) => <Student key={s.id} s={s} />)}</div>}
        {named.length > 0 && <ul className="names">{named.map((s) => <li key={s.id}><h3>{s.links?.website ? <Out href={s.links.website}>{s.name}</Out> : s.name}</h3>{s.role && <p className="dim">{s.role}</p>}</li>)}</ul>}
        {mentees.length === 0 && <p className="dim lede">Each mentee’s page goes up once they have looked it over.</p>}
      </section>

      {alumni?.length > 0 && (
        <section className="wrap">
          <h2 className="display small">Alumni</h2>
          <ul className="names">{alumni.map((c) => <li key={c.name}><h3>{c.name}</h3><p>{c.role}</p></li>)}</ul>
        </section>
      )}

      <section className="wrap">
        <h2 className="display small">Collaborators</h2>
        <ul className="names">
          {collaborators.map((c) => (
            <li key={c.name}>
              <h3>{c.links?.website ? <Out href={c.links.website}>{c.name}</Out> : c.name}</h3>
              <p>{c.role}</p>
              {c.affiliation && <p className="dim">{c.affiliation}</p>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default People;
