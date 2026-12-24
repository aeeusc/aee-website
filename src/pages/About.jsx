// src/pages/About.jsx
//
// The About section, split out into its own route (like /login and
// /signup already are) instead of living as an anchor-scrolled section
// inside Home.jsx. It used to be reachable by scrolling the homepage or
// clicking "About" in the nav (which jumped to #about); now "About" in
// the nav is a real link to /about, and this page owns that content on
// its own URL — shareable, bookmarkable, and independent of the
// homepage's scroll position.
//
// Reuses Home's Nav and Footer (imported, not duplicated) so this page
// looks and behaves like part of the same site rather than a
// separately-maintained page with its own header/footer markup. Also
// imports Home.css directly rather than copying styles, since the
// .about/.stat/.statement/etc. classes — and the :root color variables
// they depend on — are already defined there and this page's content is
// verbatim what used to render inside that stylesheet's scope.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Nav, Footer } from "./Home";
import {
  TEAMS,
  NATIONAL_AWARD_COUNT,
  NATIONAL_TEAM_COUNT,
} from "../data/teams";

// Small numbers read better as words in running prose ("seven teams",
// not "7 teams"), but the counts have to come from the data, not be
// typed, or they go stale the way the awards tile once did. Falls back
// to digits past ten, which this club will not reach for a while.
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const numberWord = (n) => WORDS[n] ?? String(n);
const Numberword = (n) => { const w = numberWord(n); return w[0].toUpperCase() + w.slice(1); };
import NumberTabs from "../components/NumberTabs";
import "./Home.css";

// Same helper as Home.jsx — see the comment there for why this can't just
// be a plain "/bolt_v2.svg" string. Duplicated rather than imported
// because Home.jsx doesn't export it; if it ever needs to change, update
// both copies.
const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

// Title Case, matching a wording update made directly on the live site
// (independently of this file, since About.jsx isn't in that history) —
// synced here during the main/origin merge on 2026-08-07 so both stay
// consistent.
// Both numbers updated 2026-08-24. Three design teams became five — the
// three that competed last year plus two new ones this year. And the
// "9 Policy Consortium Organizations" tile was swapped for national
// awards, which is a straightforwardly stronger claim: a count of
// affiliated organisations describes a network, a count of national
// awards describes what the club actually did with it.
//
// Both counts now come FROM the results data (src/data/teams.js) rather
// than being typed here — updated 2026-08-29. The awards tile said 6
// while the list below it added up to a different number, which is what
// happens to a hand-kept count sitting above a hand-kept list. Adding an
// award to a team now moves this tile on its own.
//
// The middle tile counts the teams that actually compete nationally
// (updated 2026-11-02, when STEP and T-ReX joined the list and the
// count went from five to seven). It used to count every team under a
// "Nationally Competing" label, which was not true of CHARGED or
// ShadeLA: one is a campus build and the other a Los Angeles
// competition. The lead paragraph in the results section says which is
// which, so the claim gets stronger by being specific rather than weaker
// by being smaller.
// Each number now opens the photo behind it (NumberTabs, 2026-12-23).
const STATS = [
  { value: "175+", label: "Active members", img: "/photos/schneider-group.webp", pos: "50% 60%", caption: "AEE members with Claudine Schneider, October 2026." },
  { value: String(NATIONAL_TEAM_COUNT), label: "Teams competing nationally", img: "/teams/wind/1.webp", pos: "50% 40%", caption: "The wind team with their turbine and poster at the Collegiate Wind Competition." },
  { value: String(NATIONAL_AWARD_COUNT), label: "National awards won", img: "/photos/mecc-champions-team.webp", pos: "50% 45%", caption: "The marine energy team, 2026 national champions." },
  { value: "350+", label: "Students at Olympic Week", img: "/photos/games-week-group.webp", pos: "50% 80%", caption: "The first USC Olympic Week, five days of LA28 panels and a hackathon." },
];

// Headline changed 2026-08-23. The founding vision — "build the Hub for
// Energy at USC" — is the through-line of everything else on this page,
// so it leads. The previous headline ("We put student engineers at the
// center of the energy transition.") wasn't dropped; it moved down to
// become the supporting line underneath, where it still does its job.
const STATEMENT = "The Hub for Energy at USC.";

// What AEE offers — the "values" row. Deliberately four short cards
// rather than prose: this is the part of the page a prospective member
// scans rather than reads, so each one is a single scannable promise
// with one sentence of substance under it.
//
// Content drawn from the founding brief: a hub "for engineers and non
// engineers alike" spanning technology, policy, and innovation, plus the
// three things the org already measurably does (design teams, the policy
// consortium, and industry access).
const OFFERINGS = [
  // Cut to one line each, 2026-12-17 ("less text").
  {
    title: "Open to every major",
    body: "Engineers and non-engineers alike.",
  },
  {
    // Was "Three teams" while the stat tile directly above it said five.
    // Corrected 2026-08-29 to say both numbers, and 2026-11-02 to read
    // them from the data instead of typing them: all five national teams
    // compete in U.S. Department of Energy programs.
    title: "Design teams that build",
    body: `${Numberword(TEAMS.length)} teams, ${numberWord(NATIONAL_TEAM_COUNT)} in national competitions.`,
  },
  {
    title: "Policy Consortium",
    body: "Students working on energy policy with nine partner organizations.",
  },
  {
    title: "Industry access",
    body: "Speakers, sponsors and competitions that lead to internships and startups.",
  },
];

// The Olympic Week numbers. A handful of headline figures like these is
// a KPI row of stat tiles, NOT a chart — there's no trend, no comparison
// between series, and no part-to-whole relationship here; each number is
// its own standalone fact. Rendering them as bars or a pie would invent
// a relationship that doesn't exist in the data.
// The competition results used to be a second copy of the team list,
// kept here by hand. It had gone wrong in the way a second copy does:
// this page described CHARGED as a "battery and storage design team"
// that was "competing for the first time this year," while the homepage
// correctly described it as the solar tables initiative. Both were live.
//
// Removed 2026-08-29 in favour of src/data/teams.js, which the homepage
// accordion and the per-team subpages read as well.

const OLYMPIC_STATS = [
  { count: 350, suffix: "+", label: "Students across five days" },
  { count: 25, suffix: "+", label: "LA28 and industry speakers" },
  { count: 5, suffix: "", label: "Panels plus an innovation hackathon" },
  { count: 25, suffix: "+", label: "Teams in the hackathon" },
];

// ─── Interactive Three.js atom ──────────────────────────────────────────────
//
// Verbatim copy of Home.jsx's AtomCanvas (drag-to-rotate on every axis,
// centered atom group, etc.) — see Home.jsx for the history/reasoning
// behind each piece of this. Kept as a plain copy rather than a shared
// import so this page has no runtime dependency on Home.jsx beyond Nav
// and Footer; the two can drift intentionally if the sphere ever needs to
// look different in the two places, without one page's tweak silently
// changing the other's.
// The 3D atom and its library load on their own, after the page (2026-12-23),
// so nobody downloads three.js to read the homepage. Client only: the
// prerender leaves the space empty.
const Atom3D = lazy(() => import("../components/AtomCanvas"));
function AtomCanvas() {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return ready ? <Suspense fallback={null}><Atom3D /></Suspense> : null;
}

// ─── Word-reveal statement + stat count-up ──────────────────────────────────

function StatementReveal({ text }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setOn(true); }),
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(" ");

  return (
    <div ref={ref} className={`statement${on ? " on" : ""}`}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="w" style={{ transitionDelay: `${i * 55}ms` }}>{word}</span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
}

function StatCounter({ count, suffix, label }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const t0 = performance.now();
          const dur = 1400;
          const tick = (now) => {
            const p = Math.min(1, (now - t0) / dur);
            setDisplay(Math.round(ease(p) * count));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      }),
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [count]);

  return (
    <div className="stat">
      <div ref={ref} className="num">{display}{suffix}</div>
      <div className="cap">{label}</div>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────
//
// Note: this section no longer needs `id="about"` (that existed only so
// the old #about anchor link could scroll to it within the homepage) —
// removed since it's on its own URL now and an in-page anchor would be
// meaningless here.
export default function About() {
  return (
    <div className="home-page">
      <Nav />
      <section className="about">
        <StatementReveal text={STATEMENT} />
        <p className="about-body">Student-led. Open to every major.</p>

        <NumberTabs items={STATS} />

        <div className="orb-wrap">
          <div className="atom-canvas">
            <AtomCanvas />
          </div>
        </div>
      </section>

      {/* ─── Origin ─────────────────────────────────────────────────
          Added 2026-08-23. The founding story, told as a pull quote
          plus two short columns rather than one long paragraph — the
          same content reads as a wall of text at this width otherwise,
          and the "sandbox on the frontier" line is the most quotable
          thing on the page, so it gets to be the thing you actually
          see. */}
      <section className="about-origin">
        <div className="about-inner">
          <h2 className="about-h2">Founded in 2024.</h2>

          {/* Cut 2026-12-17 from two paragraphs and a pull quote that
              repeated them, to one short paragraph and a photo. */}
          <div className="about-origin-split">
            <p className="about-lead">
              Founded by <strong>Mitchell Kirby&nbsp;'26</strong> as the hub for energy at USC.
              Engineering, technology and policy, open to every major. Part of USC Viterbi's Sonny
              Astani Department of Civil and Environmental Engineering.
            </p>
            <img className="about-photo" src={asset("/photos/general-meeting-group.webp")} alt="AEE members at a general meeting" loading="lazy" />
          </div>
        </div>
      </section>

      {/* ─── What we offer ──────────────────────────────────────────
          The "values" half of the brief. Four cards, one promise each. */}
      <section className="about-offer">
        <div className="about-inner">
          <h2 className="about-h2">What we offer</h2>

          <div className="about-offer-grid">
            {OFFERINGS.map((o) => (
              <div className="about-offer-card" key={o.title}>
                <h3>{o.title}</h3>
                <p>{o.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Successes ──────────────────────────────────────────────
          Olympic Week as a featured case study. Structured as
          headline → stat row → outcome, because the outcome (a
          hackathon team going on to win a real startup competition) is
          the strongest single fact here and shouldn't be buried inside
          a paragraph of setup. */}
      <section className="about-success">
        <div className="about-inner">
          <h2 className="about-h2">The first USC Olympic Week.</h2>
          <p className="about-lead">
            Five days of LA28 panels and a hackathon on the real challenges of the 2028 Games.
          </p>
          <div className="about-photo-row">
            <img className="about-photo" src={asset("/photos/games-week-panel.webp")} alt="Panelists and organizers at a Games Week panel" loading="lazy" />
            <img className="about-photo" src={asset("/photos/games-week-pitch.webp")} alt="A team pitching at the Games Week hackathon" loading="lazy" />
          </div>

          <div className="stats about-success-stats">
            {OLYMPIC_STATS.map((s, i) => (
              <StatCounter key={i} count={s.count} suffix={s.suffix} label={s.label} />
            ))}
          </div>

          <div className="about-outcome">
            <div className="about-outcome-tag">The winning team</div>
            <h3 className="about-outcome-name">Matterflow</h3>
            <p className="about-outcome-body">
              Won the $1,000 grand prize with a low-cost onsite recycling machine, then the 2026
              Innovate Los Angeles Startup Incubator Competition.
            </p>
          </div>
        </div>
      </section>

      {/* Competition results. Deliberately a list of specific placings
          rather than a paragraph about "a strong showing": a prospective
          member scanning this page is trying to work out whether the
          club actually competes, and "second place out of fifty teams"
          answers that in a way no amount of adjectives can.

          Rewritten 2026-08-29 to read from src/data/teams.js and to link
          each entry to its own page, which carries the team's full
          description alongside these results. */}
      <section className="about-results">
        <div className="about-inner">
          <h2 className="about-h2">Where our teams placed.</h2>
          <p className="about-lead">
            {NATIONAL_AWARD_COUNT} national awards last season, including a national championship.
          </p>

          <ul className="about-results-list">
            {TEAMS.map((t) => (
              <li key={t.key} className="about-result">
                <div className="about-result-team">{t.short}</div>
                <div className="about-result-body">
                  <Link className="about-result-what" to={`/teams/${t.slug}`}>
                    {t.title}
                  </Link>
                  <div className="about-result-where">{t.competition}</div>
                  <ul className="about-result-awards">
                    {t.awards.map((a) => (
                      <li key={a.name}>
                        {a.name}
                        {a.note && <span className="about-result-note">{a.note}</span>}
                      </li>
                    ))}
                    {/* A team in its first season has nothing to list yet.
                        Saying so, with the next date, beats an empty
                        gap that reads as "this team has not done
                        anything." */}
                    {t.awards.length === 0 && t.next && (
                      <li className="about-result-pending">
                        First season. Next is {t.next.name}
                        {t.next.when && <span className="about-result-note">{t.next.when}</span>}
                      </li>
                    )}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Footer />
    </div>
  );
}