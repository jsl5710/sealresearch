import React, { useEffect, useRef, useState } from 'react';
import '../story.css';
import lab from '../data/lab.json';
import story from '../data/story.json';
import publications from '../data/publications.json';
import { Out } from '../components/Bits';
import { calm, dialects, Landing, Opening, Stretch } from '../components/StoryDrawings';

const paper = (id) => publications.find((p) => p.id === id);
/* Links use the addresses on the Publications page, so there is one place to change them. */
const Papers = ({ list }) => (
  <p className="papers">
    {list.map(([id, name]) => <Out key={id} href={paper(id).url}>{name}, {paper(id).venue}</Out>)}
  </p>
);

const Section = ({ n, title, side = 'right', kind, children, note, read, ...rest }) => (
  <section className={`step ${side}`}>
    <div className="words" data-track>
      <h2><span>{String(n).padStart(2, '0')}</span> {title}</h2>
      {children}
      {note && <p className="note">{note}</p>}
      {read && <p className="sr-only">{read}</p>}
    </div>
    <Stretch kind={kind} side={side} {...rest} />
  </section>
);

const Say = ({ children }) => (
  <section className="step say">
    <p className="words" data-track>{children}</p>
    <Stretch kind="line" />
  </section>
);

/* Tells every drawing how far down it the reader is. */
const useLine = (root) => {
  useEffect(() => {
    if (calm()) return undefined;
    let frame = 0;
    const read = () => {
      frame = 0;
      const pen = window.innerHeight * 0.74;
      const end = document.documentElement.scrollHeight - window.innerHeight - window.scrollY < 4;
      // Measure everything first, then write, so the browser lays the page out once.
      const places = [...(root.current?.querySelectorAll('[data-track]') || [])].map((el) => {
        const box = el.getBoundingClientRect();
        return [el, end && box.top < window.innerHeight ? 1 : Math.min(1, Math.max(0, (pen - box.top) / Math.max(1, box.height)))];
      });
      places.forEach(([el, p]) => {
        el.style.setProperty('--p', p.toFixed(4));
        const tip = el.querySelector('.tip');
        const line = tip && el.querySelector('.thread');
        if (!line?.getPointAtLength) return;
        tip.style.opacity = p > 0 && p < 1 ? 1 : 0;
        if (p > 0 && p < 1) {
          const at = line.getPointAtLength(line.getTotalLength() * p);
          tip.setAttribute('cx', at.x);
          tip.setAttribute('cy', at.y);
        }
      });
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(ask);
    ro?.observe(root.current);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      ro?.disconnect();
    };
  }, [root]);
};

const Story = () => {
  const root = useRef(null);
  const pin = useRef(null);
  const start = useRef(null);
  const [voice, setVoice] = useState(null);
  const [language, setLanguage] = useState(null);
  const [dialect, setDialect] = useState(null);
  useLine(root);
  const count = story.regions.reduce((a, r) => a + r.languages.length, 0);
  const high = story.regions.reduce((a, r) => a + r.languages.filter((l) => l.high).length, 0);
  const d = dialect == null ? null : dialects[dialect];

  return (
    <div className="story" ref={root}>
      <header className="opening-pin" ref={pin}>
        <div className="opening-view">
          <h1><span>Every line here is a language.</span> <span className="rest">Our research asks whether AI stays safe in each one.</span></h1>
          <Opening pin={pin} over={voice} onOver={(i, l) => { setVoice(i); setLanguage(l || null); }} />
          <div className="opening-foot">
            <button type="button" onClick={() => start.current.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })}>Follow the line</button>
            <p>{language
              ? <><b>{language.name}</b>{language.name.startsWith('Language') ? '' : language.high ? ', high-resource' : ', low-resource'}</>
              : `The languages of our BLUFF benchmark. ${high} are high-resource, in blue. ${count - high} are low-resource.`}</p>
          </div>
        </div>
      </header>

      <div className="line-page">
        <div ref={start}><Stretch kind="join" /></div>

        <Section n={1} title="Where it began" kind="claims" note="Each dot is one claim.">
          <p>In 2022 we collected 273 health claims from Caribbean news and fact-checking sites, in three languages. Five detectors trained on claims from the United States all scored lower on them.</p>
          <Papers list={[['caribbean-constraint22', 'Detecting False Claims']]} />
        </Section>

        <Section n={2} title="More languages" kind="growth">
          <p>The 2023 benchmark MULTITuDE covered 11 languages. BLUFF, in 2026, covers 58 low-resource languages. On those, current detectors score up to 25.3% lower than on high-resource ones.</p>
          <Papers list={[['multitude-emnlp23', 'MULTITuDE'], ['bluff-kdd26', 'BLUFF']]} />
        </Section>

        <Say>Detectors trained only on English scored 25.7% lower in ten other languages.</Say>

        <Section n={3} title="One claim, fifty dialects" kind="fifty" read={`Scores for Mistral-7B: Standard American English ${story.standard}. ${dialects.map((x) => `${x.name} ${x.f1}`).join(', ')}.`} over={dialect} onOver={setDialect}>
          <p>English varies too. DIA-HARM rewrites the same claims into 50 dialects by rule. Detectors trained for this task lose 1.4% to 3.6% on human-written claims. Some models used without training lose far more.</p>
          <Papers list={[['dia-harm-acl26', 'DIA-HARM']]} />
        </Section>
        <section className="step left legend">
          <p className="words reading" role="status">
            {d ? <><b>{d.name}: {d.f1.toFixed(1)}</b> {d.region}</> : 'Mistral-7B with no training examples. The level line is its score (F1) on Standard American English, 89.3. Each line ends at its score for one dialect.'}
          </p>
          <Stretch kind="short" />
        </section>

        <Section n={4} title="Under pressure" kind="wall" read={`Share that passed: ${story.disguises.map((m) => `${m.name} ${Math.round(m.rate * 100)}%`).join(', ')}.`} note="25 lines for each disguise. The blue ones are the share that passed the detectors, averaged over 11 languages.">
          <p>Some writers want to avoid detection. We tested ten ways to disguise machine-written text. All ten worked at least some of the time, and replacing letters with look-alikes worked best. Detectors trained on disguised text were harder to fool.</p>
          <Papers list={[['authorship-obfuscation-emnlp24', 'Authorship Obfuscation']]} />
        </Section>

        <Section n={5} title="Guardrails from the start" side="left" kind="rails" note="The drawing shows the idea. It is not a measurement.">
          <p>Harmful output rises from 1% in English to 35% in languages such as Hausa and Igbo. Our position paper argues that repairs made after training come too late. Protection has to begin in pre-training, and the communities affected should help define what counts as harm.</p>
          <Papers list={[['dual-curse-icml26', 'Breaking the Dual Curse']]} />
        </Section>

        <Section n={6} title="People decide" kind="people" note="Dashed lines are questions we have not answered yet.">
          <p>Our current project asks what an AI system’s explanation does to the person reading it. It may improve a decision, or it may only add confidence. We are comparing explanations from three providers in a study with human participants.</p>
          <p className="papers"><a href="#projects">When AI Explains Itself, active project</a></p>
        </Section>

        <section className="step say last">
          <div className="words" data-track>
            <p>{lab.tagline}</p>
            <p className="papers"><a href="#publications">Read the papers</a><a href="#join">Join the lab</a><a href="#contact">Get in touch</a></p>
          </div>
          <Stretch kind="line" />
        </section>
        <Landing />
      </div>
    </div>
  );
};

export default Story;
