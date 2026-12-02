/**
 * components/StatBlock.jsx
 *
 * Large editorial metric + mono label.
 */

export default function StatBlock({ value, label }) {
  return (
    <div className="stat-block">
      <div className="stat-value">{value}</div>
      <div className="stat-label">({label})</div>
    </div>
  );
}
