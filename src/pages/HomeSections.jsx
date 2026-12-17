// src/pages/HomeSections.jsx
//
// Homepage sections added 2026-12-17: Policy Consortium, Press and
// Instagram. Kept out of Home.jsx, which is already long. Each one hides
// itself when it has nothing to show.
import { useEffect, useState } from 'react';
import { TEAMS } from '../data/teams';
import { PRESS, pressNewestFirst, pressTeams } from '../data/press';
import { POLICY_DIRECTOR, POLICY_INTRO, POLICY_TEAMS } from '../data/policy';
import { getInstagramPosts } from '../lib/api';
import PressCard from '../components/PressCard';
import './HomeSections.css';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

// ─── Policy Consortium ──────────────────────────────────────────────────────

export function PolicyConsortium({ teams = POLICY_TEAMS, intro = POLICY_INTRO }) {
  if (!teams || teams.length === 0) return null;
  return (
    <section className="hs-section policy" id="policy">
      <div className="hs-inner">
        <div className="label">POLICY CONSORTIUM</div>
        {intro && <p className="hs-intro">{intro}</p>}
        <div className="policy-grid">
          {teams.map((t) => (
            <article className="policy-card" key={t.key}>
              {t.img && <img className="policy-img" src={asset(t.img)} alt="" loading="lazy" />}
              <div className="policy-body">
                <h3 className="policy-name">{t.name}</h3>
                {t.focus && <p className="policy-focus">{t.focus}</p>}
                {t.lead && (
                  <div className="policy-lead">
                    {t.lead.email
                      ? <a href={`mailto:${t.lead.email}`}>{t.lead.name}</a>
                      : t.lead.name}
                  </div>
                )}
                {t.links && t.links.length > 0 && (
                  <ul className="policy-links">
                    {t.links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
        <p className="hs-foot">
          {POLICY_DIRECTOR.title}: <a href={`mailto:${POLICY_DIRECTOR.email}`}>{POLICY_DIRECTOR.name}</a>
        </p>
      </div>
    </section>
  );
}

// ─── Press ──────────────────────────────────────────────────────────────────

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
    <section className="hs-section press" id="press">
      <div className="hs-inner">
        <div className="label">PRESS</div>
        <div className="press-layout">
          <PressCard item={lead} fallbackImg={fallbackFor(lead)} large />
          <div className="press-side">
            {shown.map((p) => (
              <PressCard key={p.href} item={p} fallbackImg={null} />
            ))}
          </div>
        </div>
        {rest.length > PRESS_SHOWN - 1 && (
          <button type="button" className="ghost hs-more" onClick={() => setAll((v) => !v)}>
            {all ? 'Show less' : `All press (${sorted.length})`}
          </button>
        )}
      </div>
    </section>
  );
}

// ─── Instagram ──────────────────────────────────────────────────────────────

// The latest posts from @aeeusc: picture, caption, date. No likes, no
// comments, no Instagram chrome. The backend fetches them with the club's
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
    return () => { cancelled = true; };
  }, []);

  if (!posts || posts.length === 0) return null;

  return (
    <section className="hs-section insta" id="instagram">
      <div className="hs-inner">
        <div className="insta-head">
          <div className="label">INSTAGRAM</div>
          <a className="insta-follow" href="https://www.instagram.com/aeeusc" target="_blank" rel="noopener noreferrer">@aeeusc</a>
        </div>
        <div className="insta-grid">
          {posts.slice(0, 6).map((p) => (
            <a className="insta-post" key={p.id} href={p.permalink} target="_blank" rel="noopener noreferrer">
              <div className="insta-img">
                <img src={p.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
                {p.isVideo && <span className="insta-badge">Video</span>}
              </div>
              {p.caption && <p className="insta-caption">{p.caption}</p>}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
