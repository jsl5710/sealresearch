import React from 'react';
import lab from '../data/lab.json';
import themes from '../data/themes.json';
import projectsData from '../data/projects.json';
import publications from '../data/publications.json';
import grantsData from '../data/grants.json';
import news from '../data/news.json';
import Seal from '../components/Seal';
import Domains from '../components/Domains';
import { Out } from '../components/Bits';
import { asset, fmtDate, themeOf, themeShort } from '../lib/site';

const PROJECT_STATUS = { planning: 'Planning', active: 'Active', 'wrapping-up': 'Wrapping up', archived: 'Archived' };
const STATS = [['79', 'Languages studied'], ['12+', 'Published papers'], ['1', 'Social Impact Award']];

const Hero = () => (
  <header className="dawn hero" id="top">
    <div className="wrap">
      <h1 className="display">Secure &amp; Ethical<br />AI Lab</h1>
      <p className="lede">{lab.tagline}</p>
      <p className="est">{lab.institution} · Established {lab.founded}</p>
      <p className="acts">
        <a className="pill" href="#research">Explore our research</a>
        <a className="pill ghost" href="#join">Join the lab</a>
      </p>
    </div>
    <Seal filled className="on-ice" />
  </header>
);

const Project = ({ p }) => {
  const grants = (p.grantIds || []).map((id) => grantsData.grants.find((g) => g.id === id)).filter(Boolean);
  const outputs = p.outputIds?.length || 0;
  return (
    <article className="project">
      <div>
        <p className="status">{PROJECT_STATUS[p.status] || p.status}{p.start && `, started ${fmtDate(p.start)}`}{p.end && `, ended ${fmtDate(p.end)}`}</p>
        <h3>{p.url ? <Out href={p.url}>{p.title}</Out> : p.title}</h3>
      </div>
      <div>
        <p className="big">{p.direction}</p>
        <p>{p.summary}</p>
        <dl>
          <div><dt>Themes</dt><dd>{(p.themeIds || []).map(themeOf).filter(Boolean).map(themeShort).join(', ')}</dd></div>
          <div><dt>Funding</dt><dd>{grants.length ? grants.map((g) => <a key={g.id} href="#grants">{g.program}</a>) : 'None listed'}</dd></div>
          <div><dt>Outputs</dt><dd>{outputs ? <a href="#publications">{outputs} publication{outputs === 1 ? '' : 's'}</a> : 'In progress'}</dd></div>
        </dl>
      </div>
    </article>
  );
};

const Home = () => {
  const latest = [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const featured = publications.filter((p) => p.featured).sort((a, b) => !!b.award - !!a.award).slice(0, 5);

  return (
    <>
      <Hero />

      <section className="mission wrap" id="mission">
        <h2 className="display">Safety is a design constraint from the start.</h2>
        <p className="big">{lab.mission}</p>
        <dl className="stats">
          {STATS.map(([k, v]) => <div key={v}><dd>{k}</dd><dt>{v}</dt></div>)}
        </dl>
      </section>

      <Domains />

      <section className="wrap" id="research">
        <div className="intro">
          <h2 className="display">Four areas we work in.</h2>
          <p>Every project in the lab belongs to at least one of these four areas, and often to more than one.</p>
        </div>
        <div className="themes">
          {themes.map((t, i) => (
            <article key={t.id} className={`theme t${i + 1}`}>
              <header>
                <p>{t.eyebrow}</p>
                <h3>{t.title}</h3>
              </header>
              <p className="sum">{t.summary}</p>
              <p>{t.description}</p>
              <ul className="tags">{t.keywords.map((k) => <li key={k}>{k}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap" id="projects">
        <div className="intro">
          <h2 className="display">Projects, funding, and outputs.</h2>
          <p>Each project is listed with its research themes, the grants that fund it, and the papers, datasets, and tools it produces.</p>
        </div>
        {projectsData.projects.map((p) => <Project key={p.id} p={p} />)}
      </section>

      <section className="wrap split">
        <div>
          <h2>Recent papers</h2>
          <ul className="rows">
            {featured.map((p) => (
              <li key={p.id}>
                <p className="meta">{p.venue}{p.award && <b>{p.award}</b>}</p>
                <h3>{p.url ? <Out href={p.url}>{p.title}</Out> : p.title}</h3>
              </li>
            ))}
          </ul>
          <a className="pill line" href="#publications">All {publications.length} publications</a>
        </div>
        <div>
          <h2>Latest news</h2>
          <ul className="rows">
            {latest.map((n) => (
              <li key={n.id}>
                <p className="meta">{fmtDate(n.date)}<span>{n.tag}</span></p>
                <h3>{n.title}</h3>
              </li>
            ))}
          </ul>
          <a className="pill line" href="#news">All news</a>
        </div>
      </section>

      <section className="wrap" id="contact">
        <div className="reach">
          <div>
            <h2 className="display">Get in touch.</h2>
            <p className="mail"><a href={`mailto:${lab.email}`}>{lab.email}</a></p>
            <p>
              {lab.department}<br />{lab.college}<br />{lab.institution}<br />{lab.location}
            </p>
            <p className="acts">
              {lab.social.twitter && <Out className="pill line" href={lab.social.twitter}>Twitter/X</Out>}
              {lab.social.github && <Out className="pill line" href={lab.social.github}>GitHub</Out>}
            </p>
          </div>
          {/* Self-hosted map: third-party embeds get blocked. Attribution is required (ODbL). */}
          <Out className="mapimg" href="https://www.openstreetmap.org/?mlat=40.0076&mlon=-105.2659#map=15/40.0076/-105.2659">
            <img src={asset('campus-map.jpg')} width="768" height="512" loading="lazy" alt="Map showing the University of Colorado Boulder main campus, with the lab's location marked." />
            <span>&copy; OpenStreetMap contributors</span>
          </Out>
        </div>
      </section>
    </>
  );
};

export default Home;
