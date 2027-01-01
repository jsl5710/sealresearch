import React, { useEffect, useRef, useState } from 'react';

/* The color settings in the menu bar. The choices themselves live in public/look.js. */
const MODES = [['auto', 'Automatic'], ['day', 'Day'], ['night', 'Night']];
const PALETTES = [
  ['seal', 'SEAL', ['#45659e', '#f4b48c', '#0b1929', '#22d3ee']],
  ['flatirons', 'Flatirons', ['#8a3a1f', '#f0c48c', '#24483c', '#f0a061']],
  ['columbine', 'Columbine', ['#553a9c', '#dcd0f2', '#171129', '#f3dc8a']],
  ['contrast', 'High contrast', ['#ffffff', '#000000', '#000000', '#ffe600']],
];
const NONE = { state: () => ({ mode: 'day', palette: 'seal', look: 'day' }), set: () => {}, listen: () => () => {} };
const look = () => (typeof window !== 'undefined' && window.sealLook) || NONE;

const Icon = ({ night }) => (
  <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {night
      ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
      : <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5" /></>}
  </svg>
);

const Colors = () => {
  const [s, setS] = useState(() => look().state());
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => look().listen(setS), []);
  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus(); } };
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
    };
  }, [open]);

  return (
    <div className="colors" ref={box}>
      <button type="button" className="colors-button" aria-label="Color settings" aria-expanded={open} aria-controls="color-settings" onClick={() => setOpen((o) => !o)}>
        <Icon night={s.look === 'night'} />
      </button>
      <div className="colors-panel" id="color-settings" hidden={!open}>
        <fieldset>
          <legend>Day or night</legend>
          <div className="modes">
            {MODES.map(([id, name]) => (
              <label key={id}><input type="radio" name="look-mode" value={id} checked={s.mode === id} onChange={() => look().set({ mode: id })} /><span>{name}</span></label>
            ))}
          </div>
          <p>Automatic is day from 7 AM to 7 PM on your own clock.</p>
        </fieldset>
        <fieldset>
          <legend>Palette</legend>
          {PALETTES.map(([id, name, dots]) => (
            <label key={id} className="palette">
              <input type="radio" name="look-palette" value={id} checked={s.palette === id} onChange={() => look().set({ palette: id })} />
              <span>{name}</span>
              <i aria-hidden="true">{((id === 'seal' && s.dots) || dots).map((c, i) => <b key={i} style={{ background: c }} />)}</i>
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
};

export default Colors;
