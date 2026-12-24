// Real numbers as tabs, each opening the photo behind it (Kev, 2026-12-23,
// after Stripe). Used on About in place of the count-up tiles.
import { useState } from 'react';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export default function NumberTabs({ items }) {
  const [at, setAt] = useState(0);
  return (
    <div className="nt">
      <div className="nt-row">
        {items.map((n, i) => (
          <button type="button" key={n.label} aria-pressed={i === at} onClick={() => setAt(i)}>
            <strong>{n.value}</strong><span>{n.label}</span>
          </button>
        ))}
      </div>
      <div className="nt-pic">
        {items.map((n, i) => (
          <img key={n.img} src={asset(n.img)} alt={i === at ? n.caption : ''} aria-hidden={i !== at}
            className={i === at ? 'on' : ''} style={{ objectPosition: n.pos }} loading="lazy" decoding="async" />
        ))}
        <p aria-live="polite">{items[at].caption}</p>
      </div>
    </div>
  );
}
