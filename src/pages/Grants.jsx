import React from 'react';
import data from '../data/grants.json';
import { Block, Out, Statement } from '../components/Bits';
import { WaterDrawing } from '../components/Drawings';
import GrantsPipeline from '../sections/GrantsPipeline';
import { fmtDate } from '../lib/site';

const AWARDED = new Set(['awarded', 'active']);
const STATUS = { awarded: 'Awarded', active: 'Active' };

const Grants = () => {
  const awarded = data.grants.filter((g) => AWARDED.has(g.status)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <div className="page">
      <Statement lead="Funding & opportunities.">Funding supporting SEAL's research across internal CU Boulder programs, federal agencies, and industry sponsors.</Statement>
      <WaterDrawing />
      <Block title="Awarded & Active" note={`${awarded.length} grants`}>
        <ol className="entries">
          {awarded.map((g) => (
            <li key={g.id}>
              <p className="meta">{fmtDate(g.date)}<span>{STATUS[g.status]}, {g.role}</span></p>
              <div>
                <h3>{g.url ? <Out href={g.url}>{g.title}</Out> : g.title}</h3>
                <p className="venue">{g.program}</p>
                <p>{g.notes}</p>
                <p className="dim">Amount: {g.amount || 'TBA'}</p>
              </div>
            </li>
          ))}
        </ol>
      </Block>
      <GrantsPipeline />
    </div>
  );
};

export default Grants;
