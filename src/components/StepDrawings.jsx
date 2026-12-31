import React from 'react';
import { bell, Dot, Line, n1, Show } from './StoryDrawings';

/*
 * One drawing per kind of step on a student's page. Each has the same shape as the
 * drawings in StoryDrawings.jsx: a height, the page's line (`path`) and what grows
 * out of it (`body`). `s` is the step from students.json.
 */
const straight = ({ T, h }) => `M${n1(T)} 0V${h}`;
/* A branch from the page's line at y0 to the drawing at (x, y). */
const branch = (T, y0, x, y) => `M${n1(T)} ${n1(y0)}C${n1(T)} ${n1(y)} ${n1(T + (x - T) * 0.35)} ${n1(y)} ${n1(x)} ${n1(y)}`;
const box = ({ T, a, b }) => {
  const right = (a + b) / 2 > T;
  return { cx: (a + b) / 2, half: (b - a) / 2, near: right ? a : b, dir: right ? 1 : -1 };
};
const turn = (n) => Array.from({ length: n }, (_, i) => i);

/* ------------------------------------------------------------------ home */
/* The globe, turned so that home and the lab are both in view. */
const RAD = Math.PI / 180;
const LAB = { name: 'Boulder', lat: 40.01, lon: -105.27 };
const vec = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const home = {
  h: 640, hSmall: 470,
  path: straight,
  body: (g) => {
    const { T, h, small, s } = g;
    const { cx, half, near, dir } = box(g);
    const R = Math.min(half - (small ? 6 : 20), small ? 150 : 235);
    const cy = small ? 200 : 300;
    const c = s.country;
    const known = Number.isFinite(c.lat) && Number.isFinite(c.lon);
    const from = known ? vec(c.lat, c.lon) : vec(12, -40);
    const to = vec(LAB.lat, LAB.lon);
    const mid = unit(from.map((x, i) => x + to[i]));
    const east = unit(cross([0, 0, 1], mid));
    const north = cross(mid, east);
    const at = (v) => [cx + dot(v, east) * R, cy - dot(v, north) * R, dot(v, mid)];
    const trace = (points) => {
      let d = '';
      let on = false;
      points.forEach((p) => {
        const [x, y, z] = at(p);
        if (z > 0) { d += `${on ? 'L' : 'M'}${n1(x)} ${n1(y)}`; on = true; } else on = false;
      });
      return d;
    };
    const across = turn(12).map((i) => trace(turn(37).map((k) => vec(k * 5 - 90, i * 15)))).concat(turn(12).map((i) => trace(turn(37).map((k) => vec(k * 5 - 90, i * 15 - 180)))));
    const around = turn(11).map((i) => trace(turn(73).map((k) => vec(i * 15 - 75, k * 5))));
    const arc = trace(turn(41).map((k) => unit(from.map((x, i) => x * (1 - k / 40) + to[i] * (k / 40)))));
    const [hx, hy] = at(from);
    const [bx, by] = at(to);
    const y0 = small ? 10 : 60;
    return (
      <>
        {[...around, ...across].filter(Boolean).map((d, i) => <Line key={i} c="hair" at={(cy - R) / h + (i % 11) * 0.012} over={0.3} d={d} />)}
        <Line at={(cy - R) / h - 0.04} over={0.42} d={`M${n1(cx - dir * R)} ${cy}A${n1(R)} ${n1(R)} 0 1 1 ${n1(cx + dir * R)} ${cy}A${n1(R)} ${n1(R)} 0 1 1 ${n1(cx - dir * R)} ${cy}`} />
        <Line at={y0 / h} over={0.26} d={branch(T, y0, cx - dir * R, cy)} />
        {known && (
          <>
            <Line c="blue" at={cy / h} over={0.16} d={arc} />
            <Show at={cy / h - 0.02}><Dot x={hx} y={hy} r={6} c="blue" /></Show>
            <Show at={cy / h + 0.15}>
              <Dot x={bx} y={by} r={4.5} />
              <text className="strong halo" x={n1(bx)} y={n1(by - 13)} textAnchor="middle">{LAB.name}</text>
            </Show>
            <Show at={cy / h}><text className="blue strong halo" x={n1(hx)} y={n1(hy + 26)} textAnchor="middle">{c.name}</text></Show>
          </>
        )}
      </>
    );
  },
};

/* -------------------------------------------------------- offer and start */
/* A second line comes in from the side, and the two run on together. */
const meet = {
  h: 600, hSmall: 420,
  path: straight,
  body: ({ T, a, b, h, small, s }) => {
    const { near, dir } = box({ T, a, b });
    const far = near === a ? b : a;
    const y0 = small ? 40 : 90;
    const y1 = small ? 190 : 290;
    const y2 = h - 30;
    const weave = (sign, amp) => {
      let d = '';
      turn(61).forEach((k) => {
        const t = k / 60;
        const y = y1 + (y2 - y1) * t;
        d += `L${n1(T + dir * sign * amp * Math.sin(t * Math.PI * 5) * (1 - t * 0.55))} ${n1(y)}`;
      });
      return d;
    };
    const wide = small ? 11 : 26;
    const strand = (k) => `M${n1(far)} ${n1(y0 + k * (small ? 7 : 11))}C${n1(T + (far - T) * 0.45)} ${n1(y0 + k * 9)} ${n1(T)} ${n1(y0 + (y1 - y0) * 0.45 + k * 4)} ${n1(T)} ${y1}`;
    return (
      <>
        {[-3, -2, -1, 1, 2, 3].map((k) => <Line key={k} c="hair" at={y0 / h} over={(y1 - y0) / h} d={strand(k)} />)}
        <Line c="blue" at={y0 / h} over={(y2 - y0) / h} d={strand(0) + weave(1, wide)} />
        <Line at={y1 / h} over={(y2 - y1) / h} d={`M${n1(T)} ${y1}${weave(-1, wide)}`} />
        <Show at={y0 / h}>
          <Dot x={far} y={y0} r={5} c="blue" />
          <text className="blue strong halo" x={n1(far)} y={n1(y0 - (small ? 26 : 42))} textAnchor={dir > 0 ? 'end' : 'start'}>{s.where || 'SEAL'}</text>
        </Show>
      </>
    );
  },
};

/* ------------------------------------------------ scholarship and others */
/* Many lines rise to hold one up. */
const lift = {
  h: 580, hSmall: 420,
  path: straight,
  body: ({ T, a, b, h, small }) => {
    const { cx, half } = box({ T, a, b });
    const n = small ? 21 : 33;
    const y0 = small ? 90 : 130;
    const y1 = h - (small ? 60 : 90);
    const spread = half - 6;
    return (
      <>
        <Line at={0.04} over={0.18} d={branch(T, 0.05 * h, cx, y0)} />
        {turn(n).map((i) => {
          const o = (2 * i) / (n - 1) - 1;
          const main = i === (n - 1) / 2;
          return <Line key={i} c={main ? 'blue' : ''} at={y0 / h + Math.abs(o) * 0.05} over={(y1 - y0) / h} d={bell(cx, y0, cx + o * spread, y1 - (1 - o * o) * (small ? 14 : 26))} />;
        })}
        <Show at={y1 / h - 0.06}>
          {turn(n).map((i) => { const o = (2 * i) / (n - 1) - 1; return <Dot key={i} x={cx + o * spread} y={y1 - (1 - o * o) * (small ? 14 : 26)} r={small ? 2 : 3} c={i === (n - 1) / 2 ? 'blue' : ''} />; })}
        </Show>
        <Show at={y0 / h}><Dot x={cx} y={y0} r={6} c="blue" /></Show>
      </>
    );
  },
};

/* ----------------------------------------------------------------- award */
const rosette = {
  h: 600, hSmall: 440,
  path: straight,
  body: ({ T, a, b, h, small }) => {
    const { cx, half, dir } = box({ T, a, b });
    const R = Math.min(half - 8, small ? 118 : 176);
    const cy = small ? 165 : 240;
    const petal = (k) => {
      const t = (k * Math.PI) / 12;
      return `${turn(49).map((i) => {
        const u = (i / 48) * Math.PI * 2;
        const x = R * Math.cos(u);
        const y = R * 0.34 * Math.sin(u);
        return `${i ? 'L' : 'M'}${n1(cx + x * Math.cos(t) - y * Math.sin(t))} ${n1(cy + x * Math.sin(t) + y * Math.cos(t))}`;
      }).join('')}Z`;
    };
    const y0 = small ? 10 : 50;
    const tail = (k) => `M${n1(cx + k * R * 0.3)} ${n1(cy + R * 0.9)}C${n1(cx + k * R * 0.36)} ${n1(cy + R * 1.3)} ${n1(cx + k * R * 0.62)} ${n1(cy + R * 1.45)} ${n1(cx + k * R * 0.66)} ${n1(cy + R * 1.85)}`;
    return (
      <>
        <Line at={y0 / h} over={0.2} d={branch(T, y0, cx - dir * R, cy)} />
        {turn(12).map((k) => <Line key={k} at={(cy - R) / h + 0.04 + k * 0.014} over={0.24} d={petal(k)} />)}
        {[-1, -0.6, 0.6, 1].map((k) => <Line key={k} c="blue" at={(cy + R * 0.9) / h} over={0.14} d={tail(k)} />)}
        <Show at={cy / h}><circle className="shape" cx={n1(cx)} cy={cy} r={n1(R * 0.3)} /><Dot x={cx} y={cy} r={R * 0.1} c="blue" /></Show>
      </>
    );
  },
};

/* ----------------------------------------------------------------- paper */
/* A two-column page, with one more sheet behind it for each further paper. */
const page = {
  h: 640, hSmall: 480,
  path: straight,
  body: ({ T, a, b, h, small, s }) => {
    const { cx, half, dir } = box({ T, a, b });
    const w = Math.min(half * 1.3, small ? 210 : 290);
    const ph = w * 1.34;
    const top = small ? 60 : 110;
    const x = cx - w / 2;
    const more = Math.min(5, Math.max(0, (s.items?.length || 1) - 1));
    const y0 = small ? 10 : 50;
    const m = w * 0.1;
    const sheet = (k) => { const o = k * (small ? 7 : 11); return `M${n1(x + dir * o)} ${n1(top - o)}H${n1(x + dir * o + w)}V${n1(top - o + ph)}H${n1(x + dir * o)}Z`; };
    const rows = (x0, x1, y1, n, gap) => turn(n).map((i) => `M${n1(x0)} ${n1(y1 + i * gap)}H${n1(i === n - 1 ? x0 + (x1 - x0) * 0.62 : x1)}`).join('');
    const col = (w - m * 2 - m * 0.7) / 2;
    const gap = w * 0.034;
    const body = top + ph * 0.33;
    const left = dir > 0 ? x : x + w;
    return (
      <>
        <Line at={y0 / h} over={0.18} d={branch(T, y0, left, top + ph * 0.42)} />
        {turn(more).map((i) => more - i).map((k) => <Show key={k} at={top / h + 0.02 * k}><path className="sheet" d={sheet(k)} /></Show>)}
        <Show at={top / h - 0.02} over={0.03}><path className="sheet clear" d={sheet(0)} /></Show>
        <Line at={top / h} over={0.3} d={sheet(0)} />
        <Line c="blue title" at={top / h + 0.06} over={0.08} d={`M${n1(x + w * 0.16)} ${n1(top + ph * 0.09)}H${n1(x + w * 0.84)}M${n1(x + w * 0.27)} ${n1(top + ph * 0.135)}H${n1(x + w * 0.73)}`} />
        <Line at={top / h + 0.12} over={0.08} d={rows(x + w * 0.2, x + w * 0.8, top + ph * 0.2, 4, gap)} />
        <Line at={body / h} over={0.3} d={rows(x + m, x + m + col, body, 17, gap)} />
        <Line at={body / h + 0.1} over={0.24} d={rows(x + w - m - col, x + w - m, body + ph * 0.27, 9, gap)} />
        {turn(9).map((i) => {
          const fx = x + w - m - col / 2;
          return <Line key={i} at={body / h + 0.05} over={0.12} d={bell(fx, body + 2, fx + (i / 4 - 1) * col * 0.48, body + ph * 0.21)} />;
        })}
      </>
    );
  },
};

/* --------------------------------------------------- conference and talk */
/* One speaker, and the room. */
const hall = {
  h: 600, hSmall: 430,
  path: straight,
  body: ({ T, a, b, h, small }) => {
    const { cx, half } = box({ T, a, b });
    const y = small ? 80 : 120;
    const rows = small ? 8 : 10;
    const step = (half - 14 - (small ? 40 : 66)) / (rows - 1);
    const flat = small ? 1.12 : 1.05;
    return (
      <>
        <Line at={0.03} over={0.16} d={branch(T, 0.03 * h, cx, y)} />
        <Show at={y / h}><Dot x={cx} y={y} r={7} c="blue" /></Show>
        {[1, 2, 3].map((k) => { const r = k * (small ? 10 : 16); return <Line key={k} c="blue" at={y / h + k * 0.02} over={0.08} d={`M${n1(cx - r * 0.94)} ${n1(y + r * 0.6)}Q${n1(cx)} ${n1(y + r * 1.75)} ${n1(cx + r * 0.94)} ${n1(y + r * 0.6)}`} />; })}
        {turn(rows).map((k) => {
          const r = (small ? 40 : 66) + k * step + 6;
          const n = Math.round((r * 2.5) / (small ? 13 : 18));
          let d = '';
          turn(n).forEach((i) => { const t = Math.PI * (0.1 + (0.8 * i) / (n - 1)); d += `M${n1(cx + r * Math.cos(t))} ${n1(y + 14 + r * flat * Math.sin(t))}h.01`; });
          return <Show key={k} at={(y + r * 0.8) / h} over={0.07}><path className="grain" d={d} /></Show>;
        })}
      </>
    );
  },
};

/* ------------------------------------------------------------ internship */
/* The line goes elsewhere for a while and comes back with more. */
const away = {
  h: 700, hSmall: 500,
  path: straight,
  body: ({ T, a, b, h, small }) => {
    const { cx, dir } = box({ T, a, b });
    const y0 = small ? 50 : 70;
    const y1 = h - (small ? 50 : 70);
    const m = small ? 110 : 150;
    const far = cx + dir * (b - a) * 0.12;
    const loop = (k) => {
      const x = far + dir * k * (small ? 9 : 15);
      return `M${n1(T)} ${y0}C${n1(T)} ${n1(y0 + m * 0.55)} ${n1(x)} ${n1(y0 + m * 0.35)} ${n1(x)} ${n1(y0 + m)}V${n1(y1 - m)}C${n1(x)} ${n1(y1 - m * 0.35)} ${n1(T)} ${n1(y1 - m * 0.55)} ${n1(T)} ${n1(y1)}`;
    };
    return (
      <>
        {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => <Line key={k} at={y0 / h + Math.abs(k) * 0.006} over={(y1 - y0) / h} d={loop(k)} />)}
        <Line c="blue" at={y0 / h} over={(y1 - y0) / h} d={loop(0)} />
        <Show at={0.48}><Dot x={far} y={h / 2} r={7} c="blue" /></Show>
        <Show at={y1 / h}><Dot x={T} y={y1} r={4.5} /></Show>
      </>
    );
  },
};

/* ---------------------------------------------------------------- degree */
const stairs = {
  h: 600, hSmall: 430,
  path: straight,
  body: ({ T, a, b, h, small }) => {
    const { dir } = box({ T, a, b });
    const n = 8;
    const y1 = h - (small ? 60 : 90);
    const rise = (y1 - (small ? 90 : 130)) / n;
    const run = (b - a - 10) / n;
    const x0 = dir > 0 ? a + 5 : b - 5;
    let d = `M${n1(x0)} ${n1(y1)}`;
    turn(n).forEach((i) => { d += `V${n1(y1 - rise * (i + 1))}H${n1(x0 + dir * run * (i + 1))}`; });
    const per = small ? 4 : 5;
    return (
      <>
        <Line at={0.05} over={0.62} d={`M${n1(T)} ${n1(0.05 * h)}C${n1(T)} ${n1(y1)} ${n1(T + (x0 - T) * 0.35)} ${n1(y1)} ${n1(x0)} ${n1(y1)}`} />
        {turn(n * per).map((i) => {
          const k = Math.floor(i / per);
          const x = x0 + dir * run * ((i + 0.5) / per);
          return <Line key={i} c="hair" at={0.16 + i * 0.012} over={0.2} d={`M${n1(x)} ${n1(y1)}V${n1(y1 - rise * (k + 1))}`} />;
        })}
        <Line c="blue" at={0.14} over={0.6} d={d} />
        <Show at={0.72}><Dot x={x0 + dir * run * (n - 0.5)} y={y1 - rise * n - 9} r={7} c="blue" /></Show>
      </>
    );
  },
};

/* ------------------------------------------------------------- any other */
const ripple = {
  h: 520, hSmall: 370,
  path: straight,
  body: ({ T, a, b, h, small }) => {
    const { cx, half } = box({ T, a, b });
    const y = small ? 170 : 240;
    return (
      <>
        <Line at={0.08} over={0.24} d={branch(T, 0.08 * h, cx, y)} />
        {turn(8).map((k) => <Show key={k} at={y / h + k * 0.03}><ellipse className="ring" cx={n1(cx)} cy={y} rx={n1(((k + 1) / 8) * (half - 4))} ry={n1(((k + 1) / 8) * (small ? 74 : 112))} style={{ opacity: n1(1.1 - k * 0.12) }} /></Show>)}
        <Show at={y / h}><Dot x={cx} y={y} r={7} c="blue" /></Show>
      </>
    );
  },
};

export const STEPS = {
  home, education: stairs, offer: meet, start: meet, scholarship: lift, fellowship: lift, grant: lift, award: rosette, paper: page, preprint: page, conference: hall, workshop: hall, talk: hall, internship: away, degree: stairs, other: ripple,
};
