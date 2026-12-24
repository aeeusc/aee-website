// How the MECC team's device makes power, in four steps on one drawing (Kev,
// 2026-12-23, after Apple's MacBook Pro page). The steps follow the team's own
// description in teams.js plus how any oscillating water column works. THE
// MECC TEAM SHOULD CHECK THE WORDING AND DRAWING before the live site.
import { useState } from 'react';
import { TimerBar, PauseButton, useSlideTimer } from './SlideTimer';

const STEPS = [
  { title: 'Wave in', text: 'Waves push into a hollow chamber built onto the breakwater, and the water inside rises and falls.' },
  { title: 'Air out', text: 'The rising water works like a piston. It pushes the air above it out through a narrow opening.' },
  { title: 'Turbine spins', text: 'The rushing air spins a turbine in that opening, and the turbine makes electricity.' },
  { title: 'Ship plugs in', text: 'A docked ship runs on that power, so it can switch its diesel engines off in port.' },
];
const MS = 6000;

export default function WaveExplainer() {
  const [at, setAt] = useState(0);
  const { ref, hold, paused, setPaused, running } = useSlideTimer();
  return (
    <section className="team-section wx-sec" aria-labelledby="wx-title" ref={ref}>
      <div className="team-wide">
        <div className="sec-open">
          <h2 id="wx-title">How a wave<br />powers a ship</h2>
          <PauseButton paused={paused} onToggle={() => setPaused((v) => !v)} />
        </div>
        <div className="wx">
          <div className="wx-steps" {...hold}>
            {STEPS.map((s, i) => (
              <button type="button" key={s.title} aria-pressed={i === at} onClick={() => { setAt(i); setPaused(true); }}>
                <strong><i>{i + 1}</i>{s.title}</strong><span>{s.text}</span>
                {i === at && <TimerBar ms={MS} running={running} hidden={paused} onDone={() => setAt((at + 1) % STEPS.length)} />}
              </button>
            ))}
          </div>
          <svg className={`wx-art s${at}`} viewBox="0 0 800 500" role="img" aria-label={`Cutaway of a breakwater. ${STEPS[at].title}: ${STEPS[at].text}`}>
            <defs>
              <linearGradient id="wx-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#5E8DFF" /><stop offset="1" stopColor="#C6E4FF" /></linearGradient>
              <linearGradient id="wx-sea" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2f62c9" /><stop offset="1" stopColor="#182032" /></linearGradient>
              <clipPath id="wx-ch"><path d="M318 176 H432 V446 H318Z" /></clipPath>
            </defs>
            <rect width="800" height="500" fill="url(#wx-sky)" />
            {/* harbour and ship */}
            <g className="wx-ship">
              <g className="wx-smoke" fill="#5A6478"><circle cx="702" cy="138" r="10" /><circle cx="716" cy="116" r="14" /><circle cx="738" cy="92" r="18" /></g>
              <path d="M690 156 H714 V196 H690Z" fill="#1C3F94" />
              <path d="M612 194 H744 V252 H612Z" fill="#fff" />
              <path d="M556 252 H792 L770 338 H580Z" fill="#1F3160" />
              <g className="wx-lit">{[626, 652, 678, 704].map((x) => <rect key={x} x={x} y="210" width="16" height="16" rx="3" />)}</g>
            </g>
            <path d="M500 306 H800 V500 H500Z" fill="url(#wx-sea)" />
            {/* open sea */}
            <g className="wx-swell"><path d="M-160 300 C-120 262 -80 262 -40 300 S40 338 80 300 160 262 200 300 280 338 330 300 V520 H-160Z" fill="url(#wx-sea)" /></g>
            {/* breakwater, cut open */}
            <path d="M296 140 H500 L548 500 H296Z" fill="#dfe8f4" />
            <path d="M462 140 H500 L548 500 H462Z" fill="#b9cde6" />
            <path d="M318 176 H432 V446 H318Z" fill="#101a30" />
            <path d="M292 352 H322 V446 H292Z" fill="#234a9f" />
            <g clipPath="url(#wx-ch)"><g className="wx-col"><path d="M318 306 Q346 296 375 306 T432 306 V560 H318Z" fill="#3f78e6" /></g></g>
            {/* opening and turbine */}
            <path d="M352 84 H398 V178 H352Z" fill="#101a30" />
            <path d="M340 84 H352 V140 H340Z M398 84 H410 V140 H398Z" fill="#b9cde6" />
            <g className="wx-rotor"><path d="M375 124 L355 116 V132Z M375 124 L395 116 V132Z" fill="#fff" /><path d="M375 124 L367 106 H383Z M375 124 L367 142 H383Z" fill="#C6E4FF" /></g>
            <circle cx="375" cy="124" r="5" fill="#fff" />
            {/* what each step adds */}
            <g className="wx-in" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M196 398 H276 M256 380 L276 398 L256 416" /></g>
            <g className="wx-air" stroke="#C6E4FF" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M345 262 C345 226 364 222 366 188" /><path d="M405 262 C405 226 386 222 384 188" /><path d="M375 262 V190" /><path d="M364 78 V38" /><path d="M386 78 V38" /></g>
            <path className="wx-wire" d="M410 124 H530 V270 H560" />
            <path className="wx-flow" d="M410 124 H530 V270 H560" />
            <g className="wx-labs"><text x="60" y="440">Open sea</text><text x="330" y="474" fill="#182032">Breakwater</text><text x="640" y="440">Harbor</text></g>
          </svg>
        </div>
      </div>
    </section>
  );
}
