import React from 'react';
import domains from '../data/domains.json';
import { Out } from './Bits';

/* The fields the lab works in, each tied to public work. Edit src/data/domains.json. */
const Domains = () => (
  <section className="wrap" id="domains">
    <div className="intro">
      <h2 className="display">The domains behind our work.</h2>
      <p>The lab works across human language technology, AI safety and cybersecurity informatics, social informatics and sociolinguistics, fairness and ethics, and health informatics.</p>
    </div>
    <ul className="domains">
      {domains.map((d) => (
        <li key={d.id} className={`dom-${d.id}`}>
          <h3>{d.name}</h3>
          <div>
            <p className="big">{d.text}</p>
            <ul>
              {d.work.map(([title, where, url]) => (
                <li key={title}>
                  {url.startsWith('#') ? <a href={url}>{title}</a> : <Out href={url}>{title}</Out>}
                  <span className="dim">{where}</span>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default Domains;
