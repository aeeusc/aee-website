// src/pages/HomeSections.jsx
//
// Homepage sections added 2026-12-17: Policy Consortium, Press and
// Instagram. Kept out of Home.jsx, which is already long. Each one hides
// itself when it has nothing to show.
import { useEffect, useState } from 'react';
import { TEAMS } from '../data/teams';
import { PRESS, pressNewestFirst, pressTeams, formatPressDate } from '../data/press';
import { POLICY_DIRECTOR, POLICY_INTRO, POLICY_NAME, POLICY_PHOTOS, POLICY_SITE, POLICY_TEAMS, SPEAKERS } from '../data/policy';
import { getInstagramPosts } from '../lib/api';
import SectionOpen from '../components/SectionOpen';
import PressCard from '../components/PressCard';
import InstagramPost from '../components/InstagramPost';
import Lightbox from '../components/Lightbox';
import Placeholder, { SHOW_PLACEHOLDERS } from '../components/Placeholder';
import './HomeSections.css';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

// ─── Welcome ────────────────────────────────────────────────────────────────

// Short intro above Latest (2026-12-22). Placeholder wording until Alex
// Bartolomei sends his paragraph.
export function Welcome() {
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="hs-inner">
        <h2 id="welcome-title">Welcome to AEE</h2>
        <p>
          We are the hub for renewable energy at USC. Students founded AEE in 2024, and today
          we run {TEAMS.length} design teams, a policy consortium, workshops and talks with people
          who work in energy. Whether you are a prospective member or an industry professional,
          we are glad you are here.
        </p>
      </div>
    </section>
  );
}

// ─── Policy Consortium ──────────────────────────────────────────────────────

export function PolicyConsortium({ teams = POLICY_TEAMS }) {
  const site = POLICY_SITE.replace(/^https?:\/\//, '');
  const showTeams = teams.length > 0;
  // Policy photos open full size (2026-12-22): the lead photo, then the row.
  const [viewer, setViewer] = useState(null);
  const gallery = [
    { src: asset('/photos/schneider-group.webp'), caption: 'Claudine Schneider with AEE members, October 2026' },
    ...POLICY_PHOTOS.map((ph) => ({ src: asset(ph.src), caption: ph.caption })),
  ];
  return (
    <section className="policy-band" id="policy" aria-labelledby="policy-title">
      <div className="policy-inner">
        <div className="policy-head">
          <h2 className="policy-title" id="policy-title">{POLICY_NAME}</h2>
          <p className="policy-intro">{POLICY_INTRO}</p>
          <a className="pill policy-cta" href={POLICY_SITE} target="_blank" rel="noopener noreferrer">
            Visit {site} <span aria-hidden="true">→</span>
          </a>
          <details className="policy-fold">
          <summary>Speakers we have hosted <span>{SPEAKERS.length}</span></summary>
          <ul className="policy-speakers">
            {SPEAKERS.map((sp) => (
              <li key={sp.name}>
                <a className="policy-sp-link" href={sp.href} target="_blank" rel="noopener noreferrer">
                {sp.img
                  ? <img className="policy-face" src={asset(sp.img)} alt="" loading="lazy" />
                  : <span className="policy-face policy-initials" aria-hidden="true">{sp.name.split(' ').map((w) => w[0]).join('')}</span>}
                <span>
                  <span className="policy-sp-name">{sp.name}</span>
                  <span className="policy-sp-role">{sp.role}</span>
                </span>
                </a>
              </li>
            ))}
          </ul>
          </details>
          <p className="policy-contact">
            Run by <a href={`mailto:${POLICY_DIRECTOR.email}`}>{POLICY_DIRECTOR.name}</a>, {POLICY_DIRECTOR.title}
          </p>
        </div>

        <div className="policy-side">
          <figure className="policy-photo">
            <button type="button" className="photo-open" onClick={() => setViewer(0)} aria-label="Open photo: Claudine Schneider with AEE members">
              <img src={asset('/photos/schneider-group.webp')} alt="Claudine Schneider with AEE members after her fireside chat" loading="lazy" />
            </button>
            <figcaption>Claudine Schneider with AEE members, October 2026</figcaption>
          </figure>
          {/* Speakers fold away and the track list moved to uscpolicy.com
              (2026-12-22), so the band makes one point at a time. */}
        </div>
      </div>

      {showTeams && (
        <div className="policy-inner policy-teams">
          {teams.map((t) => (
            <a className="policy-card" key={t.key} href={t.href || POLICY_SITE} target="_blank" rel="noopener noreferrer">
              {t.img
                ? <img className="policy-img" src={asset(t.img)} alt="" loading="lazy" />
                : t.ph && <Placeholder label={`${t.name} photo`} style={{ borderRadius: 0, border: 0 }} />}
              <span className="policy-body">
                <span className="policy-name">{t.name}</span>
                {t.focus && <span className="policy-focus">{t.focus}</span>}
              </span>
            </a>
          ))}
        </div>
      )}
      {!showTeams && POLICY_PHOTOS.length > 0 && (
        <div className="policy-inner policy-photos">
          {POLICY_PHOTOS.map((ph, i) => (
            <figure className="policy-photo-tile" key={ph.src}>
              <button type="button" className="photo-open" onClick={() => setViewer(i + 1)} aria-label={`Open photo: ${ph.caption}`}>
                <img src={asset(ph.src)} alt={ph.caption} loading="lazy" style={{ objectPosition: ph.pos }} />
              </button>
              <figcaption>{ph.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {viewer !== null && (
        <Lightbox photos={gallery} index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} />
      )}
    </section>
  );
}

// ─── Latest (strip under the hero) ─────────────────────────────────────────

// The three newest items from src/data/press.js, right under the hero, the
// way university homepages lead with their latest news: small, one row,
// with a link down to the full News section. Added 2026-12-17.
export function LatestStrip({ items = PRESS, count = 3 }) {
  const latest = pressNewestFirst(items).slice(0, count);
  if (latest.length === 0) return null;
  return (
    <section className="latest" aria-label="Latest news">
      <div className="hs-inner">
        <div className="latest-head">
          <h2 className="latest-h">Latest</h2>
          <a className="latest-all" href="#news">All news →</a>
        </div>
        <div className="latest-row">
          {latest.map((p) => {
            const img = p.youtube
              ? `https://i.ytimg.com/vi/${encodeURIComponent(p.youtube)}/mqdefault.jpg`
              : (p.img ? asset(p.img) : fallbackFor(p));
            const Tag = p.href ? 'a' : 'div';
            const linkProps = p.href ? { href: p.href, target: '_blank', rel: 'noopener noreferrer' } : {};
            return (
              <Tag className="latest-item" key={p.href || p.title} {...linkProps}>
                <span className="latest-thumb">
                  {img && <img src={img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />}
                </span>
                <span className="latest-text">
                  <span className="latest-meta">{p.youtube ? 'Video' : p.outlet} · {formatPressDate(p.date)}</span>
                  <span className="latest-title">{p.title}</span>
                </span>
              </Tag>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── News (was "Press") ──────────────────────────────────────────────────────────────────

// The team photo stands in for an article with no picture of its own.
function fallbackFor(item) {
  for (const key of pressTeams(item)) {
    const t = TEAMS.find((x) => x.key === key);
    const pic = t && (t.img || t.cardImg);
    if (pic) return asset(pic);
  }
  return null;
}

const PRESS_SHOWN = 4;

export function Press({ items = PRESS }) {
  const [all, setAll] = useState(false);
  const sorted = pressNewestFirst(items);
  if (sorted.length === 0) return null;
  const [lead, ...rest] = sorted;
  const shown = all ? rest : rest.slice(0, PRESS_SHOWN - 1);

  return (
    <section className="hs-section press" id="news">
      <div className="hs-inner">
        <SectionOpen title="News">Results, videos and stories about AEE teams.</SectionOpen>
        <div className="press-layout">
          <PressCard item={lead} fallbackImg={fallbackFor(lead)} large />
          <div className="press-side">
            {shown.map((p) => (
              <PressCard key={p.href || p.title} item={p} fallbackImg={null} />
            ))}
          </div>
        </div>
        {rest.length > PRESS_SHOWN - 1 && (
          <button type="button" className="ghost hs-more" onClick={() => setAll((v) => !v)}>
            {all ? 'Show less' : `All news (${sorted.length})`}
          </button>
        )}
      </div>
    </section>
  );
}

// Sample posts for test builds only (see InstagramFeed).
const A = (p) => `${import.meta.env.BASE_URL}${p}`;
const SAMPLE_POSTS = [
  { id: 's1', permalink: 'https://www.instagram.com/aeeusc/', timestamp: '2026-12-15T18:00:00Z', caption: 'Sample carousel post. Use the arrows (or swipe on a phone): slide 2 is a video.',
    media: [{ type: 'image', src: A('images/hydro.webp') }, { type: 'video', src: A('igtest/clip.mp4'), poster: A('images/marine.webp') }, { type: 'image', src: A('images/solar.jpg') }] },
  { id: 's2', permalink: 'https://www.instagram.com/aeeusc/', timestamp: '2026-12-12T18:00:00Z', caption: 'Sample video post. It plays muted; press the speaker for sound.',
    media: [{ type: 'video', src: A('igtest/clip.mp4'), poster: A('images/marine.webp') }] },
  { id: 's3', permalink: 'https://www.instagram.com/aeeusc/', timestamp: '2026-12-10T18:00:00Z', caption: 'Sample photo post. The caption shows two lines, then the date and a link.', media: [{ type: 'image', src: A('images/wind.webp') }] },
  { id: 's4', permalink: 'https://www.instagram.com/aeeusc/', timestamp: '2026-12-08T18:00:00Z', caption: 'Sample photo post.', media: [{ type: 'image', src: A('images/solar.jpg') }] },
  { id: 's5', permalink: 'https://www.instagram.com/aeeusc/', timestamp: '2026-12-05T18:00:00Z', caption: 'Sample photo post.', media: [{ type: 'image', src: A('images/marine.webp') }] },
  { id: 's6', permalink: 'https://www.instagram.com/aeeusc/', timestamp: '2026-12-02T18:00:00Z', caption: 'Sample photo post.', media: [{ type: 'image', src: A('images/hydro.webp') }] },
];

// ─── Instagram ──────────────────────────────────────────────────────────────

// The latest posts from @aeeusc: the post itself (slides, video with a
// sound button), caption and date. No likes, no comments, no Instagram
// chrome. See components/InstagramPost.jsx. The backend fetches them with the club's
// own token and caches them (routes/social.js), so visitors' browsers
// never talk to Instagram until they click through. Hidden if the backend
// has no token or Instagram is down.
export function InstagramFeed() {
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getInstagramPosts()
      .then((data) => { if (!cancelled) setPosts(Array.isArray(data?.posts) ? data.posts : []); })
      .catch(() => { if (!cancelled) setPosts([]); });
    // Test builds show sample posts when there are none yet, so the
    // layout, slides and sound button can be tried before Instagram is
    // connected. Never on the real site.
    return () => { cancelled = true; };
  }, []);

  const shown = posts && posts.length === 0 && SHOW_PLACEHOLDERS ? SAMPLE_POSTS : posts;
  if (!shown || shown.length === 0) return null;

  return (
    <section className="hs-section insta" id="instagram">
      <div className="hs-inner">
        <div className="insta-head">
          <h2 className="latest-h">Instagram</h2>
          <a className="insta-follow" href="https://www.instagram.com/aeeusc" target="_blank" rel="noopener noreferrer">@aeeusc</a>
        </div>
        {shown === SAMPLE_POSTS && (
          <p className="hs-intro">Sample posts, for the preview only: Instagram isn't connected yet.</p>
        )}
        <div className="insta-grid">
          {shown.slice(0, 6).map((p) => (
            <InstagramPost key={p.id} post={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
