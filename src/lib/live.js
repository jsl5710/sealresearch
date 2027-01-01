import { useSyncExternalStore } from 'react';

/*
 * Pages made on the admin page. /api/site sends public ones to everybody.
 * A private page is never in that answer, in this code or in a visitor's
 * browser: the server hands it only to the signed-in owner, one page at a time.
 * Where the server isn't there (the GitHub Pages copy), there are no such pages.
 */
const home = import.meta.env.BASE_URL === '/';
let state = { pages: [], ready: !home, framed: false, asked: {} };
const heard = new Set();
const set = (next) => { state = { ...state, ...next }; heard.forEach((f) => f()); };
const pages = (list) => (Array.isArray(list) ? list : []).filter((p) => p && typeof p.slug === 'string' && typeof p.title === 'string');

if (typeof window !== 'undefined' && home) {
  Promise.resolve(window.sealSite).then((x) => { if (!state.framed) set({ pages: pages(x?.pages), ready: true }); });

  // The admin page, on this same address, shows the site in a frame and hands it the draft.
  if (window.parent !== window) {
    window.addEventListener('message', (e) => {
      if (e.source !== window.parent || e.origin !== window.location.origin || !e.data?.seal) return;
      const { look, mode, pages: list, go } = e.data.seal;
      window.sealLook?.show(look, mode);
      set({ pages: pages(list), ready: true, framed: true });
      if (typeof go === 'string' && window.location.hash.slice(1) !== go) window.location.hash = go;
    });
    window.addEventListener('hashchange', () => window.parent.postMessage({ sealAt: window.location.hash.slice(1) }, window.location.origin));
    window.parent.postMessage({ sealReady: true }, window.location.origin);
  }
}

/** Ask for a private page. Anyone but the owner gets the same "no" for every address. */
export const askPrivate = async (slug) => {
  let page = null;
  if (home) {
    try {
      const r = await fetch(`/api/admin/page?slug=${encodeURIComponent(slug)}`, { headers: { 'x-seal-admin': '1' } });
      const p = r.ok ? await r.json() : null;
      if (typeof p?.title === 'string') page = { ...p, onlyYou: true };
    } catch { /* same as no */ }
  }
  set({ asked: { ...state.asked, [slug]: page } });
};
/** The page at an address: public, or already handed to its owner. Undefined while the answer isn't in. */
export const pageAt = (live, slug) => live.pages.find((p) => p.slug === slug) || (live.framed ? null : live.ready ? live.asked[slug] : undefined);

export const canSignIn = home;
export const useLive = () => useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f); }, () => state);
