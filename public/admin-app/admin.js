/*
 * The admin page. It holds no private data of its own: everything comes from
 * /api/admin, which answers only the signed-in owner.
 */
import * as L from './kit.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const KEYS = ['title', 'slug', 'summary', 'body', 'style', 'menu'];
const SETS = [
  ['SEAL day', Object.fromEntries(L.COLORS.map((k) => [k, L.STANDARD[k]]))],
  ['SEAL night', L.NIGHT],
  ['Flatirons day', { deep: '#8a3a1f', accent: '#a4461f', sky: '#8a3e24', glow: '#ee9d63', gold: '#f6cf92', panel: '#f1e2d3', paper: '#fbf7f1', ink: '#2b1d17' }],
  ['Flatirons night', { deep: '#f0a061', accent: '#ffc592', sky: '#3a1e15', glow: '#d9683a', gold: '#f6cf92', panel: '#33241e', paper: '#1c1412', ink: '#f8efe6' }],
  ['Columbine day', { deep: '#553a9c', accent: '#6a4bb8', sky: '#4c3891', glow: '#c9a9ea', gold: '#f6e3a0', panel: '#ebe4f7', paper: '#faf8fc', ink: '#231a3a' }],
  ['Columbine night', { deep: '#c3a6ff', accent: '#dcccff', sky: '#2f2163', glow: '#8a68dd', gold: '#f3dc8a', panel: '#2b2145', paper: '#171129', ink: '#f5f1fb' }],
  ['Black and gold', { deep: '#000000', accent: '#7a6225', sky: '#1c1c1c', glow: '#cfb87c', gold: '#eadfb8', panel: '#f0ebdc', paper: '#ffffff', ink: '#141414' }],
  ['Pine', { deep: '#17463c', accent: '#0f5c4c', sky: '#2c6257', glow: '#e8a87c', gold: '#f3dba4', panel: '#e4efe8', paper: '#fbfaf5', ink: '#14231f' }],
  ['Plum dusk', { deep: '#e9a6c1', accent: '#f3bdd2', sky: '#2a1730', glow: '#c86b8f', gold: '#f2c48a', panel: '#38223f', paper: '#1d1022', ink: '#f8eff6' }],
];
const COLORNAMES = { deep: 'Buttons, dark blocks', accent: 'Links', sky: 'Opening sky', glow: 'Low sun', gold: 'Sunlight', panel: 'Soft panels', paper: 'Page background', ink: 'Text' };
const FONTNAMES = { newsreader: 'Newsreader (now)', source: 'Source Serif 4', instrument: 'Instrument Serif', hanken: 'Hanken Grotesk', sourcesans: 'Source Sans 3', plex: 'IBM Plex Sans', atkinson: 'Atkinson Hyperlegible, made for low vision' };
const SITEPAGES = [['top', 'Home'], ['people', 'People'], ['join', 'Join Us'], ['news', 'News'], ['publications', 'Publications'], ['courses', 'Courses'], ['resources', 'Resources'], ['grants', 'Grants'], ['conferences', 'Conferences'], ['handbook', 'Handbook'], ['story', 'Research Story']];

/* ------------------------------------------------------------ state */
const S = { tab: 'pages', open: null, pages: new Map(), draft: L.whole(), live: L.whole(), past: [], mode: 'day', as: 'you', wide: true, at: 'top', ready: false };
const publicCopy = (p) => Object.fromEntries(KEYS.map((k) => [k, p[k]]));
const edited = (p) => p.public && JSON.stringify(publicCopy(p)) !== JSON.stringify(p.live);
const inOrder = () => [...S.pages.values()].sort((a, b) => a.order - b.order);
const say = (t) => { $('state').textContent = t; };
const when = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/* ------------------------------------------------------------ the server */
const ask = async (what, body) => {
  const r = await fetch(`/api/admin/${what}`, { method: body ? 'PUT' : 'GET', cache: 'no-store', headers: { 'x-seal-admin': '1', ...(body ? { 'content-type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const out = await r.json().catch(() => ({}));
  $('lapse').hidden = r.status !== 401;
  if (!r.ok) throw Object.assign(new Error(out.error || 'unavailable'), { status: r.status });
  return out;
};
const revs = new Map(); // the version each thing was last read or written at

/* ------------------------------------------------------------ saving: one write at a time, after a pause */
let line = Promise.resolve();
const send = (job) => { const now = line.then(job); line = now.catch(() => {}); return now; };
const jobs = new Map();
const waiting = () => [...jobs.values()].some((x) => x.busy || x.body !== undefined);
const save = (path, body, wait = 600) => {
  if (!S.ready) return;
  const j = jobs.get(path) || { busy: false };
  jobs.set(path, j); j.body = body; clearTimeout(j.timer);
  say('Saving…');
  j.timer = setTimeout(() => push(path, j), wait);
};
const WHY = { 409: 'This was changed in another window. Reload to get the latest version.', 413: 'This page is too long to save. Split it in two.', 422: 'That can\'t be saved as it is. Check the title, the address and the colors.' };
const push = async (path, j) => {
  clearTimeout(j.timer);
  if (j.busy || j.body === undefined) return;
  j.busy = true; const body = j.body; j.body = undefined;
  let again = 0;
  try {
    const { rev } = await send(() => ask('save', { path, body, rev: revs.get(path) || 0 }));
    revs.set(path, rev); j.tries = 0;
    if (![...jobs.values()].some((x) => x !== j && (x.busy || x.body !== undefined))) say('Saved');
  } catch (e) {
    if (j.body === undefined) j.body = body; // keep it: nothing typed here is dropped
    j.tries = (j.tries || 0) + 1;
    if (e.status === 401) say('Not saved yet. Sign in again and it saves by itself.');
    else if (WHY[e.status]) say(WHY[e.status]);
    else { say('Not saved yet. Trying again.'); again = Math.min(20000, 1000 * 2 ** j.tries); }
  }
  j.busy = false;
  if (again) j.timer = setTimeout(() => push(path, j), again);
  else if (j.body !== undefined && !j.tries) push(path, j);
};
addEventListener('focus', () => { if (!$('lapse').hidden) { if (S.ready) jobs.forEach((j, path) => { j.tries = 0; push(path, j); }); else boot(); } });
addEventListener('beforeunload', (e) => { if (waiting()) e.preventDefault(); });
const savePage = (p) => { const { id, ...body } = p; save(`pages/${id}`, body); };
const saveLook = () => save('look', { draft: S.draft, live: S.live });

/* ------------------------------------------------------------ the site beside the editor */
const frame = $('site');
let up = false;
const seen = () => (S.as === 'you'
  ? inOrder().map((p) => ({ ...publicCopy(p), onlyYou: !p.public }))
  : inOrder().filter((p) => p.public && p.live).map((p) => p.live)); // a visitor is never handed a private page or a draft
const show = (go) => {
  if (go !== undefined) S.at = go;
  if (up) frame.contentWindow.postMessage({ seal: { look: L.compile(S.as === 'you' ? S.draft : S.live), mode: S.mode, pages: seen(), ...(go !== undefined ? { go } : {}) } }, location.origin);
  places();
};
const places = () => {
  const own = inOrder().map((p) => [`p/${p.slug}`, p.title || 'Untitled']);
  const all = [...SITEPAGES, ...own];
  const at = S.at || 'top';
  if (!all.some(([v]) => v === at)) all.push([at, 'Another part of the site']);
  const html = all.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('');
  if ($('go').dataset.html !== html) { $('go').innerHTML = html; $('go').dataset.html = html; }
  $('go').value = at;
};
addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || e.origin !== location.origin) return;
  if (e.data?.sealReady) { up = true; $('late').hidden = true; show(S.at); }
  if (typeof e.data?.sealAt === 'string') { S.at = e.data.sealAt || 'top'; places(); }
});
setTimeout(() => { $('late').hidden = up; }, 15000);
frame.src = '/'; // only now: the site says it is ready as soon as it loads
const fit = () => {
  const box = $('hold'), W = box.clientWidth, H = box.clientHeight;
  if (!W || !H) return;
  const w = S.wide ? Math.max(1180, W) : 390, k = Math.min(1, W / w);
  Object.assign(frame.style, { width: `${w}px`, height: `${H / k}px`, transform: `scale(${k})`, left: `${Math.max(0, (W - w * k) / 2)}px` });
};
const sizes = new ResizeObserver(fit); sizes.observe($('hold'));

/* ------------------------------------------------------------ pages */
const list = () => {
  $('list').innerHTML = inOrder().map((p) => `<li><button type="button" data-id="${esc(p.id)}"><strong>${esc(p.title || 'Untitled')}</strong><span class="tag ${p.public ? 'pub' : ''}">${p.public ? 'Public' : 'Only you'}</span><span>${edited(p) ? 'Has changes you haven\'t published' : `#p/${esc(p.slug)}`}</span></button></li>`).join('')
    || '<li class="ask">No pages yet. Press New page to write the first one.</li>';
};
const cur = () => S.pages.get(S.open);
const slugOk = (p) => {
  if (!p.slug) return 'Give the page an address.';
  if ([...S.pages.values()].some((q) => q.id !== p.id && (q.slug === p.slug || q.live?.slug === p.slug))) return 'Another page already uses this address.';
  return '';
};
const notes = () => {
  const p = cur(); if (!p) return;
  const bad = slugOk(p) || (p.title.trim() ? '' : 'Give the page a title.');
  $('slug-note').textContent = slugOk(p) || `sealresearchlab.com/#p/${p.slug}`;
  $('slug-note').className = `small ${slugOk(p) ? 'err' : 'dim'}`;
  $('pub').hidden = !p.public; $('toss').hidden = !edited(p);
  $('pub').disabled = !edited(p) || !!bad;
  $('edit-note').textContent = !p.public ? 'Kept to you. It saves as you type.' : edited(p) ? (bad || 'Visitors still see the version you last published.') : 'Visitors see this version.';
};
const fill = () => {
  const p = cur(); if (!p) return;
  const put = (id, v) => { if ($(id).value !== v) $(id).value = v; };
  put('f-title', p.title); put('f-slug', p.slug); put('f-sum', p.summary); put('f-body', p.body);
  $('w-me').checked = !p.public; $('w-all').checked = p.public; $('f-menu').checked = p.menu;
  $('s-color').checked = p.style !== 'plain'; $('s-plain').checked = p.style === 'plain';
  $('sure').hidden = true; notes();
};
const open = (id) => {
  S.open = S.pages.has(id) ? id : null;
  $('all').hidden = !!S.open; $('edit').hidden = !S.open;
  if (S.open) { fill(); show(`p/${cur().slug}`); } else list();
  $('side').scrollTop = 0;
};
const change = (patch) => {
  const p = cur(); if (!p) return;
  const was = p.slug; Object.assign(p, patch); savePage(p); notes();
  show(p.slug !== was && !slugOk(p) ? `p/${p.slug}` : undefined);
};
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const freshSlug = (base) => { let s = base, n = 2; while ([...S.pages.values()].some((p) => p.slug === s || p.live?.slug === s)) s = `${base}-${n++}`; return s; };

$('new').onclick = () => {
  const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const p = { id, title: 'New page', slug: freshSlug('new-page'), summary: '', body: '', style: 'color', menu: true, public: false, live: null, auto: true, order: Math.max(0, ...inOrder().map((q) => q.order)) + 1 };
  S.pages.set(id, p); savePage(p); open(id); $('f-title').focus(); $('f-title').select();
};
$('list').onclick = (e) => { const b = e.target.closest('button'); if (b) open(b.dataset.id); };
$('back').onclick = () => { open(null); $('new').focus(); };
$('f-title').oninput = (e) => {
  const p = cur(), t = e.target.value, patch = { title: t };
  if (p.auto && !p.public && slugify(t)) { const own = p.slug; p.slug = ''; patch.slug = freshSlug(slugify(t)); p.slug = own; $('f-slug').value = patch.slug; }
  change(patch);
};
$('f-slug').oninput = (e) => change({ slug: slugify(e.target.value), auto: false });
$('f-slug').onblur = () => { if (cur()) $('f-slug').value = cur().slug; };
$('f-sum').oninput = (e) => change({ summary: e.target.value });
$('f-body').oninput = (e) => change({ body: e.target.value });
$('f-menu').onchange = (e) => change({ menu: e.target.checked });
$('s-color').onchange = $('s-plain').onchange = (e) => change({ style: e.target.value });
$('w-all').onchange = () => {
  const p = cur(), bad = slugOk(p) || (p.title.trim() ? '' : 'Give the page a title.');
  if (bad) { $('w-me').checked = true; $('edit-note').textContent = bad; return; }
  $('sure-t').textContent = `Everyone will be able to read "${p.title}". Make it public?`;
  $('sure').hidden = false; $('sure-y').focus();
};
$('sure-y').onclick = () => { const p = cur(); change({ public: true, auto: false, live: publicCopy(p) }); fill(); $('w-all').focus(); };
$('sure-n').onclick = () => { fill(); $('w-me').focus(); };
$('w-me').onchange = () => { $('sure').hidden = true; if (cur().public) { change({ public: false, live: null }); fill(); $('edit-note').textContent = 'Taken off the public site. Only you can see it now.'; } };
$('pub').onclick = () => { change({ live: publicCopy(cur()) }); fill(); };
$('toss').onclick = () => { change({ ...cur().live }); fill(); show(`p/${cur().slug}`); };
$('del').onclick = () => {
  const p = cur(); S.pages.delete(p.id); save(`pages/${p.id}`, null, 0); open(null); show('top');
  $('undo').innerHTML = `<span>You deleted "${esc(p.title)}".</span><button type="button" class="b q" id="bring">Bring it back</button>`; $('undo').hidden = false;
  $('bring').onclick = () => { S.pages.set(p.id, p); savePage(p); $('undo').hidden = true; list(); show(); };
  $('bring').focus();
};
document.querySelector('.tools').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const t = $('f-body'), v = t.value, a = t.selectionStart, z = t.selectionEnd, pick = v.slice(a, z);
  const lineStart = v.lastIndexOf('\n', a - 1) + 1;
  const [from, to, text, sa, sz] = {
    h: () => { const w = pick || 'Heading', pre = lineStart && v[lineStart - 2] !== '\n' ? '\n' : ''; return [pick ? a : lineStart, pick ? z : lineStart, `${pre}## ${w}${pick ? '' : '\n\n'}`, pre.length + 3, pre.length + 3 + w.length]; },
    b: () => { const w = pick || 'bold words'; return [a, z, `**${w}**`, 2, 2 + w.length]; },
    l: () => { const w = (pick || 'First point').split('\n').map((x) => `- ${x.replace(/^- /, '')}`).join('\n'), pre = a > lineStart && !pick ? '\n\n' : ''; return [a, z, pre + w, pre.length + 2, pre.length + w.length]; },
    a: () => { const w = pick || 'words to click'; return [a, z, `[${w}](https://)`, w.length + 3, w.length + 11]; },
  }[b.dataset.t]();
  t.setRangeText(text, from, to); t.focus(); t.setSelectionRange(from + sa, from + sz); change({ body: t.value });
};

/* ------------------------------------------------------------ look */
const strip = (c) => `linear-gradient(90deg,${c.paper} 0 22%,${c.panel} 0 38%,${c.sky} 0 58%,${c.glow} 0 74%,${c.deep} 0)`;
$('colors').innerHTML = L.COLORS.map((k) => `<div><label for="x-${k}">${COLORNAMES[k]}</label><input type="color" id="k-${k}" aria-label="${COLORNAMES[k]}, color picker"><input type="text" id="x-${k}" maxlength="7" spellcheck="false" autocomplete="off"></div>`).join('');
$('l-title').innerHTML = ['newsreader', 'source', 'instrument', 'hanken', 'plex', 'atkinson'].map((f) => `<option value="${f}">${FONTNAMES[f]}</option>`).join('');
$('l-body').innerHTML = ['hanken', 'sourcesans', 'plex', 'atkinson', 'source'].map((f) => `<option value="${f}">${FONTNAMES[f]}${f === 'hanken' ? ' (now)' : ''}</option>`).join('');
const lookUI = () => {
  const d = S.draft, set = d[S.mode], tests = L.checks(L.side(d, S.mode)), other = S.mode === 'day' ? 'night' : 'day', bad = tests.some((t) => !t.ok), badOther = L.checks(L.side(d, other)).some((t) => !t.ok);
  $('m-day').setAttribute('aria-pressed', S.mode === 'day'); $('m-night').setAttribute('aria-pressed', S.mode === 'night');
  $('ready').innerHTML = SETS.map(([n, c], i) => `<button type="button" data-i="${i}" aria-pressed="${L.COLORS.every((k) => c[k] === set[k])}"><i style="background:${strip(c)}"></i>${n}</button>`).join('');
  L.COLORS.forEach((k) => { $(`k-${k}`).value = set[k]; if (document.activeElement !== $(`x-${k}`)) $(`x-${k}`).value = set[k]; });
  $('reads').innerHTML = tests.map((t) => `<li class="${t.ok ? '' : 'no'}"><span>${t.name}</span><b>${t.ok ? 'Easy to read' : 'Too faint'} (${(Math.floor(t.ratio * 10) / 10).toFixed(1)})</b></li>`).join('');
  $('fix').hidden = !bad;
  for (const [k, o] of [['text', 'o-text'], ['heads', 'o-heads']]) { $(`l-${k}`).value = d[k]; $(o).textContent = `${d[k]}%`; }
  $('l-title').value = d.title; $('l-body').value = d.body; $(`c-${d.corners}`).checked = true; $('l-motion').checked = d.motion;
  const fresh = L.same(d, S.live);
  $('wear').disabled = fresh || bad || badOther; $('unlook').disabled = fresh;
  $('look-note').textContent = bad ? 'Some words are too faint to read. Fix them before you publish.' : badOther ? `Some ${other} words are too faint to read. Switch to ${other} and fix them before you publish.` : fresh ? 'This is the published look.' : 'Visitors still see the published look.';
  $('past').innerHTML = [...S.past].sort((a, b) => b.at - a.at).map((p) => ({ id: p.id, name: when(p.at), look: p.look })).concat({ id: 'first', name: 'The site\'s own look', look: L.whole() })
    .map((p) => `<li><i style="background:${strip(p.look.day)}"></i><span>${esc(p.name)}</span>${L.same(p.look, S.live) ? '<b>Published</b>' : `<button type="button" class="b q" data-id="${esc(p.id)}">Go back to this</button>`}</li>`).join('');
};
const dress = (patch) => { S.draft = L.whole({ ...S.draft, ...patch }); saveLook(); lookUI(); show(); };
const paint = (patch) => dress({ [S.mode]: { ...S.draft[S.mode], ...patch } });
const wearNow = (look) => {
  S.live = L.whole(look); S.draft = L.whole(look);
  const at = Date.now(), id = `l${at.toString(36)}`;
  if (!S.past.some((p) => L.same(p.look, S.live)) && !L.same(S.live, L.whole())) {
    S.past.push({ id, at, look: S.live }); save(`looks/${id}`, { at, look: S.live }, 0);
    for (const old of [...S.past].sort((a, b) => b.at - a.at).slice(20)) { S.past = S.past.filter((p) => p !== old); save(`looks/${old.id}`, null, 0); }
  }
  saveLook(); lookUI(); show();
};
$('m-day').onclick = $('m-night').onclick = (e) => { S.mode = e.target.id === 'm-day' ? 'day' : 'night'; lookUI(); show(); };
$('ready').onclick = (e) => { const b = e.target.closest('button'); if (b) { const i = b.dataset.i; paint(SETS[i][1]); $('ready').querySelector(`[data-i="${i}"]`).focus(); } };
$('colors').oninput = (e) => {
  const [kind, k] = e.target.id.split('-'); let v = e.target.value.trim();
  if (kind === 'x') { if (!v.startsWith('#')) v = `#${v}`; if (/^#[0-9a-f]{3}$/i.test(v)) v = `#${[...v.slice(1)].map((c) => c + c).join('')}`; if (!/^#[0-9a-f]{6}$/i.test(v)) return; }
  paint({ [k]: v });
};
$('colors').addEventListener('focusout', (e) => { const [kind, k] = e.target.id.split('-'); if (kind === 'x') e.target.value = S.draft[S.mode][k]; });
$('fix').onclick = () => { const l = L.repair(L.side(S.draft, S.mode)); paint(Object.fromEntries(L.COLORS.map((k) => [k, l[k]]))); };
$('l-text').oninput = (e) => dress({ text: +e.target.value }); $('l-heads').oninput = (e) => dress({ heads: +e.target.value });
$('l-title').onchange = (e) => dress({ title: e.target.value }); $('l-body').onchange = (e) => dress({ body: e.target.value });
document.querySelectorAll('[name=corners]').forEach((r) => { r.onchange = () => dress({ corners: r.value }); });
$('l-motion').onchange = (e) => dress({ motion: e.target.checked });
$('wear').onclick = () => wearNow(S.draft); $('unlook').onclick = () => dress(S.live);
$('past').onclick = (e) => { const b = e.target.closest('button'); if (b) wearNow(b.dataset.id === 'first' ? L.whole() : S.past.find((p) => p.id === b.dataset.id).look); };

/* ------------------------------------------------------------ frame controls, tabs */
const press = (on, off) => { $(on).setAttribute('aria-pressed', 'true'); $(off).setAttribute('aria-pressed', 'false'); };
$('as-you').onclick = () => { S.as = 'you'; press('as-you', 'as-visitor'); show(); };
$('as-visitor').onclick = () => { S.as = 'visitor'; press('as-visitor', 'as-you'); show(); };
$('on-wide').onclick = () => { S.wide = true; press('on-wide', 'on-phone'); fit(); };
$('on-phone').onclick = () => { S.wide = false; press('on-phone', 'on-wide'); fit(); };
$('go').onchange = (e) => show(e.target.value);
$('see-site').onclick = () => { $('work').classList.add('see'); press('see-site', 'see-edit'); fit(); };
$('see-edit').onclick = () => { $('work').classList.remove('see'); press('see-edit', 'see-site'); };
const TABS = ['pages', 'look', 'plan'];
const tab = (t) => {
  S.tab = TABS.includes(t) ? t : 'pages';
  TABS.forEach((k) => { $(`tab-${k}`).setAttribute('aria-selected', k === S.tab); $(`tab-${k}`).tabIndex = k === S.tab ? 0 : -1; });
  $('work').hidden = S.tab === 'plan'; $('plan').hidden = S.tab !== 'plan'; $('pages').hidden = S.tab !== 'pages'; $('look').hidden = S.tab !== 'look';
  $('turn').hidden = S.tab === 'plan'; fit();
};
TABS.forEach((k, i) => { $(`tab-${k}`).onclick = () => tab(k); $(`tab-${k}`).onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = TABS[(i + d + 3) % 3]; tab(n); $(`tab-${n}`).focus(); } }; });

/* ------------------------------------------------------------ start */
const boot = async () => {
  if (S.ready) return;
  lookUI(); places();
  $('new').disabled = true;
  try {
    const all = await ask('state');
    Object.entries(all.pages).forEach(([id, { rev, ...p }]) => { S.pages.set(id, { id, ...p }); revs.set(`pages/${id}`, rev); });
    S.draft = L.whole(all.look.draft); S.live = L.whole(all.look.live); revs.set('look', all.look.rev || 0);
    S.past = Object.entries(all.looks).map(([id, { rev, at, look }]) => { revs.set(`looks/${id}`, rev); return { id, at, look: L.whole(look) }; });
    S.ready = true; $('new').disabled = false; say('Saved');
  } catch (e) {
    say(e.status === 401 ? 'Sign in to open your pages.' : 'Your pages can\'t be reached now. Trying again.');
    if (e.status !== 401) setTimeout(boot, 6000);
    return;
  }
  lookUI(); list(); show();
};
tab('pages'); open(null); boot();
