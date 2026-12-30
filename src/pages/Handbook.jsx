import React, { useMemo } from 'react';
import md from '../content/handbook.md?raw';
import { mdToHtml, slug } from '../lib/markdown';
import { Out, Statement } from '../components/Bits';
import { RosetteDrawing } from '../components/Drawings';
import { file } from '../lib/site';

const Handbook = () => {
  const html = useMemo(() => mdToHtml(md), []);
  const toc = useMemo(() => md.split('\n').filter((l) => /^## \d+\./.test(l)).map((l) => l.slice(3).trim()), []);
  return (
    <div className="page">
      <Statement lead="How the lab works.">
        SEAL's operating norms — culture, authorship, communication, project lifecycle, wellbeing, and data ethics.
        Written down so that how the lab works is visible before you join it.
      </Statement>
      <RosetteDrawing />
      <div className="book">
        <nav className="toc" aria-label="Handbook contents">
          <p>Draft v1, living document</p>
          <ol>{toc.map((t) => <li key={t}><a href={`#hb-${slug(t)}`}>{t.replace(/^\d+\.\s+/, '')}</a></li>)}</ol>
          <p className="linkrow">
            <a href={file('handbook.md')} download="SEAL-Handbook-v1-draft.md">Download markdown</a>
            <Out href="https://github.com/jsl5710/sealresearch/blob/main/public/handbook.md">View on GitHub</Out>
          </p>
        </nav>
        <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
};

export default Handbook;
