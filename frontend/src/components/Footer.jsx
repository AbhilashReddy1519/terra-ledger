/**
 * components/Footer.jsx
 *
 * Oversized editorial wordmark, navigation links, and honesty disclaimer.
 */

import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div>
            <span className="mono-tag">(TERRA LEDGER — LAND RECORDS WALLET)</span>
            <p className="site-footer-note">
              A match confirms digital byte-for-byte integrity since officer approval. It does not certify paper authenticity or confer legal title.
            </p>
          </div>
          <div className="site-footer-links">
            <Link to="/">Home</Link>
            <Link to="/verify">Verify File</Link>
            <Link to="/citizen">Citizen</Link>
            <Link to="/officer">Officer</Link>
            <Link to="/login">Sign In</Link>
            <Link to="/design-system">Design System</Link>
          </div>
        </div>
        <div className="site-footer-wordmark" aria-hidden="true">
          TERRA LEDGER
        </div>
        <div className="site-footer-bottom">
          <span className="mono-tag">(SOLIDITY · WEB3J · AES-256-GCM · KUBO IPFS · TESSERACT OCR)</span>
          <span className="mono-tag">(SYNTHETIC RECORDS ONLY · M0–M8)</span>
        </div>
      </div>
    </footer>
  );
}
