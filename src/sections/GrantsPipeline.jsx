import React, { useState, useEffect } from 'react';
import { useBudget } from '../theme/BudgetContext';
import { getFile } from '../lib/githubApi';
import { fmtDate } from '../lib/site';

/*
 * Awarded grants ship in the public bundle -- federal awards are public
 * record, and showing them signals an active lab.
 *
 * The pipeline does NOT. It names which programs the lab is targeting, at
 * what scale and on what timeline, so it lives in the private seal-budget
 * repo and is fetched at runtime only when an admin token is present.
 * Gating the render alone would not be enough: anything imported here is
 * compiled into the public bundle, which is exactly how the budget figures
 * leaked before.
 */
const PIPELINE_PATH = 'pipeline.json';

const STATUS = {
  targeting: { label: 'Targeting', cls: 'chip' },
  planning:  { label: 'Planning',  cls: 'chip' },
  submitted: { label: 'Submitted', cls: 'chip' },
  awarded:   { label: 'Awarded',   cls: 'chip-ember' },
  active:    { label: 'Active',    cls: 'chip-ember' },
  declined:  { label: 'Declined',  cls: 'chip' },
};

const GrantsPipeline = () => {
  const [sourceFilter, setSourceFilter] = useState('all');
  const { token } = useBudget();
  const [pipeline, setPipeline] = useState([]);
  const [pipelineSources, setPipelineSources] = useState([]);
  const [pipelineError, setPipelineError] = useState('');

  useEffect(() => {
    if (!token) { setPipeline([]); setPipelineSources([]); setPipelineError(''); return; }
    let cancelled = false;
    getFile(PIPELINE_PATH, token)
      .then(({ json }) => {
        if (cancelled) return;
        setPipeline(Array.isArray(json?.grants) ? json.grants : []);
        setPipelineSources(Array.isArray(json?.sources) ? json.sources : []);
        setPipelineError('');
      })
      .catch(err => { if (!cancelled) { setPipeline([]); setPipelineSources([]); setPipelineError(err.message); } });
    return () => { cancelled = true; };
  }, [token]);

  const showPipeline = pipeline.length > 0 || !!pipelineError;

  const filtered = sourceFilter === 'all'
    ? pipeline
    : pipeline.filter(g => g.source === sourceFilter);

  const grouped = pipelineSources
    .map(src => ({ ...src, items: filtered.filter(g => g.source === src.id) }))
    .filter(g => g.items.length > 0);

  const sourceChips = [{ id: 'all', label: 'All Sources' }, ...pipelineSources.map(s => ({ id: s.id, label: s.label }))];

  if (!showPipeline) return null;

  return (
    <section className="admin max-w-6xl">
        {/* Phase-3 roadmap callout — remove or update once the tracker agent is deployed */}
        <div className="glass rounded-2xl p-5 md:p-6 mb-12 max-w-3xl mx-auto text-sm">
          <p className="mono text-xs uppercase tracking-widest text-signal mb-2">Coming soon — automated tracker</p>
          <p className="text-mist leading-relaxed">
            This page is hand-maintained today. A scheduled agent (Cloudflare Worker + LLM) will soon watch NSF Guide,
            NIH Guide, DARPA BAAs, and ACA program RSS feeds, surface newly-opened calls, flag close-date changes,
            and propose PRs to this file — so the list stays fresh without a human refresh.
          </p>
        </div>

        <div className="flex items-baseline gap-4 mb-3">
          <h3 className="text-2xl md:text-3xl font-serif font-semibold text-paper">Pipeline</h3>
          <span className="mono text-xs text-mist">{pipeline.length}</span>
          <span className="chip-ember">Admin only</span>
          <div className="flex-1 h-[1px] bg-signal/10" />
        </div>
        <p className="text-mist text-xs mb-6 max-w-2xl">
          Loaded from the private <span className="mono">seal-budget</span> repo. Visitors never receive it.
        </p>
        {pipelineError && (
          <p className="text-ember mono text-xs mb-6">Could not load pipeline: {pipelineError}</p>
        )}

        <div className="flex flex-wrap justify-center gap-2 mb-14">
          {sourceChips.map(c => (
            <button
              key={c.id}
              onClick={() => setSourceFilter(c.id)}
              className={`px-4 py-2 rounded-full text-xs mono transition-all
                ${sourceFilter === c.id
                  ? 'bg-signal text-ink font-medium'
                  : 'border border-signal/30 text-signal-soft hover:bg-signal/10'}`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="space-y-14">
          {grouped.map(group => (
            <div key={group.id}>
              <div className="flex items-baseline gap-4 mb-6">
                <h3 className="text-2xl md:text-3xl font-serif font-semibold text-paper">{group.label}</h3>
                <span className="mono text-xs text-mist">{group.items.length}</span>
                <div className="flex-1 h-[1px] bg-signal/10" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {group.items.map((g) => (
                  <GrantCard key={g.id} g={g} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {grouped.length === 0 && !pipelineError && (
          <p className="text-mist text-center mono text-sm">No grants match this filter.</p>
        )}
    </section>
  );
};

const GrantCard = ({ g }) => {
  const st = STATUS[g.status] || STATUS.targeting;
  return (
    <article
      className="glass rounded-2xl p-6 hover:border-signal/40 transition-colors group"
    >
      <div className="flex items-center gap-2 flex-wrap mb-3">
        <span className={st.cls}>{st.label}</span>
        <span className="mono text-xs text-mist">· {g.role}</span>
        {g.amount && g.amount !== 'TBA' && <span className="mono text-xs text-mist">· {g.amount}</span>}
      </div>

      <p className="mono text-signal text-sm mb-2">{g.program}</p>

      <h4 className="text-lg font-serif font-semibold text-paper mb-4 group-hover:text-signal transition-colors">
        {g.url ? <a href={g.url}>{g.title}</a> : g.title}
      </h4>

      <div className="grid grid-cols-2 gap-3 text-xs mb-4">
        <div>
          <p className="mono uppercase tracking-widest text-signal/70 mb-1">Opens</p>
          <p className="text-paper/85">{fmtDate(g.opens)}</p>
        </div>
        <div>
          <p className="mono uppercase tracking-widest text-signal/70 mb-1">Closes</p>
          <p className="text-paper/85">{fmtDate(g.closes)}</p>
        </div>
      </div>

      {g.notes && (
        <p className="text-mist text-xs leading-relaxed pt-3 border-t border-signal/10">{g.notes}</p>
      )}
    </article>
  );
};

export default GrantsPipeline;
