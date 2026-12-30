import React, { useState } from 'react';
import publications from '../data/publications.json';
import themes from '../data/themes.json';
import { Authors, Block, Choices, Out, Statement } from '../components/Bits';
import { PapersDrawing } from '../components/Drawings';
import { themeOf, themeShort } from '../lib/site';

const TYPES = [
  ['journal', 'Journal articles'], ['chapter', 'Book chapters'], ['conference', 'Conference papers'],
  ['workshop', 'Workshop papers'], ['preprint', 'Under review or in preparation'], ['thesis', 'Dissertation and theses'],
];

const Publications = () => {
  const [theme, setTheme] = useState('all');
  const shown = publications.filter((p) => theme === 'all' || p.themes.includes(theme));
  const options = [{ id: 'all', label: 'All themes', count: publications.length },
    ...themes.map((t) => ({ id: t.id, label: themeShort(t), count: publications.filter((p) => p.themes.includes(t.id)).length }))];

  return (
    <div className="page">
      <Statement lead="Peer-reviewed research.">Papers are grouped by type, and you can filter them by theme. Lab members' names are in bold.</Statement>
      <PapersDrawing papers={publications} theme={theme} />
      <Choices label="Theme" options={options} value={theme} onChange={setTheme} />
      {TYPES.map(([id, label]) => {
        const list = shown.filter((p) => p.type === id).sort((a, b) => b.year - a.year);
        return list.length > 0 && (
          <Block key={id} title={label} note={`${list.length} ${id === 'chapter' ? 'chapter' : id === 'thesis' ? 'work' : 'paper'}${list.length === 1 ? '' : 's'}`}>
            <ol className="entries">
              {list.map((p) => (
                <li key={p.id} id={`paper-${p.id}`}>
                  <p className="meta">{p.year}</p>
                  <div>
                    <h3>{p.url ? <Out href={p.url}>{p.title}</Out> : p.title}</h3>
                    <p><Authors names={p.authors} /></p>
                    <p className="venue">{p.venueLong || p.venue}{p.award && <b>{p.award}</b>}</p>
                    {p.abstract && <p>{p.abstract}</p>}
                    <p className="dim">{p.themes.map(themeOf).filter(Boolean).map(themeShort).join(', ')}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Block>
        );
      })}
    </div>
  );
};

export default Publications;
