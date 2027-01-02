import React from 'react';
import books from '../data/books.json';
import { Block, Out, Statement } from '../components/Bits';
import { asset } from '../lib/site';

const Resources = () => (
  <div className="page">
    <Statement lead="Resources for learning about AI.">Books on how AI and data systems work, and on how they affect people.</Statement>
    <Block title="Books" note={`${books.length} listed`}>
      <ol className="entries books">
        {books.map((b) => (
          <li key={b.url}>
            <div className="cover">
              {b.cover && (
                <Out href={b.url} tabIndex={-1} aria-hidden="true">
                  <img src={asset(`books/${b.cover}`)} alt={`Cover of ${b.title}`} loading="lazy" />
                </Out>
              )}
            </div>
            <div>
              <h3><Out href={b.url}>{b.subtitle ? `${b.title}: ${b.subtitle}` : b.title}</Out></h3>
              <p className="venue">{b.authors}</p>
              <p className="dim">{[b.publisher, b.year].filter(Boolean).join(', ')}</p>
              {b.about && <p>{b.about}</p>}
              {b.links?.length > 0 && <p className="linkrow">{b.links.map((l) => <Out key={l.name} href={l.url}>{l.name}</Out>)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Block>
  </div>
);

export default Resources;
