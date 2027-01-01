import { redirectToSignIn } from '@netlify/access';
import { isOwner } from '../lib/store.mjs';
import { go, html } from '../lib/answer.mjs';
import page from '../lib/admin-page.mjs';

/*
 * /admin          the admin page, after signing in with Netlify
 * /admin/p/name   a private page's address to bookmark: signs in, then opens it
 * /admin/again    renews a sign-in that ran out (Netlify's last an hour) without losing open work
 */
const note = (title, words, status = 200) => html(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font:18px/1.5 system-ui,sans-serif;max-width:32em;margin:15vh auto;padding:0 20px;color:#121a3a;background:#fff"><h1 style="font:500 32px/1.1 Georgia,serif">${title}</h1><p>${words}</p>`, status);

export default async (req, context) => {
  if (!context.user) return redirectToSignIn();
  try {
    if (!(await isOwner(context.user))) return note('This page belongs to someone else', 'You\'re signed in to Netlify, but this site is run from a different account.', 403);
  } catch (e) {
    console.error('admin', e?.message);
    return note('The admin page can\'t be reached now', 'Your pages are safe. Please try again in a few minutes.', 503);
  }
  const path = new URL(req.url).pathname.replace(/\/+$/, '');
  const slug = /^\/admin\/p\/([a-z0-9-]{1,60})$/.exec(path)?.[1];
  if (slug) return go(`/#p/${slug}`);
  if (path === '/admin/again') return note('You\'re signed in again', 'You can close this tab and go back to the admin page. It saves what was waiting.');
  return path === '/admin' ? html(page) : go('/admin');
};
export const config = { path: ['/admin', '/admin/*'], method: 'GET' };
