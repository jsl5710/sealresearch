/*
 * Colors of the site: day or night, and a palette. Loaded in <head> before
 * anything is drawn, so the page never flashes the wrong colors. It is a file
 * of its own because the site's security policy blocks inline scripts.
 *
 * Automatic follows the visitor's own clock, so it is right in every time zone:
 * day from 7 in the morning to 7 in the evening, night otherwise.
 * The choice is kept in the visitor's browser and goes nowhere else.
 */
(function () {
  var DAY = 7, NIGHT = 19, KEY = 'seal_look';
  var MODES = ['auto', 'day', 'night'], PALETTES = ['seal', 'flatirons', 'columbine', 'contrast'];
  var root = document.documentElement, listeners = [], choice = { mode: 'auto', palette: 'seal' };
  function pick(v, list, other) { return list.indexOf(v) < 0 ? other : v; }
  function read(v) {
    v = v || {};
    return { mode: pick(v.mode, MODES, 'auto'), palette: pick(v.palette, PALETTES, 'seal') };
  }
  function byClock() { var h = new Date().getHours(); return h >= DAY && h < NIGHT ? 'day' : 'night'; }
  function state() { return { mode: choice.mode, palette: choice.palette, look: choice.mode === 'auto' ? byClock() : choice.mode }; }
  var last = '';
  function apply() {
    var s = state(), now = s.mode + s.palette + s.look;
    if (now === last) return;
    last = now;
    root.setAttribute('data-look', s.look);
    root.setAttribute('data-palette', s.palette);
    listeners.forEach(function (f) { f(s); });
  }
  try { choice = read(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* first visit, or storage is off */ }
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
    listen: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (g) { return g !== f; }); }; }
  };
})();
