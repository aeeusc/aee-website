// "Why join AEE": the points sit right beside a photo that proves the one
// you are reading (Kev, 2026-12-23, after Base Power's "Better power starts
// with Core"). Only the open box shows its text, and every box has a plus,
// so it is clear they are buttons. MarkLine is Base Power's hand-drawn underline; use it on one
// result per page, not more.
import { useState } from 'react';
import { TEAMS, NATIONAL_TEAM_COUNT } from '../data/teams';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export function MarkLine({ children }) {
  return (
    <span className="mark-line">
      {children}
      <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8 C 50 2, 120 2, 198 6" /></svg>
    </span>
  );
}

const POINTS = [
  {
    title: 'Build something real',
    text: `${TEAMS.length} design teams make turbines, energy storage, shade and solar tables. ${NATIONAL_TEAM_COUNT} of them compete nationally.`,
    img: '/teams/wind/1.jpg', pos: '50% 45%', alt: 'The wind team with their turbine and poster',
  },
  {
    title: 'Win on a national stage',
    text: <>Our marine energy team are the 2026 <MarkLine>national champions.</MarkLine></>,
    img: '/photos/mecc-champions-team.webp', pos: '50% 55%', alt: 'The marine energy team at nationals',
  },
  {
    title: 'Meet the people who run energy',
    text: 'A former U.S. Secretary of Energy and a former head of the International Energy Agency both spoke here this fall.',
    img: '/photos/schneider-group.webp', pos: '50% 40%', alt: 'Claudine Schneider with AEE members, October 2026',
  },
  {
    title: 'Start from zero',
    text: 'Every major is welcome, and you do not need experience.',
    img: '/photos/general-meeting-group.webp', pos: '50% 50%', alt: 'AEE members at a general meeting',
  },
];

export default function WhyJoin() {
  const [at, setAt] = useState(0);
  return (
    <section className="why" aria-labelledby="why-title">
      <div className="hs-inner">
        <h2 id="why-title">Why join AEE</h2>
        <div className="why-grid">
          <div className="why-pic">
            {POINTS.map((p, i) => (
              <img key={p.img} src={asset(p.img)} alt={i === at ? p.alt : ''} aria-hidden={i !== at} className={i === at ? 'on' : ''} style={{ objectPosition: p.pos }} loading="lazy" />
            ))}
          </div>
          <div className="why-list">
            {POINTS.map((p, i) => (
              <div key={p.title} className={`why-item${i === at ? ' on' : ''}`}>
                <button type="button" aria-expanded={i === at} aria-controls={`why-${i}`} onClick={() => setAt(i)}>
                  {p.title}<span className="tt-plus" aria-hidden="true" />
                </button>
                <div className="why-fold" id={`why-${i}`} inert={i !== at}><div><p>{p.text}</p></div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
