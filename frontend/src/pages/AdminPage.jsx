/**
 * pages/AdminPage.jsx
 *
 * Dashboard for ADMIN role:
 *  - System health / dashboard info
 *  - Blockchain cache reconciliation
 *  - Full records & audit events overview
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getAdminDashboard } from '../api/dashboard.js';
import { listRecords, triggerReconcile } from '../api/records.js';
import { getAllAuditEvents } from '../api/audit.js';

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [records, setRecords] = useState([]);
  const [auditEvents, setAuditEvents] = useState([]);
  const [reconcileReport, setReconcileReport] = useState(null);
  const [reconciling, setReconciling] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getAdminDashboard(),
      listRecords().catch(() => []),
      getAllAuditEvents().catch(() => []),
    ])
      .then(([dash, recs, audits]) => {
        if (!cancelled) {
          setData(dash);
          setRecords(Array.isArray(recs) ? recs : []);
          setAuditEvents(Array.isArray(audits) ? audits : []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message ?? 'Failed to load dashboard.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleReconcile() {
    setReconciling(true);
    try {
      const report = await triggerReconcile();
      setReconcileReport(report);
    } catch (err) {
      setError(err.message || 'Reconciliation failed.');
    } finally {
      setReconciling(false);
    }
  }

  return (
    <AppLayout>
      <div className="dashboard-welcome" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Admin Dashboard</h2>
          <p>Manage system integrity, blockchain reconciliation, and full audit trail.</p>
        </div>
        <div className="action-row">
          <Button onClick={handleReconcile} loading={reconciling}>
            Reconcile Chain Cache
          </Button>
          <Link to="/officer" className="btn btn-ghost">
            Open Officer & Registrar Queue
          </Link>
        </div>
      </div>

      {loading && <Spinner size="lg" center />}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="section-stack">
        {data && (
          <Card title="Administrator Overview">
            <p>{data.message}</p>
            <p style={{ marginTop: '0.5rem', color: 'var(--color-gray-500)', fontSize: 'var(--font-size-sm)' }}>
              Signed in as <strong>{data.email}</strong> · Role: <strong>{data.role}</strong> · Total Records:{' '}
              <strong>{records.length}</strong> · Audit Events: <strong>{auditEvents.length}</strong>
            </p>
          </Card>
        )}

        {reconcileReport && (
          <Card title="Blockchain Reconciliation Result">
            <div className="grid-2" style={{ fontSize: 'var(--font-size-sm)' }}>
              <div><strong>Chain Events:</strong> {reconcileReport.totalChainEvents}</div>
              <div><strong>Matched:</strong> {reconcileReport.matchedCount}</div>
              <div><strong>Rebuilt:</strong> {reconcileReport.rebuiltCount}</div>
              <div>
                <strong>Consistency:</strong>{' '}
                <StatusBadge status={reconcileReport.cacheMatchesChain ? 'COMMITTED' : 'REJECTED'} />
              </div>
            </div>
          </Card>
        )}

        <Card title={`Recent Audit Events (${auditEvents.length})`}>
          {auditEvents.length === 0 ? (
            <p style={{ color: 'var(--color-gray-500)', fontSize: 'var(--font-size-sm)' }}>No audit events recorded.</p>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Actor</th>
                    <th>Entity</th>
                    <th>Detail</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {auditEvents.slice(0, 30).map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.action}</strong></td>
                      <td>{a.actor}</td>
                      <td>{a.entity} (<span className="mono-code">{a.entityId}</span>)</td>
                      <td>{a.detail}</td>
                      <td>{a.createdAt ? new Date(a.createdAt).toLocaleString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
