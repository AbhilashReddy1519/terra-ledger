/**
 * components/BrandLogo.jsx
 *
 * Custom geometric SVG land-parcel + ledger mark + TERRA LEDGER wordmark.
 * Uses Paper + Ink tokens only.
 */

export default function BrandLogo({ dark = false, size = 'md' }) {
  const iconSize = size === 'lg' ? 34 : 26;
  return (
    <span className={`brand-logo ${dark ? 'brand-logo-dark' : ''} brand-logo-${size}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="brand-logo-mark"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="28" height="28" rx="3" stroke="currentColor" strokeWidth="2.2" />
        <path d="M2 13H30" stroke="currentColor" strokeWidth="2" />
        <path d="M16 13V30" stroke="currentColor" strokeWidth="2" />
        <rect x="19" y="16" width="8" height="11" fill="var(--accent)" />
      </svg>
      <span className="brand-logo-text">
        TERRA <span>LEDGER</span>
      </span>
    </span>
  );
}
