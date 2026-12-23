// One switch, one drawing: how the STEP team's thermal battery works (Kev,
// 2026-12-23, after Base Power's grid switch). The two states follow the
// team's own description in teams.js plus the standard calcium looping
// reaction (CaCO3 + heat <-> CaO + CO2). THE STEP TEAM SHOULD CHECK THE
// WORDING AND DRAWING before this goes on the live site.
import { useState } from 'react';

const STATES = {
  charge: { title: 'Extra power is stored as heat', text: 'When the grid has more electricity than it needs, the extra heats limestone. The stone splits into lime and carbon dioxide, and that holds the energy.' },
  release: { title: 'The heat comes back when demand is high', text: 'Lime and carbon dioxide join again and give off heat. That heat makes power for the grid, and the limestone is ready to be used again.' },
};

export default function StorageSwitch() {
  const [mode, setMode] = useState('charge');
  const on = mode === 'release';
  return (
    <section className="team-section sw-sec" aria-label="How the storage works">
      <div className={`team-wide sw ${mode}`}>
        <div className="sw-text">
          <button type="button" role="switch" aria-checked={on} aria-label="Release the stored energy" className="sw-toggle" onClick={() => setMode(on ? 'charge' : 'release')}>
            <span className={on ? '' : 'on'}>Charging</span><i aria-hidden="true" /><span className={on ? 'on' : ''}>Releasing</span>
          </button>
          <div className="sw-words" aria-live="polite">
            {Object.entries(STATES).map(([k, s]) => (
              <div key={k} className={k === mode ? 'on' : ''} aria-hidden={k !== mode}><h2>{s.title}</h2><p>{s.text}</p></div>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 760 440" role="img" aria-label={on ? 'Night: heat from the storage tank powers the city' : 'Day: a wind turbine and solar panels heat the storage tank'}>
          <defs>
            <linearGradient id="sw-day" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#5E8DFF" /><stop offset="1" stopColor="#C6E4FF" /></linearGradient>
            <linearGradient id="sw-night" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0d1526" /><stop offset="1" stopColor="#1C3F94" /></linearGradient>
            <linearGradient id="sw-hot" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffd98a" /><stop offset="1" stopColor="#f0813a" /></linearGradient>
          </defs>
          <rect width="760" height="440" fill="url(#sw-day)" />
          <rect width="760" height="440" fill="url(#sw-night)" className="only-release" />
          <circle cx="250" cy="82" r="34" fill="#fff6d8" className="only-charge" />
          <g className="only-release" fill="#fff"><circle cx="90" cy="60" r="2" /><circle cx="205" cy="110" r="1.6" /><circle cx="330" cy="48" r="2" /><circle cx="470" cy="84" r="1.6" /><circle cx="610" cy="44" r="2" /><circle cx="690" cy="112" r="1.6" /></g>
          <path d="M0 330 C160 292 300 336 430 318 S660 300 760 322 V440 H0Z" fill="#1F3160" />
          <path d="M0 366 C200 344 420 372 760 352 V440 H0Z" fill="#182032" />
          {/* wind and solar */}
          <path d="M103 352 L108 176 H114 L119 352Z" fill="#fff" />
          <g className="sw-rotor" fill="#fff"><path id="sw-bl" d="M111 176 C120 150 119 116 111 92 C105 120 104 150 111 176Z" /><use href="#sw-bl" transform="rotate(120 111 176)" /><use href="#sw-bl" transform="rotate(240 111 176)" /></g>
          <circle cx="111" cy="176" r="6" fill="#C6E4FF" />
          <g transform="translate(160 312)"><path d="M0 40 L18 0 H84 L66 40Z" fill="#1C3F94" stroke="#C6E4FF" strokeWidth="2" /><path d="M9 20H75M26 40 44 0M47 40 65 0" stroke="#C6E4FF" strokeWidth="1.4" /></g>
          {/* power lines */}
          <path d="M119 386 H330" className="sw-wire" /><path d="M119 386 H330" className="sw-flow only-charge" />
          <path d="M440 386 H600" className="sw-wire" /><path d="M440 386 H600" className="sw-flow only-release" />
          {/* storage tank */}
          <rect x="318" y="176" width="134" height="218" rx="22" fill="#e9f1fb" />
          <rect x="418" y="176" width="34" height="218" rx="17" fill="#b9cde6" />
          <rect x="334" y="196" width="102" height="178" rx="12" fill="#182032" />
          <rect x="334" y="196" width="102" height="178" rx="12" fill="url(#sw-hot)" className="sw-heat" />
          <g className="sw-stone">{[[352, 350, 13], [382, 354, 11], [412, 348, 14], [366, 326, 12], [398, 324, 12], [350, 302, 10], [420, 302, 11], [384, 298, 13]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
          {/* carbon dioxide tank */}
          <path d="M452 220 H500" stroke="#b9cde6" strokeWidth="8" />
          <rect x="496" y="190" width="58" height="92" rx="26" fill="#e9f1fb" />
          <rect x="504" y="198" width="42" height="76" rx="19" fill="#182032" />
          <rect x="504" y="198" width="42" height="76" rx="19" fill="#5E8DFF" className="sw-gas" />
          <text x="525" y="308" textAnchor="middle" className="sw-lab">CO₂</text>
          <text x="385" y="164" textAnchor="middle" className="sw-lab only-charge">limestone → lime</text>
          <text x="385" y="164" textAnchor="middle" className="sw-lab only-release">lime → limestone</text>
          {/* city */}
          <path d="M600 394 V286 H642 V394ZM646 394 V240 H694 V394ZM698 394 V304 H740 V394Z" fill="#0f1626" />
          <g className="sw-lit">{[[608, 298], [626, 298], [608, 322], [626, 322], [608, 346], [656, 254], [676, 254], [656, 280], [676, 280], [656, 306], [676, 306], [656, 332], [706, 318], [724, 318], [706, 342], [724, 342]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="9" height="13" rx="1.5" />)}</g>
        </svg>
      </div>
    </section>
  );
}
