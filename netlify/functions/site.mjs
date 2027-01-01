import { forVisitors, read } from '../lib/store.mjs';
import { json } from '../lib/answer.mjs';

/* What the admin page has made public. Nothing else ever leaves through here. Not cached, so a page made private is gone at once. */
export default async () => {
  try { return json(forVisitors(await read())); } catch (e) {
    console.error('site', e?.message);
    return json({ error: 'unavailable' }, 503);
  }
};
export const config = { path: '/api/site', method: 'GET' };
