/**
 * components/SectionLabel.jsx
 *
 * Monospace micro-label wrapped in parentheses, e.g. (01 — WHAT IT DOES).
 */

export default function SectionLabel({ children, dark = false, className = '' }) {
  return (
    <span className={`section-label ${dark ? 'section-label-dark' : ''} ${className}`.trim()}>
      ({children})
    </span>
  );
}
