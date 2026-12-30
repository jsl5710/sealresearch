import React, { useEffect, useRef, useState } from 'react';
import { isMember } from '../lib/site';

export const Out = ({ href, children, ...rest }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
);

export const Authors = ({ names }) => names.map((n, i) => (
  <React.Fragment key={n}>
    {i > 0 && ', '}
    {isMember(n) ? <strong>{n}</strong> : n}
  </React.Fragment>
));

/** A row of choices where one is on. */
export const Choices = ({ label, options, value, onChange }) => (
  <div className="choices" role="group" aria-label={label}>
    {options.map((o) => (
      <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
        {o.label}{o.count != null && <span> {o.count}</span>}
      </button>
    ))}
  </div>
);

/** Large opening statement of a reading page: first part in ink, the rest in grey. */
export const Statement = ({ lead, children }) => (
  <header className="statement">
    <h1><span>{lead}</span> <span className="rest">{children}</span></h1>
  </header>
);

/** A titled block of a reading page: name on the left, content on the right. */
export const Block = ({ title, note, id, children }) => (
  <section className="block" id={id}>
    <div className="block-name">
      <h2>{title}</h2>
      {note != null && <p>{note}</p>}
    </div>
    <div className="block-body">{children}</div>
  </section>
);

/** Gradient opening of a color page. */
export const Dawn = ({ title, children, tone = '' }) => (
  <header className={`dawn dawn-page ${tone}`}>
    <div className="wrap">
      <h1 className="display">{title}</h1>
      {children && <p className="lede">{children}</p>}
    </div>
  </header>
);

/** Width of an element in px, so drawings keep readable labels at any size. */
export const useWidth = (initial = 1160) => {
  const ref = useRef(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => { if (el.clientWidth) setW(el.clientWidth); };
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
};
