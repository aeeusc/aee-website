// src/components/InstagramPost.jsx
//
// One Instagram post on our own site (2026-12-17): the post itself and
// nothing else. No likes, comments, follower counts or Instagram buttons.
//
//  - A carousel post shows its slides one at a time, with arrows, dots and
//    swipe on phones.
//  - A video plays muted on its own while it is on screen (browsers only
//    allow autoplay without sound) and pauses when scrolled away. The
//    speaker button turns the sound on and off. Turning sound on in one
//    video mutes any other that is playing.
//  - The caption sits under it, two lines, with a link to the post.
import { useEffect, useRef, useState } from 'react';
import './InstagramPost.css';

// Only one video on the page has sound at a time.
let soundOwner = null;

function Video({ item, active }) {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

  // Play while on screen and on the visible slide; pause otherwise.
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (!active) { v.pause(); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.5 });
    io.observe(v);
    return () => io.disconnect();
  }, [active]);

  useEffect(() => () => { if (soundOwner && soundOwner.ref === ref) soundOwner = null; }, []);

  function toggleSound(e) {
    e.preventDefault();
    e.stopPropagation();
    const v = ref.current;
    if (!v) return;
    const next = !muted;
    if (!next) {
      if (soundOwner && soundOwner.ref !== ref) soundOwner.mute();
      soundOwner = { ref, mute: () => { if (ref.current) ref.current.muted = true; setMuted(true); } };
      v.play().catch(() => {});
    }
    v.muted = next;
    setMuted(next);
  }

  if (failed) {
    return item.poster ? <img src={item.poster} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null;
  }

  return (
    <>
      <video
        ref={ref}
        src={item.src}
        poster={item.poster || undefined}
        muted
        loop
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        className="igp-sound"
        onClick={toggleSound}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        aria-pressed={!muted}
      >
        {muted ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 9l5 6M21 9l-5 6" fill="none" strokeWidth="2" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" strokeWidth="2" strokeLinecap="round" /></svg>
        )}
      </button>
    </>
  );
}

export default function InstagramPost({ post }) {
  const media = post.media && post.media.length
    ? post.media
    : [{ type: post.isVideo ? 'video' : 'image', src: post.image }];
  const [index, setIndex] = useState(0);
  const touch = useRef(null);
  const many = media.length > 1;

  const go = (d) => setIndex((i) => Math.max(0, Math.min(media.length - 1, i + d)));

  function onTouchStart(e) { touch.current = e.touches[0].clientX; }
  function onTouchEnd(e) {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  }

  const date = post.timestamp
    ? new Date(post.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  // The whole post opens it on Instagram (2026-12-22), not only the small
  // link. Arrows, dots and the sound button keep their own job.
  const openPost = (e) => {
    if (!post.permalink || e.target.closest('button')) return;
    window.open(post.permalink, '_blank', 'noopener,noreferrer');
  };

  return (
    <article className="igp is-clickable" onClick={openPost}>
      <div
        className="igp-media"
        onTouchStart={many ? onTouchStart : undefined}
        onTouchEnd={many ? onTouchEnd : undefined}
      >
        <div className="igp-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {media.map((m, i) => (
            <div className="igp-slide" key={`${m.src}-${i}`} aria-hidden={i !== index}>
              {m.type === 'video'
                ? <Video item={m} active={i === index} />
                : <img src={m.src} alt="" loading="lazy" referrerPolicy="no-referrer" />}
            </div>
          ))}
        </div>

        {many && (
          <>
            {index > 0 && (
              <button type="button" className="igp-arrow is-prev" onClick={() => go(-1)} aria-label="Previous slide">‹</button>
            )}
            {index < media.length - 1 && (
              <button type="button" className="igp-arrow is-next" onClick={() => go(1)} aria-label="Next slide">›</button>
            )}
            <div className="igp-dots" aria-hidden="true">
              {media.map((m, i) => <span key={i} className={i === index ? 'is-on' : ''} />)}
            </div>
            <div className="igp-count">{index + 1}/{media.length}</div>
          </>
        )}
      </div>

      <div className="igp-text">
        {post.caption && <p className="igp-caption">{post.caption}</p>}
        <a className="igp-link" href={post.permalink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
          {date ? `${date} · ` : ''}View on Instagram
        </a>
      </div>
    </article>
  );
}
