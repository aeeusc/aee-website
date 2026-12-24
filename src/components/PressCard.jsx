// src/components/PressCard.jsx
//
// One press item (an article or a video) as a card. Used by the homepage
// Press section and the team pages (2026-12-17).
//
// Videos show YouTube's thumbnail and only load the player when clicked,
// from youtube-nocookie.com, so a page view alone sets no YouTube cookies.
import { useState } from 'react';
import { formatPressDate } from '../data/press';
import './PressCard.css';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export default function PressCard({ item, fallbackImg, large = false }) {
  const [playing, setPlaying] = useState(false);
  const img = item.img ? asset(item.img) : fallbackImg || null;
  const cls = `press-card${large ? ' is-large' : ''}${item.youtube ? ' is-video' : ''}`;

  // Test builds: an example video slot with nothing to link to.
  if (item.placeholderVideo) {
    return (
      <article className={cls + ' is-video'}>
        <div className="press-media press-media-ph">
          <span className="press-play-icon" aria-hidden="true" />
          <span className="press-ph-tag">Placeholder video</span>
        </div>
        <div className="press-text">
          <div className="press-meta">Video · {formatPressDate(item.date)}</div>
          <div className="press-title">{item.title}</div>
        </div>
      </article>
    );
  }

  if (item.youtube) {
    return (
      <article className={cls}>
        <div className="press-media">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtube)}?autoplay=1&rel=0`}
              title={item.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button type="button" className="press-play" onClick={() => setPlaying(true)} aria-label={`Play video: ${item.title}`}>
              <img src={item.img ? asset(item.img) : `https://i.ytimg.com/vi/${encodeURIComponent(item.youtube)}/hqdefault.jpg`} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
              <span className="press-play-icon" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="press-text">
          <div className="press-meta">Video · {formatPressDate(item.date)}</div>
          <a className="press-title" href={item.href} target="_blank" rel="noopener noreferrer">{item.title}</a>
        </div>
      </article>
    );
  }

  return (
    <a className={cls} href={item.href} target="_blank" rel="noopener noreferrer">
      {img && (
        <div className="press-media">
          <img src={img} alt="" loading="lazy" />
        </div>
      )}
      <div className="press-text">
        <div className="press-meta">{item.outlet} · {formatPressDate(item.date)}</div>
        <div className="press-title">{item.title}</div>
      </div>
    </a>
  );
}
