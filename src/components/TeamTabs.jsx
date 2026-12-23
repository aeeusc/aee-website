// Everything about a team in one section: four buttons beside one picture.
// Clicking a button opens its text in place and changes the picture (Kev,
// 2026-12-23, after Apple's MacBook Pro page). All words come from teams.js.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MarkLine } from './WhyJoin';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

function tabsFor(team) {
  const tabs = [{ key: 'project', label: 'The project', body: <p>{team.blurb || team.desc}</p> }];
  if (team.awards?.length) {
    const [top, ...rest] = team.awards;
    tabs.push({
      key: 'results', label: 'Results',
      body: (
        <>
          <p className="tt-big"><MarkLine>{top.name}</MarkLine></p>
          {top.note && <p>{top.note}</p>}
          {rest.length > 0 && <ul>{rest.map((a) => <li key={a.name}><strong>{a.name}</strong>{a.note && <span>{a.note}</span>}</li>)}</ul>}
          {team.competition && <p className="tt-small">{team.competition}</p>}
        </>
      ),
    });
  } else if (team.competition) {
    tabs.push({ key: 'status', label: 'Where it stands', body: <p className="tt-big">{team.competition}</p> });
  }
  if (team.next) {
    tabs.push({
      key: 'next', label: 'Next up',
      body: (
        <>
          <p className="tt-big">{team.next.name}</p>
          <p>{[team.next.where, team.next.when].filter(Boolean).join(' · ')}</p>
          {team.next.note && <p className="tt-small">{team.next.note}</p>}
        </>
      ),
    });
  }
  tabs.push({
    key: 'join', label: 'How to join',
    body: <><p>Open to all majors. No experience needed.</p><Link className="pill" to="/interest">Join {team.short}</Link></>,
  });
  return tabs;
}

export default function TeamTabs({ team }) {
  const tabs = tabsFor(team);
  const [open, setOpen] = useState('project');
  const at = tabs.findIndex((t) => t.key === open);
  const photos = team.photos?.length ? team.photos : [{ src: team.img || team.cardArt, alt: '' }];
  const pic = at % photos.length;
  return (
    <section className="team-section tt-sec" aria-label={`About ${team.short}`}>
      <div className="team-wide tt-grid">
        <div className="tt-list">
          {tabs.map((t) => (
            <div className={`tt-item${t.key === open ? ' on' : ''}`} key={t.key}>
              <button type="button" aria-expanded={t.key === open} aria-controls={`tt-${t.key}`} onClick={() => setOpen(t.key)}>
                <span className="tt-plus" aria-hidden="true" />{t.label}
              </button>
              <div className="tt-fold" id={`tt-${t.key}`} inert={t.key !== open}><div><div className="tt-body">{t.body}</div></div></div>
            </div>
          ))}
        </div>
        <div className="tt-pic">
          {photos.map((p, i) => (
            <img key={p.src} src={asset(p.src)} alt={i === pic ? p.alt : ''} aria-hidden={i !== pic}
              className={`${i === pic ? 'on' : ''}${p.fit === 'contain' ? ' fit' : ''}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
