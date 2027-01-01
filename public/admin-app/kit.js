/*
 * The site's look as data. Eight day colors and eight night colors for the SEAL
 * palette, two typefaces, two sizes, corners and movement; everything else is
 * worked out from them here. Used by the admin page and by the server, which
 * turns a published look into the values public/look.js puts on the page.
 * STANDARD is the day look written in src/site.css and NIGHT the SEAL night in
 * src/looks.css: with those, nothing is overridden. Most functions take one side
 * of a look: see side().
 */
export const STANDARD = {
  deep: '#152272', accent: '#1f3fa8', sky: '#40609a', glow: '#f3b58e', gold: '#f6dda6',
  panel: '#e2edf5', paper: '#faf9f6', ink: '#121a3a',
  title: 'newsreader', body: 'hanken', text: 100, heads: 100, corners: 'soft', motion: true,
};
/** The lab's earlier colors: navy, cyan and gold. */
export const NIGHT = { deep: '#22d3ee', accent: '#67e8f9', sky: '#0b1929', glow: '#22a7bd', gold: '#f5c147', panel: '#1b2e42', paper: '#0b1929', ink: '#f8f5f0' };
export const COLORS = ['deep', 'accent', 'sky', 'glow', 'gold', 'panel', 'paper', 'ink'];

const SERIF = 'Georgia, serif', SANS = 'system-ui, sans-serif';
export const FONTS = {
  newsreader: ['Newsreader', SERIF, 'Newsreader:opsz,wght@6..72,300..500'],
  source: ['Source Serif 4', SERIF, 'Source+Serif+4:opsz,wght@8..60,300..600'],
  instrument: ['Instrument Serif', SERIF, 'Instrument+Serif'],
  hanken: ['Hanken Grotesk', SANS, 'Hanken+Grotesk:ital,wght@0,400..700;1,400..600'],
  sourcesans: ['Source Sans 3', SANS, 'Source+Sans+3:ital,wght@0,400..700;1,400..600'],
  plex: ['IBM Plex Sans', SANS, 'IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400'],
  atkinson: ['Atkinson Hyperlegible', SANS, 'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400'],
};

const HEX = /^#[0-9a-f]{6}$/i;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, share) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v * share + y[i] * (1 - share))); };
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** WCAG contrast ratio, 1 to 21. */
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const isDark = (h) => lum(h) < 0.18;

/** Move a color toward black or white, no further than needed, until it reads on every ground. */
export const readable = (color, grounds, need = 4.5) => {
  const ok = (c) => grounds.every((g) => contrast(c, g) >= need);
  if (ok(color)) return color;
  const ends = ['#000000', '#ffffff'].map((e) => {
    for (let s = 0.96; s >= 0; s -= 0.04) { const c = mix(color, e, Math.max(0, s)); if (ok(c)) return [s, c]; }
    return null;
  }).filter(Boolean).sort((a, b) => b[0] - a[0]);
  return ends.length ? ends[0][1] : null;
};
/** Words on a color block: white, else the text color, else whichever of black and white reads best. */
const on = (ground, ink) => ['#ffffff', ink].find((c) => contrast(c, ground) >= 4.5)
  || (contrast('#ffffff', ground) >= contrast('#000000', ground) ? '#ffffff' : '#000000');

/** Fill gaps and drop anything that isn't a value this file knows. */
export const clean = (look) => {
  const l = look && typeof look === 'object' ? look : {};
  const out = { ...STANDARD };
  COLORS.forEach((k) => { if (HEX.test(l[k])) out[k] = l[k].toLowerCase(); });
  if (FONTS[l.title]) out.title = l.title;
  if (FONTS[l.body]) out.body = l.body;
  ['text', 'heads'].forEach((k) => { if (Number.isFinite(l[k])) out[k] = Math.max(85, Math.min(140, Math.round(l[k]))); });
  if (['square', 'soft', 'round'].includes(l.corners)) out.corners = l.corners;
  if (typeof l.motion === 'boolean') out.motion = l.motion;
  return out;
};
/** A whole look (day and night) and one side of it. */
const colors = (set, base) => Object.fromEntries(COLORS.map((k) => [k, HEX.test(set?.[k]) ? set[k].toLowerCase() : base[k]]));
export const whole = (look) => {
  const { title, body, text, heads, corners, motion } = clean(look);
  return { day: colors(look?.day, STANDARD), night: colors(look?.night, NIGHT), title, body, text, heads, corners, motion };
};
export const side = (look, mode) => { const l = whole(look); return { ...l[mode === 'night' ? 'night' : 'day'], title: l.title, body: l.body, text: l.text, heads: l.heads, corners: l.corners, motion: l.motion }; };
export const same = (a, b) => JSON.stringify(whole(a)) === JSON.stringify(whole(b));
const pageOf = (l) => (isDark(l.paper) ? l.paper : mix('#ffffff', l.paper, 0.7));

/** What a reader has to be able to read, and whether they can. */
export const checks = (look) => {
  const l = clean(look), page = pageOf(l);
  return [
    ['Text on the page', 'ink', [l.paper, page], 4.5],
    ['Text on soft panels', 'ink', [l.panel], 4.5],
    ['Links on the page', 'accent', [l.paper, page], 4.5],
    ['Links on soft panels', 'accent', [l.panel], 4.5],
    ['Opening title over the sunlight', 'sky', [on(l.sky, l.ink)], 3, mix(l.sky, l.glow, 0.65)],
  ].map(([name, key, grounds, need, test]) => {
    const ratio = Math.min(...grounds.map((g) => contrast(test || l[key], g)));
    return { name, key, need, ratio, ok: ratio >= need };
  });
};
/** The same look with only the colors that fail moved until they pass. */
export const repair = (look) => {
  const l = clean(look);
  for (let i = 0; i < 40 && isDark(l.panel) !== isDark(l.paper) && !readable(l.ink, [l.paper, pageOf(l), l.panel]); i++) l.panel = mix(l.panel, l.paper, 0.9);
  ['ink', 'accent'].forEach((k) => { l[k] = readable(l[k], [l.paper, pageOf(l), l.panel]) || l[k]; });
  for (let i = 0; i < 40 && !checks(l).at(-1).ok; i++) l.sky = mix(l.sky, on(l.sky, l.ink) === '#ffffff' ? '#000000' : '#ffffff', 0.95);
  return l;
};

/** The values in src/looks.css for one side. Null where the site's own colors already say it. */
const paint = (set, mode) => {
  const own = mode === 'night' ? NIGHT : STANDARD;
  if (COLORS.every((k) => set[k] === own[k])) return null;
  const l = clean(set), dark = isDark(l.paper), page = pageOf(l), grounds = [l.paper, page, l.panel];
  const soft = readable(mix(l.ink, l.paper, 0.74), grounds) || l.ink;
  const deep = readable(l.deep, [l.paper, page], 3) || l.ink;
  const ink = readable(l.ink, grounds) || l.ink;
  const calm = (c, most) => { let n = most; while (n > 0.02 && contrast(ink, mix(c, l.paper, n)) < 4.5) n -= 0.04; return mix(c, l.paper, Math.max(0, n)); };
  const card = calm(l.glow, dark ? 0.16 : 0.42), foot = mix(l.panel, l.paper, dark ? 0.5 : 1);
  const block = dark ? mix(l.panel, l.paper, 0.6) : deep, sink = on(l.sky, l.ink), onBlock = on(block, l.ink);
  const skyTop = mix(l.sky, sink === '#ffffff' ? '#000000' : '#ffffff', 0.84);
  const c2 = dark ? l.panel : deep, onC2 = on(c2, l.ink);
  const away = (c, words, share) => { const m = mix(c, isDark(c) ? '#ffffff' : '#000000', share); return contrast(words, m) >= 4.5 ? m : c; };
  const pale = (c, words) => { const m = mix(c, '#ffffff', 0.6); return contrast(words, m) >= 4.5 ? m : c; };
  const on3 = on(l.glow, l.ink), on4 = on(l.panel, l.ink);
  const warm = readable(l.glow, grounds) || l.ink;
  const vars = {
    bg: l.paper, ink, soft: readable(soft, [...grounds, card, foot]) || ink, accent: deep, on: on(deep, l.ink), hover: l.accent, chip: l.panel,
    panel: block, pink: onBlock, psoft: readable(mix(onBlock, block, 0.8), [block]) || onBlock, award: warm, line: mix(l.ink, l.paper, dark ? 0.24 : 0.18),
    sky1: skyTop, sky2: l.sky, glow1: l.gold, g1: dark ? '40%' : '100%', glow2: l.glow, g2: dark ? '56%' : '92%', sink,
    c1: skyTop, c1b: l.sky, i1: sink, c2, c2b: away(c2, onC2, 0.82), i2: onC2, c3: l.glow, c3b: pale(l.glow, on3), i3: on3, c4: l.panel, c4b: dark ? l.panel : pale(l.panel, on4), i4: on4,
    card, foot,
  };
  return { dark, vars: Object.fromEntries(Object.entries(vars).map(([k, v]) => [`--${k}-`, v])) };
};

/** What visitors are sent: ready-made values, nothing to work out in their browser. */
export const compile = (look) => {
  const l = whole(look), all = {};
  if (l.title !== STANDARD.title) all['--serif'] = `"${FONTS[l.title][0]}", ${FONTS[l.title][1]}`;
  if (l.body !== STANDARD.body) all['--sans'] = `"${FONTS[l.body][0]}", ${FONTS[l.body][1]}`;
  if (l.text !== 100) all['--t'] = String(l.text / 100);
  if (l.heads !== 100) all['--tt'] = String(l.heads / 100);
  if (l.corners === 'square') { all['--r'] = '0'; all['--pill'] = '3px'; }
  if (l.corners === 'round') all['--r'] = '1.7';
  const fonts = [l.title, l.body].filter((f, i, a) => a.indexOf(f) === i && f !== STANDARD.title && f !== STANDARD.body).map((f) => FONTS[f][2]);
  const day = paint(l.day, 'day'), night = paint(l.night, 'night');
  return { day, night, all, fonts, still: !l.motion, dots: day || night ? [l.day.sky, l.day.glow, l.night.paper, l.night.deep] : null };
};
