import { getStore } from '@netlify/blobs';
import { checks, compile, side, whole } from '../../public/admin-app/kit.js';

/*
 * Everything made on the admin page, in one document in Netlify's storage,
 * which visitors can't reach. One document means every change is all or
 * nothing: a page made private can't come back through a half-finished write.
 *   owner   the Netlify user id of whoever runs the site
 *   pages   id -> { title, slug, summary, body, style, menu, order, auto, public, live, rev }
 *           `live` is the copy visitors read, and exists only while `public` is true
 *   look    { draft, live, rev }
 *   looks   id -> { at, look, rev }   looks published earlier
 */
const KEY = 'site';
const store = () => getStore({ name: 'seal-admin', consistency: 'strong' });
const EMPTY = { owner: null, pages: {}, look: { draft: null, live: null, rev: 0 }, looks: {} };

const load = async () => {
  const got = await store().getWithMetadata(KEY, { type: 'json' });
  return { data: { ...structuredClone(EMPTY), ...(got?.data || {}) }, etag: got?.etag };
};
export const read = async () => (await load()).data;

/** Change the document. If someone else wrote in between, read again and repeat. */
export const change = async (edit) => {
  for (let i = 0; i < 8; i += 1) {
    const { data, etag } = await load();
    const answer = edit(data);
    const { modified } = await store().setJSON(KEY, data, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    if (modified) return answer;
    await new Promise((r) => { setTimeout(r, 40 * (i + 1) + Math.random() * 60); });
  }
  throw new Refused(503, 'busy');
};

export class Refused extends Error {
  constructor(status, why) { super(why); this.status = status; this.why = why; }
}

/** The first member of the Netlify team to sign in runs the site. Everyone after that is a stranger to it. */
export const isOwner = async (user) => {
  if (!user?.id) return false;
  const { owner } = await read();
  if (owner) return owner === user.id;
  return change((data) => { data.owner ||= user.id; return data.owner === user.id; });
};

const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const words = (p) => ({
  title: text(p?.title, 120), slug: text(p?.slug, 60), summary: text(p?.summary, 240), body: text(p?.body, 200000),
  style: p?.style === 'plain' ? 'plain' : 'color', menu: p?.menu === true,
});
const goodSlug = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

const cleanPage = (p, id, data) => {
  const page = { ...words(p), order: Number.isFinite(p?.order) ? p.order : 0, auto: p?.auto === true, public: p?.public === true, live: null };
  if (page.slug && !goodSlug(page.slug)) throw new Refused(422, 'address');
  if (page.public) {
    page.live = words(p.live);
    if (!page.live.title.trim() || !goodSlug(page.live.slug)) throw new Refused(422, 'title and address');
    if (Object.entries(data.pages).some(([other, q]) => other !== id && q.public && q.live?.slug === page.live.slug)) throw new Refused(422, 'address taken');
  }
  return page;
};
const cleanLook = (l) => {
  const draft = whole(l?.draft), live = whole(l?.live);
  if (['day', 'night'].some((m) => checks(side(live, m)).some((c) => !c.ok))) throw new Refused(422, 'too faint to read');
  return { draft, live };
};

/** Save or delete (body null) one thing. `rev` is the version the change was made from. */
export const put = (path, body, rev) => change((data) => {
  const [, kind, id] = /^(pages|looks)\/([a-z0-9-]{2,40})$/.exec(path) || [null, path === 'look' ? 'look' : null, null];
  if (!kind) throw new Refused(404, 'nothing here');
  const now = kind === 'look' ? data.look : data[kind][id];
  if (body === null) {
    if (kind === 'look') throw new Refused(400, 'not that');
    if (now && now.rev !== rev) throw new Refused(409, 'changed elsewhere');
    delete data[kind][id];
    return { rev: 0 };
  }
  const next = kind === 'pages' ? cleanPage(body, id, data) : kind === 'look' ? cleanLook(body) : { at: Number(body.at) || 0, look: whole(body.look) };
  const { rev: have = 0, ...was } = now || {};
  if (now && JSON.stringify(was) === JSON.stringify(next)) return { rev: have }; // a repeat of a write that already landed
  if (have !== (rev || 0)) throw new Refused(409, 'changed elsewhere');
  if (!now && Object.keys(data[kind] || {}).length >= 300) throw new Refused(422, 'too many');
  const at = { ...next, rev: have + 1 };
  if (kind === 'look') data.look = at; else data[kind][id] = at;
  return { rev: at.rev };
});

/** What everybody may see: the published look, and the published copy of public pages. */
export const forVisitors = (data) => {
  const look = compile(data.look.live);
  const plain = !look.day && !look.night && !look.still && !Object.keys(look.all).length;
  const pages = Object.values(data.pages).filter((p) => p.public === true && p.live).sort((a, b) => a.order - b.order).map((p) => words(p.live));
  return { look: plain ? null : look, pages };
};
/** One page for its owner, as last written. */
export const forOwner = (data, slug) => {
  const p = Object.values(data.pages).find((q) => q.slug === slug);
  return p ? words(p) : null;
};
