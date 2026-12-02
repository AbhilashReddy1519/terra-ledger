/**
 * components/Skeleton.jsx
 *
 * Editorial loading skeleton matching Paper + Ink tokens.
 */

export default function Skeleton({ height = '1.25rem', width = '100%', className = '' }) {
  return (
    <div
      className={`tl-skeleton ${className}`.trim()}
      style={{ height, width }}
      aria-hidden="true"
    />
  );
}
