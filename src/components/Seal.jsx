import React from 'react';
import L from '../data/sealLines';

const EYES = [[37.3, 80.5, 6.7, 7.5], [83.3, 94, 7.5, 8]];
const OUTLINE = ['back', 'belly', 'tailA', 'tailB', 'flip', 'left'];
const FACE = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'nose'];

/** The lab's seal. `filled` gives it a body for use over color. */
const Seal = ({ filled = false, className = '', ...rest }) => (
  <svg viewBox="-4 -2 268 166" className={`seal ${className}`} aria-hidden="true" {...rest}>
    <g className="seal-body">
      {filled && (
        <>
          <defs>
            <linearGradient id="seal-coat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset=".55" stopColor="#f1f6fa" />
              <stop offset="1" stopColor="#c9d9e8" />
            </linearGradient>
          </defs>
          <path d={L.skin} fill="url(#seal-coat)" />
        </>
      )}
      <g fill="none" stroke="currentColor" strokeWidth="var(--seal-line, 3.4)" strokeLinecap="round" strokeLinejoin="round">
        {OUTLINE.map((k) => <path key={k} d={L[k]} pathLength="1" />)}
        {FACE.map((k) => <path key={k} d={L[k]} pathLength="1" />)}
      </g>
      <g fill="currentColor" className="seal-eyes">
        {EYES.map(([cx, cy, rx, ry]) => <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} />)}
      </g>
    </g>
  </svg>
);

export default Seal;
