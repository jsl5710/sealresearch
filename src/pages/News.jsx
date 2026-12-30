import React, { useMemo, useState } from 'react';
import news from '../data/news.json';
import { Block, Statement } from '../components/Bits';
import { NewsDrawing } from '../components/Drawings';
import { fmtDate, fmtDay } from '../lib/site';

const ORDER = ['Paper', 'Award', 'Announcement', 'Talk', 'Press'];

const News = () => {
  const [tag, setTag] = useState('all');
  // The JSON is hand-edited, so sort here rather than rely on its order.
  const items = useMemo(() => [...news].sort((a, b) => b.date.localeCompare(a.date)), []);
  const timeline = useMemo(() => [...items].reverse().map((n) => ({ ...n, when: fmtDate(n.date) })), [items]);
  const tags = [...ORDER, ...new Set(items.map((n) => n.tag).filter((t) => !ORDER.includes(t)))]
    .map((id) => ({ id, label: id, count: items.filter((n) => n.tag === id).length })).filter((t) => t.count);
  const shown = items.filter((n) => tag === 'all' || n.tag === tag);
  const years = [...new Set(shown.map((n) => n.date.slice(0, 4)))];

  return (
    <div className="page">
      <Statement lead="What we've been up to.">Papers, talks, awards, press and announcements from the lab since {items[items.length - 1].date.slice(0, 4)}.</Statement>
      <NewsDrawing items={timeline} tags={tags} tag={tag} onTag={setTag} />
      <p className="count" role="status">
        {tag === 'all' ? `All ${items.length} items` : <>{shown.length} of {items.length} items: {tag} <button type="button" onClick={() => setTag('all')}>Show all</button></>}
      </p>
      {years.map((y) => {
        const list = shown.filter((n) => n.date.startsWith(y));
        return (
          <Block key={y} title={y} note={`${list.length} item${list.length === 1 ? '' : 's'}`}>
            <ol className="entries">
              {list.map((n) => (
                <li key={n.id} id={`news-${n.id}`}>
                  <p className="meta">{fmtDay(n.date)}<span>{n.tag}</span></p>
                  <div><h3>{n.title}</h3><p>{n.summary}</p></div>
                </li>
              ))}
            </ol>
          </Block>
        );
      })}
    </div>
  );
};

export default News;
