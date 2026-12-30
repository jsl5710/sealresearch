import React, { useMemo } from 'react';
import joiningMd from '../content/joining.md?raw';
import { mdToHtml } from '../lib/markdown';
import openings from '../data/openings.json';
import programs from '../data/programs.json';
import lab from '../data/lab.json';
import { Dawn, Out } from '../components/Bits';

const STATUS = { open: 'Recruiting', future: 'Future openings', paused: 'On hold' };

const Opening = ({ op }) => (
  <article className={op.status === 'open' ? 'opening' : 'opening later'}>
    <p className="status">{STATUS[op.status] || STATUS.open}{op.term && ` · ${op.term}`}</p>
    <h3>{op.role}</h3>
    <p className="dim">{op.audience}</p>
    <p>{op.description}</p>
    <h4>How to apply</h4>
    <p>{op.howToApply}</p>
  </article>
);

const Join = () => {
  const html = useMemo(() => mdToHtml(joiningMd), []);
  const active = openings.filter((o) => o.status === 'open');
  const future = openings.filter((o) => o.status !== 'open');
  return (
    <>
      <Dawn title="We're building the team." tone="warm">
        If you care about AI that works safely and fairly for everyone — not just English speakers — we want to hear from you.
      </Dawn>

      <section className="wrap before">
        <h2 className="display small">Before you apply</h2>
        <div>
          <p className="big">
            Applying to a PhD often feels like a guessing game — you write a statement for someone whose actual
            priorities you cannot see. This sets out what I am genuinely looking for, what I can offer, and what I
            expect, so you can decide whether SEAL fits before you spend a weekend on an application.
          </p>
          <details>
            <summary className="pill">Read the full statement</summary>
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          </details>
          <p className="dim">
            Covers what we work on, who does well here, how I advise, funding, and how to apply — for PhD, Master's
            and undergraduate researchers.
          </p>
        </div>
      </section>

      <section className="wrap">
        <h2 className="display small">Actively recruiting</h2>
        <div className="cards two">{active.map((op) => <Opening key={op.id} op={op} />)}</div>
      </section>

      {future.length > 0 && (
        <section className="wrap">
          <h2 className="display small">On the horizon</h2>
          <div className="cards two">{future.map((op) => <Opening key={op.id} op={op} />)}</div>
        </section>
      )}

      <section className="wrap">
        <div className="intro">
          <h2 className="display small">Apply to a degree program</h2>
          <p>
            Joining SEAL as a student means being admitted to CU Boulder first. Admission is handled by the department,
            not the lab — so apply through the program that fits your stage, and mention SEAL in your statement.
          </p>
        </div>
        <div className="cards three">
          {programs.map((p) => (
            <article key={p.id} className="soft">
              <h3>{p.degree} in {p.name}</h3>
              <p className="dim">{p.level}</p>
              <p>{p.description}</p>
              <Out className="pill line" href={p.url}>Program details</Out>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div className="mentor">
          <h2 className="display small">A note on mentorship</h2>
          <p className="big">
            SEAL is committed to mentoring students from communities historically underrepresented in AI — including
            first-generation students, international students, and researchers from the Global South and small-island
            developing states. Reach out even if you don't fit a "typical" ML profile. What matters is what you want to
            build, and who you want to build it for.
          </p>
          <a className="pill" href={`mailto:${lab.email}`}>Reach out: {lab.email}</a>
        </div>
      </section>
    </>
  );
};

export default Join;
