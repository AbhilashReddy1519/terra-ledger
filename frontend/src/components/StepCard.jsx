/**
 * components/StepCard.jsx
 *
 * Editorial numbered step block for "How It Works".
 */

export default function StepCard({ index, total, title, description, badge, active = false, onSelect }) {
  const num = String(index).padStart(2, '0');
  const tot = String(total).padStart(2, '0');
  return (
    <div
      className={`step-card ${active ? 'step-card-active' : ''}`}
      onClick={onSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={onSelect ? (e) => { if (e.key === 'Enter' || e.key === ' ') onSelect(); } : undefined}
    >
      <div className="step-card-head">
        <span className="mono-tag">STEP — {num}/{tot}</span>
        {badge && <span className="mono-tag mono-tag-accent">{badge}</span>}
      </div>
      <h3 className="step-card-title">{title}</h3>
      <p className="step-card-desc">{description}</p>
    </div>
  );
}
