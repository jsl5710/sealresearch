import React from 'react';
import courses from '../data/courses.json';
import { Block, Out, Statement } from '../components/Bits';
import { ThresholdDrawing } from '../components/Drawings';

const STATUS = { upcoming: 'Upcoming', active: 'In Session', past: 'Past' };

const Courses = () => (
  <div className="page">
    <Statement lead="Teaching at CU Boulder.">Coursework taught by SEAL faculty. Syllabi and materials are shared here when available.</Statement>
    <ThresholdDrawing />
    {courses.map((c) => (
      <Block key={c.id} title={c.title} note={<>{c.code}<br />{c.term}, {STATUS[c.status] || STATUS.past}</>}>
        <p className="big">{c.summary}</p>
        <dl className="facts">
          {c.level && <div><dt>Level</dt><dd>{c.level}</dd></div>}
          {c.instructor && <div><dt>Instructor</dt><dd>{c.instructor}</dd></div>}
          {(c.meetingDays || c.meetingTime) && <div><dt>When</dt><dd>{[c.meetingDays, c.meetingTime].filter(Boolean).join(', ')}</dd></div>}
          {c.location && <div><dt>Where</dt><dd>{c.location}</dd></div>}
        </dl>
        <h3>Topics</h3>
        <ol className="topics">{c.topics.map((t) => <li key={t}>{t}</li>)}</ol>
        <p className="linkrow">
          {c.syllabusUrl && <Out href={c.syllabusUrl}>Syllabus</Out>}
          {c.canvasUrl && <Out href={c.canvasUrl}>Canvas</Out>}
        </p>
      </Block>
    ))}
  </div>
);

export default Courses;
