// src/pages/Team.jsx
//
// One page per design team, at /teams/<slug>.
//
// WHY THESE EXIST
//
// The homepage accordion gives each team a card that opens to three or
// four sentences, which is the right amount for someone scanning the
// homepage and the wrong amount for someone who has decided they are
// interested. There was nowhere for that person to go: the description
// was the end of the road, and everything the teams have actually WON
// lived in a different place entirely, as one line in a list on the
// About page.
//
// These pages put the two together. Each one is the team's own
// description, verbatim, then what they are building this season, then
// what that team came away with and where, what is next on the calendar,
// and who else has written about them. Nothing here is written about a
// team that the team did not say about itself — the prose comes from
// src/data/teams.js, which is the single source both this page and the
// homepage read.
//
// One component, seven routes. The teams differ in what they have rather
// than in shape: CHARGED has survey figures and a two-paragraph story,
// STEP and T-ReX have no photograph and no results yet, only MECC, HCC
// and ShadeLA have press. Each of those is a conditional block here
// rather than a separate file, so a team gaining a photo, a result or a
// write-up is a data edit and not a new component.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Nav, Footer, MedalIcon, TeamCards } from './Home';
import { TEAMS, teamBySlug } from '../data/teams';
import { pressForTeam } from '../data/press';
import PressCard from '../components/PressCard';
import Placeholder, { SHOW_PLACEHOLDERS } from '../components/Placeholder';
import Lightbox from '../components/Lightbox';
import './Home.css';
import './Team.css';

// Same helper as Home.jsx and About.jsx — see the comment in Home.jsx for
// why an image path cannot just be a plain string here.
const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

// The result banner. Links to the organiser's announcement when we have it.
function Honor({ honor }) {
  const Tag = honor.href ? 'a' : 'div';
  const link = honor.href ? { href: honor.href, target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <Tag className="team-honor" {...link}>
      {honor.icon === 'medal' ? <MedalIcon /> : <img src={asset('/logos/doe-seal.png')} alt="" aria-hidden="true" />}
      <span>
        <strong>{honor.label}</strong>
        {honor.detail && <span>{honor.detail}</span>}
        {honor.href && <span className="team-honor-link">Read the DOE announcement</span>}
      </span>
    </Tag>
  );
}

export default function Team() {
  const { slug } = useParams();
  const team = teamBySlug(slug);
  // Which gallery photo is open full size, or null (2026-12-22).
  const [viewer, setViewer] = useState(null);
  useEffect(() => { setViewer(null); }, [slug]);

  // A real browser tab title per team. Crawlers reading this site's
  // static index.html never see it (see the SEO comment there), but a
  // member with six tabs open does, and "CHARGED" beats six identical
  // "AEE at USC" tabs.
  useEffect(() => {
    if (!team) return undefined;
    const previous = document.title;
    document.title = `${team.title} | AEE at USC`;
    return () => { document.title = previous; };
  }, [team]);

  // Scroll reset lives in App.jsx's ScrollToTop, which covers every route
  // rather than just these — see the long comment there for why the
  // obvious window.scrollTo(0, 0) animates on this site.

  if (!team) {
    return (
      <div className="home-page">
        <Nav />
        <section className="team-missing">
          <div className="about-inner">
            <div className="label">DESIGN TEAMS</div>
            <h1 className="about-h2">We do not have a team by that name.</h1>
            <p className="about-lead">
              The link may be out of date. Here is everything we run.
            </p>
            <ul className="team-missing-list">
              {TEAMS.map((t) => (
                <li key={t.key}><Link to={`/teams/${t.slug}`}>{t.title}</Link></li>
              ))}
            </ul>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  const press = pressForTeam(team.key);

  return (
    <div className="home-page">
      <Nav />

      {/* Hero. With artwork it is the photograph, dimmed enough that
          white type stays readable over any part of it. Without artwork
          it is the same block with no image, which is why ShadeLA can
          exist here before anyone has sent a photo — a missing file
          should not mean a broken page. */}
      <header className={`team-hero${team.img ? '' : ' no-art'}`}>
        {team.img && (
          <>
            <img className="team-hero-art" src={asset(team.img)} alt="" aria-hidden="true" />
            <div className="team-hero-scrim" />
          </>
        )}
        <div className="team-hero-inner">
          <Link className="team-back" to="/about">Back to About</Link>
          <div className="team-meta">{team.meta}</div>
          <h1 className="team-title">{team.title}</h1>
          {team.tagline && team.tagline !== team.title && (
            <div className="team-where">{team.tagline}</div>
          )}
          {team.honor && (
            <Honor honor={team.honor} />
          )}

          {/* The mark of whoever ran the competition, when it was not us.
              Deliberately labelled and linked rather than dropped in as
              decoration: it is somebody else's trademark, and the honest
              way to show it is as a credit that says whose it is and
              points at them. It is NOT used as the hero background, both
              because a wordmark cover-cropped behind white type would be
              illegible and because that placement would read as AEE's
              own branding. */}
          {team.org && (
            <a
              className="team-org"
              href={team.org.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="team-org-label">{team.org.label}</span>
              <span className="team-org-plate" style={{ background: team.org.bg }}>
                <img src={asset(team.org.logo)} alt={team.org.name} />
              </span>
            </a>
          )}
          {/* DOE runs (and sponsors) every national competition AEE enters;
              logo use approved 2026-12-17. A team with its own `org` shows
              that instead. */}
          {team.host && (
            <a className="team-org team-org-doe" href={team.host.href} target="_blank" rel="noopener noreferrer">
              <span className="team-org-label">Competition by</span>
              <span className="team-org-name">{team.host.name}</span>
            </a>
          )}
          {!team.org && !team.host && team.national && (
            <a className="team-org team-org-doe" href="https://www.energy.gov/" target="_blank" rel="noopener noreferrer">
              <span className="team-org-label">Competition by</span>
              <span className="team-org-plate" style={{ background: '#fff' }}>
                <img src={asset('/logos/doe-wordmark.png')} alt="U.S. Department of Energy" />
              </span>
              {team.nlr && <span className="team-org-with">with the National Laboratory of the Rockies</span>}
            </a>
          )}
        </div>
      </header>

      {/* Overview (reworked 2026-12-17, "less text, more photos"): one
          short paragraph beside a facts panel. The short version is the
          team's own `blurb` where there is one; the longer `desc`,
          `detail` and `working` stay in teams.js but are not shown. */}
      <section className="team-section team-overview">
        <div className="team-wide">
          <div className="team-overview-text">
            <div className="label">THE TEAM</div>
            <p className="team-desc">{team.blurb || team.desc}</p>
          </div>

          <dl className="team-facts-panel">
            <div>
              <dt>Level</dt>
              <dd>{team.levelLabel || (team.national ? 'National competition' : 'Campus and local')}</dd>
            </div>
            {team.competition && (
              <div>
                <dt>Status</dt>
                <dd>{team.competition}</dd>
              </div>
            )}
            {team.next && (
              <div>
                <dt>Next</dt>
                <dd>
                  {team.next.name}
                  <span className="team-fact-sub">
                    {[team.next.where, team.next.when].filter(Boolean).join(' · ')}
                  </span>
                </dd>
              </div>
            )}
            {team.awards && team.awards.length > 0 && (
              <div>
                <dt>Results</dt>
                <dd>
                  <ul className="team-awards-compact">
                    {team.awards.map((a) => (
                      <li key={a.name}>
                        {a.name}
                        {a.note && <span className="team-fact-sub">{a.note}</span>}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      {/* Numbers, for a team that has some (CHARGED). */}
      {team.facts && (
        <section className="team-section team-facts-section">
          <div className="team-wide">
            <div className="team-facts">
              {team.facts.map((f) => (
                <div className="team-fact" key={f.label}>
                  <div className="team-fact-value">{f.value}</div>
                  <div className="team-fact-label">{f.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Photos. Any number; the first is shown large. Hidden until a
          team has at least one, so there are never empty frames. */}
      {SHOW_PLACEHOLDERS && !(team.photos && team.photos.length) && (
        <section className="team-section team-gallery-section">
          <div className="team-wide">
            <div className="label">PHOTOS</div>
            <div className="team-gallery count-5">
              {['Team photo (shown large)', 'Build or testing photo', 'Competition photo', 'Team at work', 'Event photo'].map((l) => (
                <div className="team-photo" key={l}><Placeholder label={l} ratio="auto" style={{ height: '100%' }} /></div>
              ))}
            </div>
          </div>
        </section>
      )}

      {team.photos && team.photos.length > 0 && (
        <section className="team-section team-gallery-section">
          <div className="team-wide">
            <div className="label">PHOTOS</div>
            <div className={`team-gallery count-${Math.min(team.photos.length, 5)}`}>
              {team.photos.map((ph, i) => (
                <figure className={`team-photo${ph.fit === 'contain' ? ' is-graphic' : ''}`} key={ph.src}>
                  <button type="button" className="team-photo-open" onClick={() => setViewer(i)} aria-label={`Open photo: ${ph.alt || 'team photo'}`}>
                    <img src={asset(ph.src)} alt={ph.alt || ''} loading="lazy" />
                  </button>
                  {ph.caption && <figcaption>{ph.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {viewer !== null && team.photos && (
        <Lightbox photos={team.photos.map((p) => ({ ...p, src: asset(p.src) }))} index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} />
      )}

      {/* Videos and articles about this team, newest first, from
          src/data/press.js (the same list the homepage Press section
          reads). */}
      {SHOW_PLACEHOLDERS && press.length === 0 && (
        <section className="team-section team-press-section">
          <div className="team-wide">
            <div className="label">IN THE NEWS</div>
            <div className="team-press-grid">
              <Placeholder label="Article or video about this team (added in src/data/press.js)" />
            </div>
          </div>
        </section>
      )}

      {press.length > 0 && (
        <section className="team-section team-press-section">
          <div className="team-wide">
            <div className="label">IN THE NEWS</div>
            <div className="team-press-grid">
              {press.map((p) => (
                <PressCard key={p.href || p.title} item={p} />
              ))}
              {/* Preview builds only: where this team's video will go. */}
              {!press.some((p) => p.youtube) && <Placeholder label={`${team.short} video`} />}
            </div>
          </div>
        </section>
      )}

      {/* Somewhere to go next, in both directions: join this one, or
          look at the others. A subpage with no way back into the site is
          a dead end, and these pages are exactly the kind of link that
          gets shared on its own. */}
      <section className="team-section team-next">
        <div className="team-wide">
          <div className="team-cta">
            <div>
              <h2 className="about-h2">Join {team.short}</h2>
              <p className="about-lead">Open to all majors. No experience needed.</p>
            </div>
            <Link className="ghost" to="/interest">Join this team</Link>
          </div>

          <div className="label team-others-label">THE OTHER TEAMS</div>
        </div>
        <TeamCards key={team.key} exclude={team.key} compact />
      </section>

      <Footer />
    </div>
  );
}
