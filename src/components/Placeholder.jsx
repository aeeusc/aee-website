// src/components/Placeholder.jsx
//
// Marked placeholder slots (2026-12-17), so a test build shows where
// photos, logos and other content will go before it exists. They appear
// ONLY in a build made with VITE_SHOW_PLACEHOLDERS=1 (the aeeusc.com/preview
// build). The real site never shows them: there, an empty slot simply
// isn't drawn.
import './Placeholder.css';

export const SHOW_PLACEHOLDERS = import.meta.env.VITE_SHOW_PLACEHOLDERS === '1';

export default function Placeholder({ label, ratio = '16 / 9', className = '', style }) {
  if (!SHOW_PLACEHOLDERS) return null;
  return (
    <div className={`ph ${className}`} style={{ aspectRatio: ratio, ...style }} role="img" aria-label={`Placeholder: ${label}`}>
      <span className="ph-tag">Placeholder</span>
      <span className="ph-label">{label}</span>
    </div>
  );
}
