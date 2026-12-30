import React, { useMemo, useState } from 'react';
import { useWidth } from './Bits';
import Seal from './Seal';

const n1 = (v) => Math.round(v * 10) / 10;

/*
 * Line drawings for the reading pages. Each is drawn from that page's own
 * data, so it changes when the JSON does. They repeat what the list below
 * them says, so screen readers skip them.
 */

/* ---- News: every item hangs from the timeline and falls to its kind ---- */
export const NewsDrawing = ({ items, tags, tag, onTag }) => {
  const [ref, w] = useWidth();
  const [over, setOver] = useState(null);
  const h = w < 600 ? 230 : 360;
  const x = (i) => 8 + ((w - 16) * i) / Math.max(1, items.length - 1);
  const tx = (t) => (w * (tags.findIndex((o) => o.id === t) + 0.5)) / tags.length;
  const hit = over != null ? items[over] : null;
  const jump = (id) => document.getElementById(`news-${id}`)?.scrollIntoView({ block: 'center' });

  const years = items.reduce((a, it, i) => {
    const y = it.date.slice(0, 4);
    return a.length && a[a.length - 1].y === y ? a : [...a, { y, i }];
  }, []);

  return (
    <figure className="drawing" ref={ref}>
      <p className="readout" aria-hidden="true">
        {hit ? <><b>{hit.when}</b> {hit.title}</> : <span className="hint">Each line is one item. Pick a kind to filter.</span>}
      </p>
      <svg width={w} height={h + 34} aria-hidden="true" onPointerLeave={() => setOver(null)}>
        {years.map(({ y, i }, k) => {
          const next = years[k + 1] ? x(years[k + 1].i) : w;
          return next - x(i) > 34 || k === years.length - 1
            ? <text key={y} x={Math.min(x(i) - 4, w - 32)} y="13">{y}</text> : null;
        })}
        {items.map((it, i) => {
          const on = (!tag || tag === 'all' || it.tag === tag) && (over == null || over === i);
          return (
            <g key={it.id} className={on ? 'ln' : 'ln off'} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(i)} onClick={() => jump(it.id)}>
              <path d={`M${n1(x(i))} 28C${n1(x(i))} ${n1(h * 0.62)} ${n1(tx(it.tag))} ${n1(h * 0.46)} ${n1(tx(it.tag))} ${h + 26}`} pathLength="1" style={{ animationDelay: `${i * 18}ms` }} />
              <path d={`M${n1(x(i))} 28V${n1(h * 0.3)}`} className="grab" />
              <circle cx={n1(x(i))} cy="28" r={over === i ? 5 : 3} />
            </g>
          );
        })}
        {tags.map((t) => <circle key={t.id} cx={n1(tx(t.id))} cy={h + 26} r="3.5" className="dot" />)}
      </svg>
      <div className="feet" style={{ gridTemplateColumns: `repeat(${tags.length}, minmax(0, 1fr))` }}>
        {tags.map((t) => (
          <button key={t.id} type="button" aria-pressed={tag === t.id} onClick={() => onTag(tag === t.id ? 'all' : t.id)}>
            {t.label}<span>{t.count}</span>
          </button>
        ))}
      </div>
    </figure>
  );
};

/* ---- Publications: one arc per year, one dot per paper ---- */
export const PapersDrawing = ({ papers, theme }) => {
  const [ref, w] = useWidth();
  const [over, setOver] = useState(null);
  const years = useMemo(() => [...new Set(papers.map((p) => p.year))].sort((a, b) => a - b), [papers]);
  const R = Math.min(w / 2 - 14, 430);
  const r0 = R * 0.2;
  const step = (R - r0) / Math.max(1, years.length - 1);
  const cx = w / 2;
  const cy = R + 14;

  return (
    <figure className="drawing" ref={ref}>
      <p className="readout" aria-hidden="true">
        {over ? <><b>{over.year}</b> {over.title}</> : <span className="hint">Each arc is a year, each dot a paper. Open dots are not yet peer-reviewed or are theses.</span>}
      </p>
      <svg width={w} height={cy + 30} aria-hidden="true" onPointerLeave={() => setOver(null)}>
        {years.map((y, k) => {
          const r = r0 + step * k;
          const list = papers.filter((p) => p.year === y);
          return (
            <g key={y}>
              <path className="arc" pathLength="1" style={{ animationDelay: `${k * 90}ms` }} d={`M${n1(cx - r)} ${cy}A${n1(r)} ${n1(r)} 0 0 1 ${n1(cx + r)} ${cy}`} />
              {list.map((p, i) => {
                const a = Math.PI * (1 - (i + 1) / (list.length + 1));
                const on = theme === 'all' || p.themes.includes(theme);
                const open = p.type === 'preprint' || p.type === 'thesis';
                return (
                  <circle
                    key={p.id} cx={n1(cx + r * Math.cos(a))} cy={n1(cy - r * Math.sin(a))}
                    r={over === p ? 8 : w < 600 ? 4 : 5.5}
                    className={`paper${open ? ' open' : ''}${on ? '' : ' off'}`}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(p)}
                    onClick={() => document.getElementById(`paper-${p.id}`)?.scrollIntoView({ block: 'center' })}
                  />
                );
              })}
            </g>
          );
        })}
        <path className="arc" d={`M${n1(cx - R - 8)} ${cy}H${n1(cx + R + 8)}`} />
        {years.map((y, k) => (step > 34 || k === 0 || k === years.length - 1 || (k === years.length - 4)) && (
          <text key={y} x={n1(cx + r0 + step * k)} y={cy + 20} textAnchor={w < 600 && k === years.length - 1 ? 'end' : 'middle'}>{y}</text>
        ))}
      </svg>
    </figure>
  );
};

/* ---- Conferences: arcs from Boulder, west to east ---- */
const LONGITUDE = {
  'San Diego': -117, Boulder: -105, 'Montréal': -73.6, Dublin: -6.3, Budapest: 19, Athens: 23.7,
  Macau: 113.5, Jeju: 126.5, Seoul: 127, Vienna: 16.4, Bangkok: 100.5, Singapore: 103.8,
};
const DONE = new Set(['presented', 'published', 'attending']);
export const VenuesDrawing = ({ venues }) => {
  const [ref, w] = useWidth();
  const stops = useMemo(() => {
    const m = new Map([['Boulder', { city: 'Boulder', home: true }]]);
    for (const v of venues) {
      const city = String(v.location || '').split(',')[0];
      if (!(city in LONGITUDE)) continue;
      const s = m.get(city) || { city, done: false };
      s.done = s.done || DONE.has(v.status);
      m.set(city, s);
    }
    return [...m.values()].sort((a, b) => LONGITUDE[a.city] - LONGITUDE[b.city]);
  }, [venues]);
  const pad = w < 600 ? 34 : 60;
  const gap = (w - pad * 2) / Math.max(1, stops.length - 1);
  const x = (i) => pad + gap * i;
  const home = stops.findIndex((s) => s.home);
  const max = Math.max(...stops.map((_, i) => Math.abs(i - home)));
  const H = Math.min((gap * max) / 2, 330);
  const base = H + 14;

  return (
    <figure className="drawing" ref={ref}>
      <p className="readout" aria-hidden="true"><span className="hint">From Boulder, west to east. Solid lines are venues we have been part of, dashed lines are ones we are targeting.</span></p>
      <svg width={w} height={base + 92} aria-hidden="true">
        <path className="arc" d={`M0 ${base}H${w}`} />
        {stops.map((s, i) => !s.home && (() => {
          const rx = Math.abs(x(i) - x(home)) / 2;
          const ry = Math.min(rx, (H * Math.abs(i - home)) / max);
          const [a, b] = i > home ? [x(home), x(i)] : [x(i), x(home)];
          return <path key={s.city} className={s.done ? 'arc' : 'arc dash'} pathLength={s.done ? 1 : undefined} style={{ animationDelay: `${i * 90}ms` }} d={`M${n1(a)} ${base}A${n1(rx)} ${n1(ry)} 0 0 1 ${n1(b)} ${base}`} />;
        })())}
        {stops.map((s, i) => (
          <g key={s.city}>
            <circle cx={n1(x(i))} cy={base} r={s.home ? 6 : 4} className={s.home ? 'dot home' : s.done ? 'dot' : 'dot hollow'} />
            <text x={n1(x(i))} y={base + 24} textAnchor={gap < 84 ? 'end' : 'middle'} transform={gap < 84 ? `rotate(-52 ${n1(x(i) + 4)} ${base + 18})` : undefined} className={s.home ? 'strong' : ''}>{s.city}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
};

/* ---- Courses: one threshold, two groups ---- */
export const ThresholdDrawing = () => {
  const [ref, w] = useWidth();
  const h = w < 600 ? 170 : 280;
  const base = h + 16;
  const sd = w * 0.13;
  const bell = (mu, k) => {
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const px = (w * i) / 120;
      d += `${i ? 'L' : 'M'}${n1(px)} ${n1(base - k * h * Math.exp(-(((px - mu) / sd) ** 2) / 2))}`;
    }
    return d;
  };
  const a = w * 0.36;
  const b = w * 0.62;
  const t = w * 0.53;
  const rows = [];
  for (let px = t; px < w; px += w < 600 ? 7 : 10) {
    const top = base - 0.78 * h * Math.exp(-(((px - a) / sd) ** 2) / 2);
    if (base - top > 1) rows.push(`M${n1(px)} ${base}V${n1(top)}`);
  }
  return (
    <figure className="drawing" ref={ref}>
      <svg width={w} height={base + 34} aria-hidden="true">
        <path className="arc" d={`M0 ${base}H${w}`} />
        <path className="fade" d={rows.join('')} />
        <path className="arc" pathLength="1" d={bell(a, 0.78)} />
        <path className="arc" pathLength="1" style={{ animationDelay: '200ms' }} d={bell(b, 0.92)} />
        <path className="arc blue" pathLength="1" style={{ animationDelay: '500ms' }} d={`M${n1(t)} ${base}V4`} />
        <text x={n1(a)} y={base + 22} textAnchor="middle">Group A</text>
        <text x={n1(b + 12)} y={base + 22} textAnchor="middle">Group B</text>
        <text x={n1(t - 10)} y="16" textAnchor="end" className="blue">One threshold</text>
      </svg>
    </figure>
  );
};

/* ---- Grants: the seal, afloat ---- */
export const WaterDrawing = () => {
  const [ref, w] = useWidth();
  const small = w < 600;
  const sw = Math.min(w * 0.5, 330);
  const top = sw * 0.455;
  const left = w * 0.5 - sw / 2;
  const n = small ? 9 : 13;
  const wave = (k) => {
    const y = top + k * (small ? 11 : 14);
    const amp = 3 + k * 0.55;
    const len = 60 + k * 11;
    let d = '';
    for (let px = 0; px <= w + 8; px += 8) {
      const near = Math.exp(-(((px - w / 2) / (sw * 0.75)) ** 2)) * Math.max(0, 9 - k) * 1.6;
      d += `${px ? 'L' : 'M'}${px} ${n1(y + near + amp * Math.sin((px / len) * Math.PI * 2 + k * 1.7))}`;
    }
    return d;
  };
  const h = top + (n - 1) * (small ? 11 : 14) + 26;
  return (
    <figure className="drawing water" ref={ref} style={{ height: n1(h) }}>
      <Seal filled className="floating" style={{ width: n1(sw), left: n1(left), '--seal-line': 330 / sw * 1.1 }} />
      <svg width={w} height={n1(h)} aria-hidden="true">
        <path className="sea" d={`${wave(0)}V${n1(h)}H0Z`} />
        {Array.from({ length: n }, (_, k) => <path key={k} className="arc" pathLength="1" style={{ animationDelay: `${k * 60}ms` }} d={wave(k)} />)}
      </svg>
    </figure>
  );
};

/* ---- Handbook: the scalloped edge of the lab seal, repeated ---- */
export const RosetteDrawing = () => {
  const [ref, w] = useWidth();
  const R = Math.min(w / 2 - 6, 230);
  const c = w / 2;
  const ring = (r, k) => {
    let d = '';
    for (let i = 0; i <= 320; i++) {
      const a = (i / 320) * Math.PI * 2;
      const rr = r * (1 + 0.042 * Math.cos(16 * a + k * 0.42));
      d += `${i ? 'L' : 'M'}${n1(c + rr * Math.cos(a))} ${n1(R * 1.05 + 6 + rr * Math.sin(a))}`;
    }
    return `${d}Z`;
  };
  return (
    <figure className="drawing" ref={ref}>
      <svg width={w} height={n1(R * 2.1 + 12)} aria-hidden="true">
        {Array.from({ length: 15 }, (_, k) => <path key={k} className="arc" pathLength="1" style={{ animationDelay: `${k * 50}ms` }} d={ring(R * (1 - k * 0.036), k)} />)}
      </svg>
      <Seal className="inmark" style={{ width: n1(R * 0.7), left: n1(c - R * 0.35), top: n1(R * 1.05 + 6 - R * 0.22), '--seal-line': n1(260 / R) }} />
    </figure>
  );
};
