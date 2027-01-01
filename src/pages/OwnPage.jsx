import React, { useEffect } from 'react';
import { mdToHtml } from '../lib/markdown';
import { askPrivate, canSignIn, pageAt, useLive } from '../lib/live';
import { Dawn, Statement } from '../components/Bits';

/** A page made on the admin page. A private one reads as missing to everyone but its owner. */
const OwnPage = ({ slug }) => {
  const live = useLive(), page = pageAt(live, slug), { framed } = live;
  const ask = live.ready && page === undefined;
  useEffect(() => { if (ask) askPrivate(slug); }, [ask, slug]);

  if (page === undefined) return <div className="page" aria-busy="true" />;
  if (!page) {
    return (
      <div className="page">
        <Statement lead="There is no page here.">The address may have changed.</Statement>
        <p className="count"><a href="#top">Go to the home page</a>{canSignIn && !framed && <> or <a href={`/admin/p/${encodeURIComponent(slug)}`}>sign in</a> if you run this site</>}.</p>
      </div>
    );
  }
  const words = <div className="prose" dangerouslySetInnerHTML={{ __html: mdToHtml(page.body || '') }} />;
  return (
    <>
      {page.style === 'plain'
        ? <div className="page"><Statement lead={page.title}>{page.summary}</Statement><div className="own-page">{words}</div></div>
        : <><Dawn title={page.title} tone="left">{page.summary}</Dawn><section className="wrap own-page">{words}</section></>}
      {page.onlyYou && <p className="only-you">Only you can see this page</p>}
    </>
  );
};
export default OwnPage;
