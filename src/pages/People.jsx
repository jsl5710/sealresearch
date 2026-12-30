import React from 'react';
import people from '../data/people.json';
import courses from '../data/courses.json';
import { Dawn, Out } from '../components/Bits';
import { asset, file, fmtPeriod } from '../lib/site';

const LINK_NAMES = { website: 'Website', cv: 'CV (PDF)', scholar: 'Google Scholar', orcid: 'ORCID', alphaxiv: 'alphaXiv', github: 'GitHub', twitter: 'Twitter/X' };

const Links = ({ links = {} }) => (
  <p className="linkrow">
    {Object.keys(LINK_NAMES).filter((k) => links[k]).map((k) => (
      <Out key={k} href={k === 'cv' ? file(links[k]) : links[k]} rel={k === 'orcid' ? 'me noopener noreferrer' : 'noopener noreferrer'}>{LINK_NAMES[k]}</Out>
    ))}
    {links.email && <a href={`mailto:${links.email}`}>{links.email}</a>}
  </p>
);

const People = () => {
  const { pi, students, alumni, collaborators } = people;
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

      {students.length > 0 && (
        <section className="wrap">
          <h2 className="display small">Students and researchers</h2>
          <div className="cards">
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
      )}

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
              <p className="dim">{c.affiliation}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default People;
