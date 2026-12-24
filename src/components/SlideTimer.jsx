// The slideshow timer, shared by every slideshow on the site (Kev,
// 2026-12-23, after Apple's gallery): the current item carries a bar that
// fills, and the next item shows when it is full. The bar IS the timer, so
// what you see and when it changes cannot drift apart.
import { useEffect, useRef, useState } from 'react';

const prefersStill = () => typeof window !== 'undefined'
  && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Runs only while its section is on screen and nobody is pointing at it or
// tabbing through it. Put `ref` on the section, `hold` on the part people read.
export function useSlideTimer({ still = prefersStill } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(still);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const hold = {
    onPointerEnter: (e) => { if (e.pointerType === 'mouse') setHeld(true); },
    onPointerLeave: () => setHeld(false),
    onFocus: (e) => { if (e.target.matches(':focus-visible')) setHeld(true); },
    onBlur: () => setHeld(false),
  };
  return { ref, hold, paused, setPaused, running: inView && !held && !paused };
}

export function TimerBar({ ms, running, onDone, hidden = false }) {
  return (
    <span className={`timer-bar${hidden ? ' off' : ''}`} aria-hidden="true">
      <span
        className="timer-fill"
        style={{ animationDuration: `${ms}ms`, animationPlayState: running ? 'running' : 'paused' }}
        onAnimationEnd={onDone}
      />
    </span>
  );
}

export function PauseButton({ paused, onToggle, className = 'timer-pause' }) {
  return (
    <button type="button" className={className} onClick={onToggle} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <path d={paused ? 'M3 2l7 4-7 4z' : 'M3 2h2v8H3zM7 2h2v8H7z'} fill="currentColor" />
      </svg>
    </button>
  );
}
