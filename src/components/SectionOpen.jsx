// One opening for every section: big title left, one line right (2026-12-23).
// Replaces the small centred labels.
export default function SectionOpen({ title, children, id, small = false }) {
  return (
    <div className={`sec-open${small ? ' sm' : ''}`}>
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
