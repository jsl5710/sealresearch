/*
 * Colors of the site: day or night, and a palette. Loaded in <head> before
 * anything is drawn, so the page never flashes the wrong colors. It is a file
 * of its own because the site's security policy blocks inline scripts.
 *
 * Automatic follows the visitor's own clock, so it is right in every time zone:
 * day from 7 in the morning to 7 in the evening, night otherwise.
 * The choice is kept in the visitor's browser and goes nowhere else.
 *
 * The lab can publish its own look from the admin page: new colors for the SEAL
 * palette (day, night or both), fonts, sizes, corners and movement. It arrives
 * from /api/site as ready-made values and the last one is remembered, so a
 * returning visitor sees it at once. With nothing published, or no answer, the
 * site is exactly as its stylesheet says.
 */
(function () {
  var DAY = 7, NIGHT = 19, KEY = 'seal_look', OWN = 'seal_own';
  var MODES = ['auto', 'day', 'night'], PALETTES = ['seal', 'flatirons', 'columbine', 'contrast'];
  var root = document.documentElement, listeners = [], choice = { mode: 'auto', palette: 'seal' };
  var own = null, shown = null, worn = {};
  function pick(v, list, other) { return list.indexOf(v) < 0 ? other : v; }
  function read(v) {
    v = v || {};
    return { mode: pick(v.mode, MODES, 'auto'), palette: pick(v.palette, PALETTES, 'seal') };
  }
  function byClock() { var h = new Date().getHours(); return h >= DAY && h < NIGHT ? 'day' : 'night'; }
  function state() {
    var c = shown || choice, o = shown ? shown.look : own;
    return { mode: c.mode, palette: c.palette, look: c.mode === 'auto' ? byClock() : c.mode, dots: (o && o.dots) || null };
  }
  /* Only plain values under known kinds of names are ever put on the page. */
  function values(v, into) {
    for (var k in v || {}) if (/^--[a-z0-9-]{1,20}$/.test(k) && /^[\w#%., "-]{1,80}$/.test(v[k])) into[k] = v[k];
    return into;
  }
  function font(f) {
    var id = 'font-' + f.split(':')[0];
    if (!/^[\w+:;,.@]{3,90}$/.test(f) || document.getElementById(id)) return;
    var link = document.createElement('link');
    link.id = id; link.rel = 'stylesheet'; link.href = 'https://fonts.googleapis.com/css2?family=' + f + '&display=swap';
    document.head.appendChild(link);
  }
  var last = '';
  function apply() {
    var s = state(), o = (shown ? shown.look : own) || {}, side = s.palette === 'seal' ? o[s.look] : null;
    var now = JSON.stringify([s, o]);
    if (now === last) return;
    last = now;
    var next = values(side && side.vars, values(o.all, {})), k;
    for (k in worn) if (!(k in next)) root.style.removeProperty(k);
    for (k in next) root.style.setProperty(k, next[k]);
    worn = next;
    root.setAttribute('data-look', side ? (side.dark ? 'night' : 'day') : s.look);
    root.setAttribute('data-palette', side ? 'own' : s.palette);
    if (o.still) root.setAttribute('data-still', ''); else root.removeAttribute('data-still');
    (o.fonts || []).forEach(font);
    listeners.forEach(function (f) { f(s); });
  }
  try { choice = read(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* first visit, or storage is off */ }
  try { own = JSON.parse(localStorage.getItem(OWN)); } catch (e) { /* same */ }
  apply();
  setInterval(apply, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) apply(); });
  addEventListener('storage', function (e) { if (e.key === KEY) { try { choice = read(JSON.parse(e.newValue)); } catch (x) { /* keep */ } apply(); } });
  window.sealLook = {
    state: state,
    set: function (next) {
      choice = read({ mode: next.mode || choice.mode, palette: next.palette || choice.palette });
      try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch (e) { /* still applies to this visit */ }
      apply();
    },
    /* What the lab published. */
    publish: function (look) {
      own = look || null;
      try { if (own) localStorage.setItem(OWN, JSON.stringify(own)); else localStorage.removeItem(OWN); } catch (e) { /* still applies to this visit */ }
      apply();
    },
    /* A draft on the admin page's copy of the site. Nothing is remembered. */
    show: function (look, mode) { shown = { look: look || null, mode: pick(mode, MODES, 'day'), palette: 'seal' }; apply(); },
    listen: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (g) { return g !== f; }); }; }
  };
  /* Ask early, so a first visit wears the published look as soon as it can. Only Netlify has an answer. */
  var src = document.currentScript && document.currentScript.src;
  if (src && new URL(src).pathname === '/look.js' && window.fetch) {
    window.sealSite = fetch('/api/site', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    window.sealSite.then(function (x) { if (x && 'look' in x) window.sealLook.publish(x.look); });
  }
})();
