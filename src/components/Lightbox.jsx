// Full-size photo viewer for the team galleries (2026-12-22).
// Arrows or swipe to move, Esc or the backdrop to close. Focus moves to
// the close button and the page behind stops scrolling while it is open.
import { useEffect, useRef } from 'react';
import './Lightbox.css';

export default function Lightbox({ photos, index, onIndex, onClose }) {
  const closeRef = useRef(null);
  const touch = useRef(null);
  const n = photos.length;
  const go = (d) => onIndex((index + d + n) % n);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const prevFocus = document.activeElement;
    closeRef.current?.focus();
    return () => { document.body.style.overflow = prevOverflow; prevFocus?.focus?.(); };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && n > 1) go(1);
      else if (e.key === 'ArrowLeft' && n > 1) go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const ph = photos[index];
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={onClose}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current == null || n < 2) return;
        const dx = e.changedTouches[0].clientX - touch.current; touch.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}>
      <button ref={closeRef} type="button" className="lb-close" onClick={onClose} aria-label="Close">✕</button>
      {n > 1 && <button type="button" className="lb-arrow is-prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous photo">‹</button>}
      <figure className="lb-figure" onClick={(e) => e.stopPropagation()}>
        <img src={ph.src} alt={ph.alt || ''} className={ph.fit === 'contain' ? 'is-graphic' : ''} />
        {(ph.caption || ph.alt) && <figcaption>{ph.caption || ph.alt}{n > 1 && <span className="lb-count">{index + 1} / {n}</span>}</figcaption>}
      </figure>
      {n > 1 && <button type="button" className="lb-arrow is-next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next photo">›</button>}
    </div>
  );
}
