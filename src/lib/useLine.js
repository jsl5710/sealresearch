import { useEffect } from 'react';
import { calm } from '../components/StoryDrawings';

/* Tells every drawing how far down it the reader is. */
export const useLine = (root) => {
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
