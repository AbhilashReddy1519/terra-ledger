/**
 * pages/SkeletonPage.jsx
 *
 * M0 Walking Skeleton demo restyled in Paper + Ink tokens.
 * Preserves exact /api/skeleton/record POST and GET behavior.
 */

import { useState } from 'react';
import AppLayout from '../components/AppLayout.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import SectionLabel from '../components/SectionLabel.jsx';

const API = '/api/skeleton';

export default function SkeletonPage() {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function commitRecord() {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(`${API}/record`, { method: 'POST' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      setRecord(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function readRecord() {
    if (!record?.recordId) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(`${API}/record/${encodeURIComponent(record.recordId)}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      setRecord(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="dashboard-welcome">
        <SectionLabel>M0 — WALKING SKELETON</SectionLabel>
        <h2>Full-Stack Chain Roundtrip</h2>
        <p>Direct verification path: React → Spring Boot → Hardhat Smart Contract → Back.</p>
      </div>

      <Card title="Hardcoded Chain Commit Demo">
        <div className="action-row mb-5">
          <Button onClick={commitRecord} loading={loading} arrow>
            1. Commit Hardcoded Record
          </Button>
          <Button
            variant="ghost"
            onClick={readRecord}
            disabled={loading || !record?.recordId}
            arrow
          >
            2. Read Record Back
          </Button>
        </div>

        {error && (
          <div className="alert alert-error mb-4" role="alert">
            Error: {error}
          </div>
        )}

        {record && (
          <div className="verify-result match">
            <h4 className="mb-2">Record Read From Contract / API</h4>
            <pre className="code-block">{JSON.stringify(record, null, 2)}</pre>
          </div>
        )}
      </Card>
    </AppLayout>
  );
}
