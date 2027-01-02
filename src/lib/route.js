import { useEffect, useState } from 'react';

/*
 * Pages are addressed by the hash, using the same names the one-page site
 * used as anchors. So every link that already exists (#news, #publications,
 * #join, #hb-3-authorship) still lands on the right content, and nothing
 * needs server-side routing on either host.
 */
const PAGES = ['people', 'join', 'news', 'publications', 'courses', 'resources', 'grants', 'conferences', 'handbook', 'story', 'budget'];
const HOME_ANCHORS = ['mission', 'domains', 'research', 'projects', 'contact'];

export const parse = (hash) => {
  const id = decodeURIComponent(String(hash || '').replace(/^#/, ''));
  if (PAGES.includes(id)) return { page: id, anchor: '' };
  if (id.startsWith('story/')) return { page: 'path', anchor: '', who: id.slice(6) };
  if (id.startsWith('p/')) return { page: 'own', anchor: '', slug: id.slice(2) };
  if (id.startsWith('hb-')) return { page: 'handbook', anchor: id };
  return { page: 'home', anchor: HOME_ANCHORS.includes(id) ? id : '' };
};

export const useRoute = () => {
  const [route, setRoute] = useState(() => parse(typeof window === 'undefined' ? '' : window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
};
