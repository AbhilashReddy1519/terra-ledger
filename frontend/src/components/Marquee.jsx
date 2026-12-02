/**
 * components/Marquee.jsx
 *
 * Slow infinite horizontal marquee in mono uppercase.
 */

export default function Marquee({ items = [], dark = false }) {
  const repeated = [...items, ...items];
  return (
    <div className={`marquee ${dark ? 'marquee-dark' : ''}`} aria-label="Technology and guarantees">
      <div className="marquee-track">
        {repeated.map((item, idx) => (
          <span key={idx} className="marquee-item">
            {item}
            <span className="marquee-dot" aria-hidden="true">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
