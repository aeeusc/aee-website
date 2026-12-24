// One large photo with a row of small photo buttons under it. The buttons
// grow slightly on hover and the current one is outlined (Kev, 2026-12-23,
// after Porsche's annual report). Click the large photo to open it full size.
import { useState } from 'react';
import { TimerBar, PauseButton, useSlideTimer } from './SlideTimer';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export default function PhotoStage({ photos, onOpen }) {
  const [at, setAt] = useState(1 % photos.length); // photo 1 already leads the page
  const { ref, hold, paused, setPaused, running } = useSlideTimer();
  const now = photos[at];
  return (
    <div className="stage" ref={ref} {...hold}>
      <button type="button" className="stage-main" onClick={() => onOpen(at)} aria-label={`Open full size: ${now.alt}`}>
        {photos.map((p, i) => (
          <img key={p.src} src={asset(p.src)} alt={i === at ? p.alt : ''} aria-hidden={i !== at} loading="lazy"
            className={`${i === at ? 'on' : ''}${p.fit === 'contain' ? ' fit' : ''}`} />
        ))}
      </button>
      <div className="stage-bar"><p className="stage-cap">{now.alt}</p><PauseButton paused={paused} onToggle={() => setPaused((v) => !v)} /></div>
      <div className="stage-row">
        {photos.map((p, i) => (
          <button key={p.src} type="button" className="stage-btn" aria-pressed={i === at} aria-label={`Show photo ${i + 1}: ${p.alt}`} onClick={() => setAt(i)}>
            <img src={asset(p.src)} alt="" loading="lazy" />
            {i === at && <TimerBar ms={6000} running={running} hidden={paused} onDone={() => setAt((at + 1) % photos.length)} />}
          </button>
        ))}
      </div>
    </div>
  );
}
