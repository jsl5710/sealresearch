import publications from '../data/publications.json';
import themes from '../data/themes.json';
import people from '../data/people.json';
import students from '../data/students.json';

export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;
/* Documents (PDF, Markdown). Separate so a preview copy can point at the live files. */
export const file = (path) => `${import.meta.env.VITE_FILES || import.meta.env.BASE_URL}${path}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-21" -> "Dec 21, 2026"; "2026-08" -> "Aug 2026"; anything else unchanged. */
export const fmtDate = (d) => {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || '');
  if (!m) return d || '';
  return m[3] ? `${MONTHS[m[2] - 1]} ${+m[3]}, ${m[1]}` : `${MONTHS[m[2] - 1]} ${m[1]}`;
};
export const fmtDay = (d) => {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(d || '');
  return m ? `${MONTHS[m[1] - 1]} ${+m[2]}` : d;
};
export const fmtRange = (a, b) => {
  if (!a) return 'TBA';
  if (!b || a === b) return fmtDate(a);
  if (a.slice(0, 7) === b.slice(0, 7)) return `${fmtDay(a)}–${+b.slice(8)}, ${a.slice(0, 4)}`;
  if (a.slice(0, 4) === b.slice(0, 4)) return `${fmtDay(a)} – ${fmtDate(b)}`;
  return `${fmtDate(a)} – ${fmtDate(b)}`;
};
export const fmtPeriod = (start, end) => `${fmtDate(start)} – ${end ? fmtDate(end) : 'Present'}`;

export const themeOf = (id) => themes.find((t) => t.id === id);
export const themeShort = (t) => t.short || t.title;

/* Names set in bold in author lists: the PI and any student with a real entry. */
const strip = (n) => n.replace(/^Dr\.\s+/, '').replace(/\s+[A-Z]\.\s+/, ' ');
const MEMBERS = new Set([people.pi, ...people.students, ...students].map((p) => strip(p.name)));
export const isMember = (name) => MEMBERS.has(strip(name));

/*
 * Papers per venue series ("ACL 2027" -> "ACL"), matched on a word boundary
 * so NAACL and EACL papers are not counted as ACL. Findings and co-located
 * workshops count. Journals carry an explicit `match`.
 */
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const papersAt = (c) => {
  const pats = c.match?.length ? c.match : [esc(c.name.replace(/\s*\d{4}\s*$/, '').trim())];
  const res = pats.map((p) => new RegExp(`\\b${p}\\b`));
  return publications.filter((p) => res.some((re) => re.test(String(p.venue || '')))).length;
};
