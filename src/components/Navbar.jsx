import React, { useEffect, useRef, useState } from 'react';
import lab from '../data/lab.json';
import { asset } from '../lib/site';
import { useLive } from '../lib/live';
import { useTheme } from '../theme/ThemeContext';
import Colors from './Colors';

const PRIMARY = [
  ['Research', 'research'], ['People', 'people'], ['Publications', 'publications'], ['News', 'news'], ['Join Us', 'join'],
];
const MORE = [
  ['Mission', 'mission'], ['Domains', 'domains'], ['Projects', 'projects'], ['Courses', 'courses'], ['Resources', 'resources'], ['Grants', 'grants'],
  ['Conferences', 'conferences'], ['Handbook', 'handbook'], ['Research Story', 'story'],
];

const Navbar = ({ page, plain }) => {
  const { isAdmin } = useTheme();
  const [open, setOpen] = useState(false);
  const nav = useRef(null);
  const own = useLive().pages.filter((p) => p.menu).map((p) => [p.title, `p/${p.slug}`]);
  const more = [...MORE, ...own, ...(isAdmin ? [['Budget (admin)', 'budget']] : [])];

  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); nav.current?.querySelector('.menu-button')?.focus(); } };
    const away = (e) => { if (!nav.current?.contains(e.target) || e.target.closest?.('.colors')) setOpen(false); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
    };
  }, [open]);

  const link = ([name, id], cls) => (
    <a key={id} className={cls} href={`#${id}`} aria-current={page === id ? 'page' : undefined} onClick={() => setOpen(false)}>{name}</a>
  );

  return (
    <nav className={plain ? 'nav plain' : 'nav'} aria-label="Main" ref={nav}>
      <div className="bar">
        <a className="brand" href="#top" onClick={() => setOpen(false)}>
          <img src={asset('seal-logo.png')} alt="" width="40" height="39" />
          <span>{lab.short}</span>
          <span className="sr-only"> home</span>
        </a>
        <div className="links">
          {PRIMARY.map((l) => link(l))}
          <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((o) => !o)}>
            <span className="wide">More</span><span className="narrow">Menu</span>
            <svg viewBox="0 0 12 8" width="11" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </button>
        </div>
        <div className="tools">
          <Colors />
          <a className="contact" href="#contact" onClick={() => setOpen(false)}>Contact</a>
        </div>
      </div>
      <div className="menu" id="site-menu" hidden={!open}>
        {PRIMARY.map((l) => link(l, 'narrow'))}
        {more.map((l) => link(l))}
        <a className="narrow" href="#contact" onClick={() => setOpen(false)}>Contact</a>
      </div>
    </nav>
  );
};

export default Navbar;
