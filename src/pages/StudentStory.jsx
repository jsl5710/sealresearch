import React, { useCallback, useRef, useState } from 'react';
import '../story.css';
import { Out } from '../components/Bits';
import { STEPS } from '../components/StepDrawings';
import { calm, Landing, n1, Opening, Stretch } from '../components/StoryDrawings';
import { asset } from '../lib/site';
import { GROUPS, studentAt, withStories } from '../lib/students';
import { useLine } from '../lib/useLine';

/* Each step stands in the opening drawing as a cluster of lines around a blue one. */
const clusters = (steps) => (w, pad) => {
  const n = steps.length;
  const small = w < 700;
  const strands = Math.max(3, Math.min(small ? 9 : 15, 2 * Math.round(60 / n / 2) + 1));
  const span = Math.min(w - pad * 2, n * (small ? 90 : 250));
  const room = span / n;
  const gap = Math.min(small ? 6 : 13, (room * 0.72) / strands);
  const lines = [];
  const regions = steps.map((s, k) => {
    const x = w / 2 - span / 2 + room * (k + 0.5);
    for (let i = 0; i < strands; i++) {
      const o = i - (strands - 1) / 2;
      lines.push({ ...s, id: `${k}-${i}`, group: k, high: o === 0, x: x + o * gap });
    }
    return { step: s, x, room };
  });
  return { lines, regions };
};
const year = (s) => (s.date || '').slice(0, 4);
const names = (regions, w, small) => regions.map(({ step, x, room }, k) => {
  // Full names where they fit, then years, then only the first and last.
  const text = room > 150 && !small ? step.label : year(step) || (room > 60 || k === 0 ? step.label : '');
  if (room < 60 && k > 0 && k < regions.length - 1) return null;
  if (!text) return null;
  const at = Math.min(w - text.length * 3.8, Math.max(text.length * 3.8, x));
  return <text key={k} x={n1(at)} y="14" textAnchor="middle">{text}</text>;
});

const Items = ({ list }) => (
  <ul className="items">
    {list.map((p) => (
      <li key={p.title}>{p.url ? <Out href={p.url}>{p.title}</Out> : p.title}{p.where && <span>, {p.where}</span>}{p.when && <span>, {p.when}</span>}</li>
    ))}
  </ul>
);

const Step = ({ n, step, side }) => (
  <section className={`step ${side}`}>
    <div className="words" data-track>
      <h2><span>{String(n).padStart(2, '0')}</span> {step.label}{step.when && `, ${step.when}`}</h2>
      {step.title && <p className="what">{step.title}</p>}
      {step.where && !step.items && step.where !== step.title && <p className="note">{step.where}</p>}
      {step.text && <p>{step.text}</p>}
      {step.items?.length > 0 && <Items list={step.items} />}
      {step.url && !step.items && <p className="papers"><Out href={step.url}>{step.link || ({ paper: 'Read the paper', preprint: 'Read the preprint' }[step.kind] || 'Read more')}</Out></p>}
    </div>
    <Stretch fig={STEPS[step.kind] || STEPS.other} side={side} s={step} />
  </section>
);

const Path = ({ student }) => {
  const root = useRef(null);
  const pin = useRef(null);
  const start = useRef(null);
  const [over, setOver] = useState(null);
  useLine(root);
  const { steps } = student;
  const place = useCallback((w, pad) => clusters(steps)(w, pad), [steps]);
  const on = over == null ? null : steps[over];
  const half = Math.ceil(steps.length / 2);
  const others = withStories.filter((s) => s.id !== student.id);
  const next = others.length ? withStories[(withStories.findIndex((s) => s.id === student.id) + 1) % withStories.length] : null;
  const row = (list, from) => list.map((s, i) => <Step key={from + i} n={from + i + 1} step={s} side={(from + i) % 2 ? 'left' : 'right'} />);

  return (
    <div className="story path" ref={root}>
      <header className="opening-pin" ref={pin}>
        <div className="opening-view">
          <div className="who">
            {student.photo && <img src={asset(student.photo)} alt="" width="88" height="88" />}
            <div>
              <h1><span>{student.name}.</span> <span className="rest">{student.headline || 'Each cluster of lines is a step on the way.'}</span></h1>
              <p>{GROUPS[student.group]}{student.role && `. ${student.role}`}</p>
            </div>
          </div>
          <Opening pin={pin} over={over} onOver={(i) => setOver(i)} place={place} names={names} />
          <div className="opening-foot">
            <button type="button" onClick={() => start.current.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })}>Follow the line</button>
            <p>{on
              ? <><b>{on.label}{on.when && `, ${on.when}`}</b><br />{on.title || on.items?.[0]?.title}</>
              : `${steps.length} ${steps.length === 1 ? 'step' : 'steps'} in ${student.short || student.name.split(' ')[0]}’s research story.`}</p>
          </div>
        </div>
      </header>

      <div className="line-page">
        <div ref={start}><Stretch kind="join" /></div>
        {row(steps.slice(0, half), 0)}
        {student.quote && (
          <section className="step say">
            <div className="words" data-track>
              <p>“{student.quote}”</p>
              {student.keywords?.length > 0 && <p className="note">{student.keywords.join(', ')}</p>}
            </div>
            <Stretch kind="line" />
          </section>
        )}
        {row(steps.slice(half), half)}
        <section className="step say last">
          <div className="words" data-track>
            <p>{student.next || 'The line goes on.'}</p>
            <p className="papers">
              {student.links?.website && <Out href={student.links.website}>{student.short || student.name.split(' ')[0]}’s website</Out>}
              {student.links?.scholar && <Out href={student.links.scholar}>Google Scholar</Out>}
              {student.links?.linkedin && <Out href={student.links.linkedin}>LinkedIn</Out>}
              {student.links?.github && <Out href={student.links.github}>GitHub</Out>}
              {next && <a href={`#story/${next.id}`}>Next: {next.name}</a>}
              <a href="#people">Everyone in the lab</a>
              <a href="#join">Join the lab</a>
            </p>
          </div>
          <Stretch kind="line" />
        </section>
        <Landing />
      </div>
    </div>
  );
};

const StudentStory = ({ who }) => {
  const student = studentAt(who);
  if (student) return <Path student={student} />;
  return (
    <div className="wrap missing">
      <h1 className="display small">This story isn’t here.</h1>
      <p>It may have moved, or the student may have asked us to take it down.</p>
      <p><a href="#people">See everyone in the lab</a></p>
    </div>
  );
};

export default StudentStory;
