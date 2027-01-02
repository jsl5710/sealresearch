import React, { useEffect, useRef } from 'react';

import { ThemeProvider } from './theme/ThemeContext';
import { BudgetProvider } from './theme/BudgetContext';
import AdminLoginModal, { AdminKeystrokeListener } from './components/AdminLogin';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BudgetSection from './sections/BudgetSection';
import { useRoute } from './lib/route';

import Home from './pages/Home';
import People from './pages/People';
import Join from './pages/Join';
import News from './pages/News';
import Publications from './pages/Publications';
import Courses from './pages/Courses';
import Resources from './pages/Resources';
import Grants from './pages/Grants';
import Conferences from './pages/Conferences';
import Handbook from './pages/Handbook';
import Story from './pages/Story';
import StudentStory from './pages/StudentStory';
import OwnPage from './pages/OwnPage';
import { studentAt } from './lib/students';
import { pageAt, useLive } from './lib/live';

/*
 * Two looks, one site.
 *   color: gradient opening and large serif titles (home, people, join)
 *   plain: white page, thin line drawings, one large opening statement
 *          (everything you read or look things up in)
 */
const PAGES = {
  home: [Home, 'color'],
  people: [People, 'color', 'People'],
  join: [Join, 'color', 'Join Us'],
  news: [News, 'plain', 'News'],
  publications: [Publications, 'plain', 'Publications'],
  courses: [Courses, 'plain', 'Courses'],
  resources: [Resources, 'plain', 'Resources'],
  grants: [Grants, 'plain', 'Grants'],
  conferences: [Conferences, 'plain', 'Conferences'],
  handbook: [Handbook, 'plain', 'Handbook'],
  story: [Story, 'plain', 'Research Story'],
  path: [StudentStory, 'plain', 'Research Story'],
  budget: [BudgetSection, 'plain', 'Budget'],
  own: [OwnPage, 'plain', 'Not found'],
};
const SITE = 'SEAL: Secure and Ethical AI Lab';

function Site() {
  const { page, anchor, who, slug } = useRoute();
  const live = useLive();
  const own = page === 'own' ? pageAt(live, slug) : null;
  const [Page, base, title] = PAGES[page];
  const look = own && own.style !== 'plain' ? 'color' : base;
  const name = (who && studentAt(who)?.name) || own?.title || title;
  const main = useRef(null);
  const first = useRef(true);

  useEffect(() => { document.title = name ? `${name} · SEAL` : SITE; }, [name]);

  useEffect(() => {
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    // Tell screen readers the page changed, but leave the first load alone.
    if (!first.current && !target) main.current?.focus({ preventScroll: true });
    first.current = false;
  }, [page, anchor, who, slug]);

  return (
    <div className={`site ${look}`}>
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to content</a>
      <Navbar page={page === 'path' ? 'people' : slug ? `p/${slug}` : page} plain={look === 'plain'} />
      <main id="content" ref={main} tabIndex={-1} key={`${page}/${who || slug || ''}`}><Page who={who} slug={slug} /></main>
      <Footer plain={look === 'plain'} />
      <AdminKeystrokeListener />
      <AdminLoginModal />
    </div>
  );
}

const App = () => (
  <ThemeProvider>
    <BudgetProvider>
      <Site />
    </BudgetProvider>
  </ThemeProvider>
);

export default App;
