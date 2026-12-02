/**
 * pages/NotFoundPage.jsx
 *
 * Editorial 404 page using Paper + Ink tokens.
 */

import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import SectionLabel from '../components/SectionLabel.jsx';
import GrainOverlay from '../components/GrainOverlay.jsx';

export default function NotFoundPage() {
  return (
    <div className="error-page">
      <GrainOverlay />
      <SectionLabel>ERROR — 404</SectionLabel>
      <div className="error-page-code">404</div>
      <h1 className="error-page-title">Page not found</h1>
      <p className="error-page-desc">
        The route you requested does not exist on Terra Ledger.
      </p>
      <Link to="/" className="mt-4">
        <Button variant="primary" arrow>Back to Home</Button>
      </Link>
    </div>
  );
}
