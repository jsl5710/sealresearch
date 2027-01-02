import React from 'react';
import lab from '../data/lab.json';
import { asset } from '../lib/site';
import { AdminLoginLink } from './AdminLogin';
import { Out } from './Bits';

const LINKS = [
  ['Mission', 'mission'], ['Domains', 'domains'], ['Research', 'research'], ['Projects', 'projects'], ['People', 'people'],
  ['Publications', 'publications'], ['News', 'news'], ['Courses', 'courses'], ['Resources', 'resources'], ['Grants', 'grants'],
  ['Conferences', 'conferences'], ['Join Us', 'join'], ['Handbook', 'handbook'], ['Research Story', 'story'], ['Contact', 'contact'],
];

const Footer = ({ plain }) => (
  <footer className={plain ? 'foot plain' : 'foot'}>
    <div className="wrap">
      <img src={asset('seal-logo.png')} alt="Seal of the Secure and Ethical AI Lab, University of Colorado Boulder" width="640" height="626" loading="lazy" />
      <div className="about">
        <p>{lab.mission}</p>
        <p className="social">
          {lab.social.twitter && <Out href={lab.social.twitter}>Twitter/X</Out>}
          {lab.social.github && <Out href={lab.social.github}>GitHub</Out>}
          <a href={`mailto:${lab.email}`}>{lab.email}</a>
        </p>
      </div>
      <ul className="map">{LINKS.map(([n, id]) => <li key={id}><a href={`#${id}`}>{n}</a></li>)}</ul>
      <address>
        {lab.department}<br />
        {lab.college && <><Out href={lab.collegeUrl}>{lab.college}</Out><br /></>}
        <Out href={lab.institutionUrl}>{lab.institution}</Out><br />
        {lab.location}
      </address>
    </div>
    <p className="legal">&copy; {new Date().getFullYear()} {lab.name}. Built in Boulder, CO. <AdminLoginLink /></p>
  </footer>
);

export default Footer;
