import React, { useEffect, useMemo, useRef, useState } from 'react';
import story from '../data/story.json';
import { useWidth } from './Bits';
import Seal from './Seal';

/*
 * Drawings for the Research Story page. One line runs from the opening drawing
 * to the end of the page, and each section grows out of it.
 *
 * Every drawing is complete in its markup. The scroll position only sets --p
 * (0 to 1) on the drawing, and the styles hold back whatever lies past it.
 * With reduced motion --p is never set, so everything shows at once.
 */
export const n1 = (v) => Math.round(v * 10) / 10;
const n3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const calm = () => typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* A line that draws itself, starting when the page's line is at `at` (0 to 1). */
export const Line = ({ d, at = 0, over = 0.14, c = '' }) => (
  <path className={`draw ${c}`} pathLength="1" style={{ '--a': n3(at), '--b': n3(over) }} d={d} />
);
/* Anything that fades in at that point instead. */
export const Show = ({ at = 0, over = 0.08, children }) => <g className="show" style={{ '--a': n3(at), '--b': n3(over) }}>{children}</g>;
export const Dot = ({ x, y, r = 3.5, c = '' }) => <circle className={`dot ${c}`} cx={n1(x)} cy={n1(y)} r={r} />;

/* A bell of lines from one point down to a row of dots. */
export const bell = (ax, ay, x, y) => `M${n1(ax)} ${n1(ay)}C${n1(ax)} ${n1(ay + (y - ay) * 0.62)} ${n1(x)} ${n1(ay + (y - ay) * 0.3)} ${n1(x)} ${n1(y)}`;
/* Leave one vertical line, move across and settle on another. */
const shift = (x, y, h) => `C${n1(x[0])} ${n1(y + h * 0.55)} ${n1(x[1])} ${n1(y + h * 0.45)} ${n1(x[1])} ${n1(y + h)}`;

/* ---------------------------------------------------------------- opening */
/* One line per language, west to east. Regions keep room for their names. */
const ROOM = { Americas: 6, 'Middle East': 8.5, 'Southeast Asia': 9.5, 'East Asia': 6, Other: 4 };
const placeLanguages = (w, pad) => {
  const room = story.regions.map((r) => Math.max(r.languages.length, ROOM[r.region] || 0));
  const unit = (w - pad * 2) / (room.reduce((a, b) => a + b, 0) - 1);
  let at = 0;
  const lines = [];
  const regions = story.regions.map((r, k) => {
    const step = room[k] / r.languages.length;
    const xs = r.languages.map((_, i) => pad + unit * (at + step * (i + 0.5) - 0.5));
    r.languages.forEach((l, i) => lines.push({ ...l, x: xs[i] }));
    at += room[k];
    return { name: r.region, x: xs[0], end: xs[xs.length - 1] };
  });
  return { lines, regions };
};
const regionNames = (regions, w, small) => regions.map((r, k) => {
  if (small && !['Americas', 'Europe', 'South Asia', 'Other'].includes(r.name)) return null;
  if (w < 1150 && r.name === 'East Asia') return null;
  const end = k === regions.length - 1;
  return <text key={r.name} x={n1(end ? w : k ? (r.x + r.end) / 2 : 0)} y="14" textAnchor={end ? 'end' : k ? 'middle' : 'start'}>{r.name}</text>;
});
const RINGS = 9;

/*
 * The opening drawing. `place` sets where the lines stand and `names` writes the
 * labels above them. Student pages pass their own; lines that share a `group` are one step.
 */
export const Opening = ({ pin, onOver, over, place = placeLanguages, names: label = regionNames }) => {
  const [ref, w] = useWidth();
  const [h, setH] = useState(560);
  const [tail, setTail] = useState(80);
  const svg = useRef(null);
  const born = useRef(0);
  const fold = useRef(0);
  const small = w < 700;
  const top = 30;
  const cx = w / 2;
  const cy = Math.round(top + (h - top) * 0.6);
  const { lines, regions } = useMemo(() => place(w, small ? 4 : 6), [w, small, place]);

  useEffect(() => {
    const el = ref.current;
    const read = () => {
      if (!el.clientHeight) return;
      setH(el.clientHeight);
      // The line runs on behind the row below, down to the first section.
      setTail(Math.max(0, Math.round(el.parentElement.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom)));
    };
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  // open: 1 is spread to the full row, 0 is folded into a single line.
  const curve = (x, open, rise = 1) => {
    const px = cx + (x - cx) * open;
    const py = cy - (cy - top) * rise;
    return [`M${n1(cx)} ${cy}C${n1(cx)} ${n1(cy - (cy - py) * 0.62)} ${n1(px)} ${n1(cy - (cy - py) * 0.36)} ${n1(px)} ${n1(py)}`, px, py];
  };
  const ring = (t) => {
    const R = Math.min(w * 0.62, 900);
    return [R * t, Math.min(R * 0.24, h - cy - 6) * t];
  };

  useEffect(() => {
    if (calm()) return undefined;
    const paths = svg.current.querySelectorAll('.voice');
    const dots = svg.current.querySelectorAll('.voice-dot');
    const rings = svg.current.querySelectorAll('.ring');
    const names = svg.current.querySelector('.regions');
    const thread = svg.current.querySelector('.first');
    born.current = born.current || performance.now();
    let frame = 0;
    let last = -1;
    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      const box = pin.current.getBoundingClientRect();
      if (box.bottom < 0) return;
      const p = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
      const age = now - born.current;
      fold.current = p;
      if (age < 2600 || p !== last) {
        lines.forEach((l, i) => {
          const far = Math.abs(l.x - cx) / (w / 2);
          const rise = ease(clamp((age - far * 700) / 1500));
          // The outer lines fold first, the middle ones last.
          const open = 1 - ease(clamp((p - (1 - far) * 0.28) / 0.6));
          const [d, x, y] = curve(l.x, open * (0.25 + 0.75 * rise), rise);
          const seen = clamp(open * 6);
          paths[i].setAttribute('d', d);
          paths[i].style.opacity = seen;
          dots[i].setAttribute('cx', n1(x));
          dots[i].setAttribute('cy', n1(y));
          dots[i].style.opacity = seen;
        });
        names.style.opacity = clamp((age - 1500) / 600) * clamp(1 - p * 5);
        pin.current.style.setProperty('--fold', p.toFixed(3));
        thread.style.strokeDashoffset = 1 - clamp((p - 0.35) / 0.6);
        last = p;
      }
      rings.forEach((el, k) => {
        const t = ((k + (now / 5200)) % RINGS) / RINGS;
        const [rx, ry] = ring(t);
        el.setAttribute('rx', n1(rx));
        el.setAttribute('ry', n1(ry));
        el.style.opacity = clamp(t * 6) * clamp((1 - t) * 2.4) * clamp(age / 1800) * clamp(1 - (p - 0.1) * 2);
      });
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [w, h, tail, lines]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (e) => {
    const box = svg.current.getBoundingClientRect();
    const x = e.clientX - box.left;
    if (e.clientY - box.top > cy || fold.current > 0.1) { onOver(null); return; }
    let best = 0;
    lines.forEach((l, i) => { if (Math.abs(l.x - x) < Math.abs(lines[best].x - x)) best = i; });
    onOver(lines[best].group ?? best, lines[best]);
  };

  return (
    <div className="opening-drawing" ref={ref}>
      <svg ref={svg} width={w} height={h} aria-hidden="true" onPointerMove={move} onPointerDown={move} onPointerLeave={() => onOver(null)}>
        <g>
          {Array.from({ length: RINGS }, (_, k) => {
            const t = (k + 0.5) / RINGS;
            const [rx, ry] = ring(t);
            return <ellipse key={k} className="ring" cx={cx} cy={cy} rx={n1(rx)} ry={n1(ry)} style={{ opacity: n1(clamp((1 - t) * 2.4)) }} />;
          })}
        </g>
        <path className="first" pathLength="1" d={`M${n1(cx)} ${top}V${h + tail}`} />
        <g className="regions">
          {label(regions, w, small)}
        </g>
        {lines.map((l, i) => {
          const [d, x, y] = curve(l.x, 1);
          const c = `${l.high ? ' high' : ''}${over === (l.group ?? i) ? ' on' : over != null ? ' off' : ''}`;
          return (
            <g key={l.id || l.name}>
              <path className={`voice${c}`} d={d} />
              <circle className={`voice-dot${c}`} cx={n1(x)} cy={n1(y)} r={small ? 1.7 : 3} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* --------------------------------------------------------------- sections */
/*
 * Each entry gives the height and the drawing. `T` is where the page's line
 * enters and leaves; `a` and `b` bound the free half beside the text.
 */
const Straight = (h) => ({ h, path: ({ T }) => `M${n1(T)} 0V${h}`, body: () => null });

const join = {
  h: 110,
  path: ({ w, T, small }) => (small ? `M${n1(w / 2)} 0${shift([w / 2, T], 0, 110)}` : `M${n1(T)} 0V110`),
  body: () => null,
};

/* 1. One dot per claim collected in the Caribbean. */
const claims = {
  h: 600, hSmall: 500,
  path: ({ T, h }) => `M${n1(T)} 0V${h}`,
  body: ({ T, a, b, h, small }) => {
    const gap = small ? 15 : Math.min(24, (b - a) / 20);
    const cols = Math.min(19, Math.floor((b - a) / gap));
    let y = small ? 60 : 96;
    const y0 = small ? 10 : 40;
    return story.claims.map((c, k) => {
      const rows = Math.ceil(c.count / cols);
      const from = y;
      y += rows * gap + (small ? 54 : 62);
      let d = '';
      for (let i = 0; i < c.count; i++) d += `M${n1(a + 4 + (i % cols) * gap)} ${n1(from + 20 + Math.floor(i / cols) * gap)}h.01`;
      return (
        <g key={c.language}>
          <Line at={(y0 + k * 8) / h} over={0.12 + k * 0.05} d={`M${n1(T)} ${y0 + k * 8}C${n1(T)} ${n1(from - 6)} ${n1(T + (a - T) * 0.4)} ${n1(from - 5)} ${n1(a - 6)} ${n1(from - 5)}`} />
          <Show at={from / h}>
            <Dot x={a - 2} y={from - 5} />
            <text x={n1(a + 10)} y={n1(from)} className="strong">{c.language}<tspan className="soft">, {c.count} claims</tspan></text>
          </Show>
          <Show at={from / h + 0.04} over={0.16}><path className="grain" d={d} /></Show>
        </g>
      );
    });
  },
};

/* 2. Three languages, then eleven, then every language in BLUFF. */
const all = story.regions.flatMap((r) => r.languages);
const growth = {
  h: 1000, hSmall: 720,
  spot: ({ T, a, b, w, small }) => (small ? { x: (a + b) / 2, y: [70, 220, 420], d: [64, 88, 170], half: [26, (b - a) * 0.3, 0] }
    : { x: w * 0.75, y: [110, 290, 590], d: [84, 120, 290], half: [44, Math.min(w * 0.17, 230), 0], back: T }),
  path: (g) => {
    const s = growth.spot(g);
    const end = g.small ? s.x : g.T;
    return `M${n1(g.T)} 0${shift([g.T, s.x], 0, s.y[0] - 20)}V${n1(s.y[1] + s.d[1])}${shift([s.x, end], s.y[1] + s.d[1], s.y[2] - s.y[1] - s.d[1])}V${n1(s.y[2] + s.d[2] - (g.small ? 0 : 0))}${g.small ? shift([end, g.T], s.y[2] + s.d[2], g.h - s.y[2] - s.d[2]) : `V${g.h}`}`;
  },
  body: (g) => {
    const s = growth.spot(g);
    const { h, w, small } = g;
    const fan = (k, count) => Array.from({ length: count }, (_, i) => s.x + s.half[k] * ((2 * i) / (count - 1) - 1));
    const cx = small ? s.x : g.T;
    const lo = small ? g.a - 8 : 6;
    const wide = all.map((l, i) => ({ ...l, x: lo + ((w - lo - 6) * i) / (all.length - 1) }));
    const y3 = s.y[2] + s.d[2];
    return (
      <>
        {[['2022', '3 languages', 3], ['2023', '11 languages', 11]].map(([year, label, count], k) => (
          <g key={year}>
            {fan(k, count).map((x) => <Line key={x} at={s.y[k] / h} over={s.d[k] / h} d={bell(s.x, s.y[k], x, s.y[k] + s.d[k])} />)}
            <Show at={(s.y[k] + s.d[k]) / h - 0.01} over={0.03}>
              {fan(k, count).map((x) => <Dot key={x} x={x} y={s.y[k] + s.d[k]} />)}
              <text x={n1(s.x + 14)} y={n1(s.y[k] + (small ? 2 : 8))} className="strong">{year}<tspan className="soft">, {label}</tspan></text>
            </Show>
          </g>
        ))}
        {wide.map((l) => <Line key={l.name} c={l.high ? 'blue' : ''} at={s.y[2] / h} over={(s.d[2] - 10) / h} d={bell(cx, s.y[2], l.x, y3)} />)}
        <Show at={y3 / h - 0.02} over={0.03}>
          {wide.map((l) => <Dot key={l.name} x={l.x} y={y3} r={small ? 1.7 : 3} c={l.high ? 'blue' : ''} />)}
        </Show>
        <Show at={s.y[2] / h + 0.02}>
          <text x={n1(cx + 14)} y={n1(s.y[2] + (small ? 0 : 6))} className="strong">2026<tspan className="soft">{small ? ', BLUFF' : ', 58 low-resource languages and 20 high-resource'}</tspan></text>
        </Show>
      </>
    );
  },
};

/* 3. One line per dialect, at the detector's score for it. */
const dialects = story.dialects.flatMap((r) => r.list.map((d) => ({ ...d, region: r.region })));
const fifty = {
  h: 860, hSmall: 480,
  path: ({ T, h }) => `M${n1(T)} 0V${h}`,
  body: ({ T, w, h, small, over, onOver }) => {
    const base = small ? 86 : 478;
    const unit = small ? 4.6 : 4.7;
    const lo = small ? T + 12 : 4;
    const hi = w - 4;
    const x = (i) => lo + ((hi - lo) * i) / (dialects.length - 1);
    const y = (f) => base + (story.standard - f) * unit;
    const r = small ? 5 : 11;
    let i = 0;
    const spans = story.dialects.map((g) => { const s = { name: g.region, from: i, to: i + g.list.length - 1 }; i += g.list.length; return s; });
    const jam = dialects.findIndex((d) => d.name === 'Jamaican English');
    const nearest = (e) => {
      const box = e.currentTarget.getBoundingClientRect();
      onOver(clamp(Math.round(((e.clientX - box.left - lo) / (hi - lo)) * (dialects.length - 1)), 0, dialects.length - 1));
    };
    return (
      <>
        <g onPointerMove={nearest} onPointerDown={nearest} onPointerLeave={() => onOver(null)}>
          <rect className="hit" x="0" y={base - 60} width={w} height={h - base + 40} />
          {dialects.map((d, k) => {
            const px = x(k);
            const s = px < T ? -1 : 1;
            const end = y(d.f1);
            const turn = Math.min(r, Math.abs(end - base), Math.abs(px - T));
            const v = end < base ? -1 : 1;
            const c = `${k === jam ? 'blue' : ''} ${over === k ? 'on' : ''}`;
            return (
              <g key={d.name}>
                <Line c={c} at={base / h} over={0.34} d={`M${n1(T)} ${base}H${n1(px - s * turn)}Q${n1(px)} ${base} ${n1(px)} ${n1(base + v * turn)}V${n1(end)}`} />
                <Show at={base / h + 0.3} over={0.06}><Dot x={px} y={end} r={over === k ? 5 : small ? 2 : 3} c={k === jam ? 'blue' : ''} /></Show>
              </g>
            );
          })}
        </g>
        <Show at={base / h + 0.04}>
          {spans.filter((s) => (!small && (w >= 1150 || s.name !== 'Other')) || ['United States', 'Africa', 'Asia-Pacific'].includes(s.name)).map((s) => (
            <text key={s.name} x={n1(s.from ? (s.to === dialects.length - 1 ? w : (x(s.from) + x(s.to)) / 2) : lo)} y={base - (small ? 56 : 58)} textAnchor={s.from ? (s.to === dialects.length - 1 ? 'end' : 'middle') : 'start'}>{s.name}</text>
          ))}
        </Show>
        <Show at={base / h + 0.34}>
          <text className="blue strong" x={n1(x(jam) + 6)} y={n1(small ? y(30) + 24 : y(37) + 40)} textAnchor="end">Jamaican English 37.0</text>
        </Show>
      </>
    );
  },
};

/* 4. Twenty-five texts per disguise. The page's line is the detector. */
const wall = {
  h: 800, hSmall: 660,
  x: ({ w, small }) => w * (small ? 0.66 : 0.77),
  top: (small) => (small ? 60 : 90),
  row: (small) => (small ? 52 : 60),
  path: (g) => {
    const x = wall.x(g);
    const top = wall.top(g.small);
    const end = top + wall.row(g.small) * 10 + 4;
    return `M${n1(g.T)} 0${shift([g.T, x], 0, top - 14)}V${end}${shift([x, g.T], end, g.h - end)}`;
  },
  body: (g) => {
    const { a, w, h, small } = g;
    const x = wall.x(g);
    const top = wall.top(small);
    const row = wall.row(small);
    const pitch = small ? 0.95 : 1.22;
    const from = small ? a : w * 0.53;
    return story.disguises.map((m, k) => {
      const y = top + k * row + 26;
      const through = Math.round(m.rate * 25);
      const pass = new Set(Array.from({ length: through }, (_, i) => Math.floor(((i + 0.5) * 25) / through)));
      let stop = '';
      let go = '';
      for (let i = 0; i < 25; i++) {
        const line = `M${n1(from)} ${n1(y + i * pitch)}H`;
        if (pass.has(i)) go += `${line}${n1(w)}`; else stop += `${line}${n1(x)}`;
      }
      return (
        <g key={m.name}>
          <Show at={(y - 10) / h} over={0.03}>
            <text x={n1(from)} y={n1(y - 6)} className="strong">{m.name}</text>
            <text x={n1(w)} y={n1(y - 6)} textAnchor="end" className="blue">{Math.round(m.rate * 100)}%</text>
          </Show>
          <Line c="hair" at={y / h} over={0.07} d={stop} />
          {go && <Line c="hair blue" at={y / h} over={0.09} d={go} />}
        </g>
      );
    });
  },
};

/* 5. An idea, not a measurement: one check at the end, or guardrails throughout. */
const STAGES = ['Data', 'Pre-training', 'Fine-tuning', 'Release'];
const rails = {
  h: 800, hSmall: 560,
  spot: ({ a, b, small }) => ({ l: a + (b - a) * (small ? 0.27 : 0.25), r: a + (b - a) * (small ? 0.79 : 0.78), y0: small ? 70 : 130, y1: small ? 440 : 640, half: (b - a) * (small ? 0.18 : 0.19) }),
  path: (g) => {
    const s = rails.spot(g);
    const far = s.y1 + 14;
    return `M${n1(g.T)} 0${shift([g.T, s.r], 0, s.y0)}V${far}${shift([s.r, g.T], far, g.h - far)}`;
  },
  body: (g) => {
    const s = rails.spot(g);
    const { h, small } = g;
    const span = s.y1 - s.y0;
    const at = (i) => s.y0 + span * (0.1 + i * 0.27);
    const over = span / h;
    const nine = Array.from({ length: 9 }, (_, i) => i / 4 - 1);
    return (
      <>
        {nine.map((o) => {
          const held = Math.abs(o) < 0.3;
          return <Line key={o} at={s.y0 / h} over={over} d={`M${n1(s.l + o * 7)} ${s.y0}C${n1(s.l + o * 9)} ${n1(s.y0 + span * 0.5)} ${n1(s.l + o * s.half)} ${n1(s.y0 + span * 0.55)} ${n1(s.l + o * s.half)} ${n1(held ? at(3) : s.y1)}`} />;
        })}
        {nine.filter((o) => o).map((o) => {
          let d = `M${n1(s.r + o * 7)} ${s.y0}`;
          for (let k = 1; k <= 48; k++) {
            const y = s.y0 + (span * k) / 48;
            const near = Math.max(...STAGES.map((_, i) => Math.exp(-(((y - at(i)) / (span * 0.07)) ** 2))));
            d += `L${n1(s.r + o * (small ? 17 : 27) * (1 - near * 0.42) * clamp(k / 6, 0.4))} ${n1(y)}`;
          }
          return <Line key={o} at={s.y0 / h} over={over} d={d} />;
        })}
        {STAGES.map((name, i) => (
          <Show key={name} at={at(i) / h} over={0.03}>
            <ellipse className="guard" cx={n1(s.r)} cy={n1(at(i))} rx={small ? 17 : 26} ry={small ? 5 : 7} />
            <text x={n1((s.l + s.r) / 2 + (small ? 13 : 22))} y={n1(at(i) + 5)} textAnchor="middle">{name}</text>
          </Show>
        ))}
        <Show at={at(3) / h} over={0.03}><path className="guard" d={`M${n1(s.l - s.half * 0.36)} ${n1(at(3))}H${n1(s.l + s.half * 0.36)}`} /></Show>
        <Show at={(s.y1 - 10) / h} over={0.03}>
          {nine.filter((o) => Math.abs(o) >= 0.3).map((o) => <Dot key={o} x={s.l + o * s.half} y={s.y1} c="hollow" r={small ? 3 : 4} />)}
          {nine.map((o) => <Dot key={o} x={s.r + o * (small ? 17 : 27)} y={s.y1} r={small ? 2.4 : 3} />)}
          <text className="strong" x={n1(s.l)} y={s.y1 + 28} textAnchor="middle">{small ? 'Afterwards' : 'Repaired afterwards'}</text>
          <text className="strong" x={n1(small ? s.r - 24 : s.r + 44)} y={small ? s.y1 + 28 : s.y1 + 5} textAnchor={small ? 'end' : 'start'}>{small ? 'From the start' : 'Built in from the start'}</text>
        </Show>
      </>
    );
  },
};

/* 6. Three providers, one person, and an outcome not yet known. */
const people = {
  h: 640, hSmall: 480,
  path: ({ T, h }) => `M${n1(T)} 0V${h}`,
  body: ({ T, a, b, h, small }) => {
    const y = small ? 210 : 290;
    const y0 = small ? 20 : 110;
    const d = small ? 74 : 104;
    const x1 = a + (b - a) * (small ? 0.2 : 0.14);
    const px = a + (b - a) * 0.52;
    const x2 = a + (b - a) * (small ? 0.8 : 0.84);
    const s = small ? 0.8 : 1.15;
    return (
      <>
        {[-1, 0, 1].map((k) => (
          <g key={k}>
            <Line at={y0 / h} over={0.16} d={`M${n1(T)} ${y0}C${n1(T)} ${n1(y + k * d)} ${n1(T + (x1 - T) * 0.35)} ${n1(y + k * d)} ${n1(x1)} ${n1(y + k * d)}`} />
            <Line at={y0 / h + 0.16} over={0.16} d={`M${n1(x1)} ${n1(y + k * d)}C${n1((x1 + px) / 2)} ${n1(y + k * d)} ${n1((x1 + px) / 2)} ${n1(y)} ${n1(px - 34 * s)} ${n1(y)}`} />
            <Show at={y0 / h + 0.15}><Dot x={x1} y={y + k * d} r={4.5} /></Show>
          </g>
        ))}
        <Show at={y0 / h + 0.32}>
          <circle className="shape" cx={n1(px)} cy={n1(y - 22 * s)} r={n1(15 * s)} />
          <path className="shape" d={`M${n1(px - 28 * s)} ${n1(y + 36 * s)}C${n1(px - 28 * s)} ${n1(y - 8 * s)} ${n1(px + 28 * s)} ${n1(y - 8 * s)} ${n1(px + 28 * s)} ${n1(y + 36 * s)}Z`} />
        </Show>
        <Show at={y0 / h + 0.4}>
          {[-1, 1].map((k) => <path key={k} className="open" d={`M${n1(px + 34 * s)} ${n1(y)}C${n1((px + x2) / 2 + 10)} ${n1(y)} ${n1((px + x2) / 2)} ${n1(y + k * d * 0.7)} ${n1(x2)} ${n1(y + k * d * 0.7)}`} />)}
          <Dot x={x2} y={y - d * 0.7} r={4.5} c="hollow" />
          <Dot x={x2} y={y + d * 0.7} r={4.5} c="hollow" />
          <text className="strong" x={n1(x1 - (small ? 14 : 0))} y={n1(y + d + 30)} textAnchor={small ? 'start' : 'middle'}>Three AI providers</text>
          <text className="strong" x={n1(px)} y={n1(y - 56 * s)} textAnchor="middle">One person</text>
          <text x={n1(b)} y={n1(y - d * 0.7 - 18)} textAnchor="end">A better decision?</text>
          <text x={n1(b)} y={n1(y + d * 0.7 + 30)} textAnchor="end">False confidence?</text>
        </Show>
      </>
    );
  },
};

const ALL = { claims, growth, fifty, wall, rails, people, join, line: Straight(420), short: Straight(130) };

/** One stretch of the page: the drawing, with the line running through it. */
export const Stretch = ({ kind, fig = ALL[kind], side = 'right', ...rest }) => {
  const [ref, w] = useWidth();
  const small = w < 860;
  const h = (small && fig.hSmall) || fig.h;
  const T = small ? 4 : w / 2;
  const g = { w, h, T, small, a: small ? 30 : side === 'right' ? w * 0.57 : 4, b: small ? w - 4 : side === 'right' ? w - 4 : w * 0.43, ...rest };
  return (
    <div className="stretch" ref={ref} data-track style={{ minHeight: h }}>
      <svg width={w} height={h} aria-hidden="true">
        <path className="draw thread" pathLength="1" style={{ '--a': 0, '--b': 1 }} d={fig.path(g)} />
        {fig.body(g)}
        <circle className="tip" r="4" />
      </svg>
    </div>
  );
};
export { dialects };

/** The end of the line: the lab's seal, balancing it. */
export const Landing = () => {
  const [ref, w] = useWidth();
  const small = w < 860;
  const T = small ? 4 : w / 2;
  const sw = small ? Math.min(w * 0.62, 260) : 380;
  const k = sw / 268;
  const drop = small ? 150 : 130;
  const water = drop + 160 * k;
  const h = water + (small ? 60 : 84);
  const cx = w / 2;
  const left = cx - (118.3 + 4) * k;
  return (
    <div className="stretch landing" ref={ref} data-track data-last style={{ height: n1(h) }}>
      <svg width={w} height={n1(h)} aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map((r) => <Show key={r} at={0.5 + r * 0.05}><ellipse className="ring" cx={n1(left + sw / 2)} cy={n1(water - 8)} rx={n1(Math.min(sw * (0.42 + r * 0.17), w * 0.5 + r * 30))} ry={n1(8 + r * 9)} style={{ opacity: n1(1.1 - r * 0.15) }} /></Show>)}
        <path className="draw thread" pathLength="1" style={{ '--a': 0, '--b': 0.5 }} d={small ? `M${T} 0${shift([T, cx], 0, drop - 14)}` : `M${n1(T)} 0V${drop - 14}`} />
        <Show at={0.48} over={0.02}><circle className="dot blue" cx={n1(cx)} cy={drop - 7} r="8" /></Show>
      </svg>
      <Seal filled className="lander" style={{ width: n1(sw), left: n1(left), top: n1(drop - 1.7 * k), '--seal-line': 2.2 }} />
    </div>
  );
};
