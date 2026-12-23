// One large photo with a row of small photo buttons under it. The buttons
// grow slightly on hover and the current one is outlined (Kev, 2026-12-23,
// after Porsche's annual report). Click the large photo to open it full size.
import { useState } from 'react';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export default function PhotoStage({ photos, onOpen }) {
  const [at, setAt] = useState(0);
  const now = photos[at];
  return (
    <div className="stage">
      <button type="button" className="stage-main" onClick={() => onOpen(at)} aria-label={`Open full size: ${now.alt}`}>
        {photos.map((p, i) => (
          <img key={p.src} src={asset(p.src)} alt={i === at ? p.alt : ''} aria-hidden={i !== at} loading="lazy"
            className={`${i === at ? 'on' : ''}${p.fit === 'contain' ? ' fit' : ''}`} />
        ))}
      </button>
      <p className="stage-cap" aria-live="polite">{now.alt}</p>
      <div className="stage-row">
        {photos.map((p, i) => (
          <button key={p.src} type="button" className="stage-btn" aria-pressed={i === at} aria-label={`Show photo ${i + 1}: ${p.alt}`} onClick={() => setAt(i)}>
            <img src={asset(p.src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
