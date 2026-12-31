import students from '../data/students.json';
import publications from '../data/publications.json';
import { fmtDate } from './site';

/*
 * Students and their research stories. One entry in src/data/students.json is one
 * student: a card on the People page and, once it has steps or a quote, a page at
 * #story/<id>.
 * README.md has a blank entry to copy.
 */
/* The two groups on the People page: `group` in students.json, "mentee" if left out. */
export const GROUPS = { student: 'Lab student', mentee: 'Mentee' };

export const KINDS = {
  home: 'Home',
  education: 'Education',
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

/* What came before the lab, or goes on beside it: one list, newest first in the file. */
const education = (s) => (s.education || []).map((e) => ({
  title: e.degree || e.school,
  where: e.degree ? e.school : '',
  when: e.when ?? (e.start && e.end ? `${fmtDate(e.start)} to ${fmtDate(e.end)}` : e.start ? `since ${fmtDate(e.start)}` : e.end ? fmtDate(e.end) : ''),
}));

const steps = (s) => {
  // Undated steps keep their place in the list, after the dated ones.
  const list = (s.steps || []).filter((x) => x && (x.title || x.paper || x.items?.length)).map((x) => ({ ...paper(x), items: x.items?.map(paper) }));
  list.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  const past = education(s);
  // Education opens the path. On its own it makes a story only beside a sentence about the student's research.
  const story = list.length > 0 || Boolean(s.quote);
  if (story && past.length) list.unshift({ kind: 'education', items: [...past].reverse() });
  if (story && s.country?.name) list.unshift({ kind: 'home', title: s.country.name, text: s.country.text, country: s.country });
  return list.map((x) => {
    const label = x.label || KINDS[x.kind] || KINDS.other;
    return { ...x, label, when: x.when ?? (x.date ? fmtDate(x.date) : '') };
  });
};

export const ALL_STUDENTS = students.map((s) => ({ ...s, id: s.id || slug(s.name), group: GROUPS[s.group] ? s.group : 'mentee', education: education(s), steps: steps(s) }));
export const studentAt = (id) => ALL_STUDENTS.find((s) => s.id === id && s.steps.length > 0);
export const withStories = ALL_STUDENTS.filter((s) => s.steps.length > 0);
