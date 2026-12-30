import students from '../data/students.json';
import publications from '../data/publications.json';
import { fmtDate } from './site';

/*
 * Students and their research stories. One entry in src/data/students.json is one
 * student: a card on the People page and, once it has steps, a page at #story/<id>.
 * README.md has a blank entry to copy.
 */
export const KINDS = {
  home: 'Home',
  offer: 'Offer accepted',
  start: 'Started',
  scholarship: 'Scholarship',
  fellowship: 'Fellowship',
  grant: 'Grant',
  award: 'Award',
  paper: 'Paper',
  preprint: 'Preprint',
  conference: 'Conference',
  workshop: 'Workshop',
  talk: 'Talk',
  internship: 'Internship',
  degree: 'Degree',
  other: 'Milestone',
};

const slug = (name) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* A paper that is already on the Publications page only needs its id. */
const paper = (p) => {
  const known = p.paper && publications.find((x) => x.id === p.paper);
  return known ? { title: known.title, where: known.venue, url: known.url, ...p } : p;
};

const steps = (s) => {
  // Undated steps keep their place in the list, after the dated ones.
  const list = (s.steps || []).filter((x) => x && (x.title || x.paper || x.items?.length)).map((x) => ({ ...paper(x), items: x.items?.map(paper) }));
  list.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  if (s.country?.name) list.unshift({ kind: 'home', title: s.country.name, text: s.country.text, country: s.country });
  return list.map((x) => {
    const label = x.label || KINDS[x.kind] || KINDS.other;
    return { ...x, label, when: x.when ?? (x.date ? fmtDate(x.date) : '') };
  });
};

export const ALL_STUDENTS = students.map((s) => ({ ...s, id: s.id || slug(s.name), steps: steps(s) }));
export const studentAt = (id) => ALL_STUDENTS.find((s) => s.id === id && s.steps.length > 0);
export const withStories = ALL_STUDENTS.filter((s) => s.steps.length > 0);
