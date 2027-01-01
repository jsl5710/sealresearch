/** Private answers are never kept by a browser, by Netlify's cache or by search engines. */
const PRIVATE = {
  'cache-control': 'private, no-store', 'netlify-cdn-cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow',
  'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
};
export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...PRIVATE, 'content-type': 'application/json; charset=utf-8' } });
export const html = (body, status = 200) => new Response(body, {
  status,
  headers: {
    ...PRIVATE, 'content-type': 'text/html; charset=utf-8', 'x-frame-options': 'DENY',
    'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  },
});
export const go = (to) => new Response(null, { status: 302, headers: { ...PRIVATE, location: to } });
