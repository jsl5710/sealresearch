import { Refused, forOwner, isOwner, put, read } from '../lib/store.mjs';
import { json } from '../lib/answer.mjs';

/*
 * The admin page's data. Netlify says who is signed in (context.user); nothing
 * in the request can. A visitor gets the same answer whatever they ask for, so
 * they can't even learn whether a private page exists.
 */
const NO = () => json({ error: 'sign in' }, 401);

export default async (req, context) => {
  // Only this site's own pages can ask: other sites can't add this header.
  const from = req.headers.get('sec-fetch-site');
  if (!context.user || req.headers.get('x-seal-admin') !== '1' || (from && from !== 'same-origin')) return NO();
  try {
    if (!(await isOwner(context.user))) return NO();
    const url = new URL(req.url), what = url.pathname.replace(/^\/api\/admin\/?/, '').replace(/\/$/, '');
    if (req.method === 'GET' && what === 'state') {
      const { pages, look, looks } = await read();
      return json({ pages, look, looks });
    }
    if (req.method === 'GET' && what === 'page') {
      const page = forOwner(await read(), url.searchParams.get('slug') || '');
      return page ? json(page) : json({ error: 'nothing here' }, 404);
    }
    if (req.method === 'PUT' && what === 'save') {
      const raw = await req.text();
      if (raw.length > 900000) throw new Refused(413, 'too long');
      let ask;
      try { ask = JSON.parse(raw); } catch { throw new Refused(400, 'not readable'); }
      if (!ask || typeof ask.path !== 'string' || ask.body === undefined) throw new Refused(400, 'not readable');
      return json(await put(ask.path, ask.body, ask.rev));
    }
    return json({ error: 'nothing here' }, 404);
  } catch (e) {
    if (e instanceof Refused) return json({ error: e.why }, e.status);
    console.error('admin-api', e?.message);
    return json({ error: 'unavailable' }, 503);
  }
};
export const config = { path: ['/api/admin', '/api/admin/*'] };
