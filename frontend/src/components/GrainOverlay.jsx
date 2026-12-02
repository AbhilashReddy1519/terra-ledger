/**
 * components/GrainOverlay.jsx
 *
 * Subtle paper grain / noise overlay with pointer-events: none
 * so it never blocks clicks.
 */

export default function GrainOverlay() {
  return <div className="grain-overlay" aria-hidden="true" />;
}
