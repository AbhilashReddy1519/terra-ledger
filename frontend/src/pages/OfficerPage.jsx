/**
 * pages/OfficerPage.jsx
 *
 * Revenue Officer & Land Registrar Workspace:
 *  - M3: Review queue, OCR field corrections, approve/reject, audit log
 *  - M4/M5: IPFS encryption/commit + cache reconciliation with blockchain
 *  - M8: Land Registrar transfer approval queue (appending v2+ on-chain)
 */

import { useEffect, useState } from 'react';
import AppLayout from '../components/AppLayout.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getOfficerDashboard } from '../api/dashboard.js';
import {
  listRecords,
  updateRecordFields,
  approveRecord,
  rejectRecord,
  triggerReconcile,
  downloadDecryptedRecord,
  getRecordAudit,
} from '../api/records.js';
import {
  getPendingRegistrarTransfers,
  approveTransfer,
  rejectTransfer,
} from '../api/transfers.js';
import { getAllAuditEvents } from '../api/audit.js';

export default function OfficerPage() {
  const { role } = useAuth();
  const isRegistrarOrAdmin = role === 'REGISTRAR' || role === 'ADMIN';
  const isOfficerOrAdmin = role === 'OFFICER' || role === 'ADMIN';

  const [dashboard, setDashboard] = useState(null);
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING_REVIEW');
  const [transfers, setTransfers] = useState([]);
  const [auditEvents, setAuditEvents] = useState([]);
  const [reconcileReport, setReconcileReport] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Selected record for review & field correction
  const [reviewRecord, setReviewRecord] = useState(null);
  const [editFields, setEditFields] = useState({});
  const [remarks, setRemarks] = useState('');
  const [recordAudit, setRecordAudit] = useState([]);

  async function loadAll(filterOverride) {
    const activeFilter = filterOverride ?? statusFilter;
    setError('');
    try {
      const [dash, recs, xfers, audits] = await Promise.all([
        isOfficerOrAdmin ? getOfficerDashboard().catch(() => null) : Promise.resolve(null),
        listRecords(activeFilter === 'ALL' ? '' : activeFilter).catch(() => []),
        isRegistrarOrAdmin ? getPendingRegistrarTransfers().catch(() => []) : Promise.resolve([]),
        isOfficerOrAdmin ? getAllAuditEvents().catch(() => []) : Promise.resolve([]),
      ]);
      setDashboard(dash);
      setRecords(Array.isArray(recs) ? recs : []);
      setTransfers(Array.isArray(xfers) ? xfers : []);
      setAuditEvents(Array.isArray(audits) ? audits : []);
    } catch (err) {
      setError(err.message || 'Failed to load officer workspace.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [statusFilter, role]);

  async function openReview(record) {
    setReviewRecord(record);
    setRemarks('');
    setEditFields({
      survey_no: record.surveyNo || '',
      owner_name: record.ownerName || '',
      area: record.area || '',
      boundaries: record.boundaries || '',
      deed_type: record.deedType || '',
    });
    const events = await getRecordAudit(record.id).catch(() => []);
    setRecordAudit(Array.isArray(events) ? events : []);
  }

  async function handleSaveCorrections(e) {
    e.preventDefault();
    if (!reviewRecord) return;
    setBusyId(reviewRecord.id);
    setActionMsg(null);
    try {
      const updated = await updateRecordFields(reviewRecord.id, editFields);
      setReviewRecord(updated);
      setActionMsg({ type: 'success', text: 'Field corrections saved and logged.' });
      await loadAll();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to save corrections.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleApprove(recordId) {
    setBusyId(recordId);
    setActionMsg(null);
    try {
      const res = await approveRecord(recordId, remarks || 'Approved by Revenue Officer');
      setActionMsg({
        type: 'success',
        text: `Record ${res.id} approved, encrypted to IPFS (${res.ipfsCid}), and committed on-chain (Tx: ${res.txHash}).`,
      });
      setReviewRecord(null);
      await loadAll();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Approval failed.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(recordId) {
    setBusyId(recordId);
    setActionMsg(null);
    try {
      const res = await rejectRecord(recordId, remarks || 'Rejected by Revenue Officer');
      setActionMsg({ type: 'success', text: `Record ${res.id} rejected.` });
      setReviewRecord(null);
      await loadAll();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Rejection failed.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReconcile() {
    setBusyId('reconcile');
    setActionMsg(null);
    try {
      const report = await triggerReconcile();
      setReconcileReport(report);
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Reconciliation failed.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleApproveTransfer(transferId) {
    setBusyId(transferId);
    setActionMsg(null);
    try {
      const res = await approveTransfer(transferId, 'Approved and registered by Land Registrar');
      setActionMsg({
        type: 'success',
        text: `Transfer approved! New version appended on-chain (Tx: ${res.txHash}).`,
      });
      await loadAll();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Transfer approval failed.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRejectTransfer(transferId) {
    setBusyId(transferId);
    setActionMsg(null);
    try {
      await rejectTransfer(transferId, 'Rejected by Land Registrar');
      setActionMsg({
        type: 'success',
        text: `Transfer ${transferId} rejected.`,
      });
      await loadAll();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Transfer rejection failed.' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppLayout>
      <div className="dashboard-welcome" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>{role === 'REGISTRAR' ? 'Land Registrar & Review Workspace' : 'Revenue Officer Review Workspace'}</h2>
          <p>{dashboard?.message || 'Inspect OCR extractions, correct fields, commit records to IPFS/Ethereum, and approve transfers.'}</p>
        </div>
        {isOfficerOrAdmin && (
          <Button variant="ghost" onClick={handleReconcile} loading={busyId === 'reconcile'}>
            Reconcile Cache with Chain
          </Button>
        )}
      </div>

      {loading && <Spinner size="lg" center />}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {actionMsg && (
        <div className={`alert ${actionMsg.type === 'error' ? 'alert-error' : 'alert-success'}`} style={{ marginBottom: '1rem' }}>
          {actionMsg.text}
        </div>
      )}

      <div className="section-stack">
        {/* M5 Reconcile Report */}
        {reconcileReport && (
          <Card title="Blockchain Cache Reconciliation Report">
            <div className="grid-2" style={{ fontSize: 'var(--font-size-sm)' }}>
              <div><strong>Chain Events:</strong> {reconcileReport.totalChainEvents}</div>
              <div><strong>Matched Rows:</strong> {reconcileReport.matchedCount}</div>
              <div><strong>Rebuilt Rows:</strong> {reconcileReport.rebuiltCount}</div>
              <div>
                <strong>Cache Consistency:</strong>{' '}
                <StatusBadge status={reconcileReport.cacheMatchesChain ? 'COMMITTED' : 'REJECTED'} />
              </div>
            </div>
          </Card>
        )}

        {/* M8 Registrar Transfer Queue */}
        {isRegistrarOrAdmin && (
          <Card title={`Registrar Transfer Queue — Consent Signed (${transfers.length})`}>
            {transfers.length === 0 ? (
              <p style={{ color: 'var(--color-gray-500)', fontSize: 'var(--font-size-sm)' }}>
                No transfers awaiting registrar approval.
              </p>
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Record ID</th>
                      <th>Buyer</th>
                      <th>Seller Signer</th>
                      <th>Consent Req</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transfers.map((t) => (
                      <tr key={t.id}>
                        <td><span className="mono-code">{t.recordId}</span></td>
                        <td><strong>{t.buyerName}</strong></td>
                        <td><span className="mono-code">{t.sellerAddress}</span></td>
                        <td><span className="mono-code">{t.signingRequestId}</span></td>
                        <td>
                          <div className="action-row">
                            <Button
                              size="sm"
                              loading={busyId === t.id}
                              onClick={() => handleApproveTransfer(t.id)}
                            >
                              Approve & Append Version
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              loading={busyId === t.id}
                              onClick={() => handleRejectTransfer(t.id)}
                            >
                              Reject
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* M3 Officer Review Queue */}
        {isOfficerOrAdmin && (
          <Card title="Land Records Review Queue">
            <div className="action-row" style={{ marginBottom: '1rem' }}>
              {['PENDING_REVIEW', 'COMMITTED', 'REJECTED', 'ALL'].map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant={statusFilter === st ? 'primary' : 'ghost'}
                  onClick={() => setStatusFilter(st)}
                >
                  {st.replace('_', ' ')}
                </Button>
              ))}
            </div>

            {records.length === 0 ? (
              <p style={{ color: 'var(--color-gray-500)', fontSize: 'var(--font-size-sm)' }}>
                No records in {statusFilter.replace('_', ' ')} status.
              </p>
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Survey No</th>
                      <th>Owner</th>
                      <th>Area</th>
                      <th>Status</th>
                      <th>Version</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.surveyNo || 'N/A'}</strong></td>
                        <td>{r.ownerName || 'N/A'}</td>
                        <td>{r.area || 'N/A'}</td>
                        <td><StatusBadge status={r.status} /></td>
                        <td>{r.currentVersion ? `v${r.currentVersion}` : '—'}</td>
                        <td>
                          <div className="action-row">
                            <Button size="sm" variant="ghost" onClick={() => openReview(r)}>
                              Review
                            </Button>
                            {r.status === 'COMMITTED' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => downloadDecryptedRecord(r.id, r.fileName)}
                              >
                                Download
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* M3 Review & Decision Panel */}
        {reviewRecord && (
          <Card title={`Review Record — ${reviewRecord.surveyNo || reviewRecord.id}`} className="panel-highlight">
            <form onSubmit={handleSaveCorrections} className="section-stack" style={{ marginBottom: '1rem' }}>
              <div className="grid-2">
                <Input
                  id="rev-survey"
                  label="Survey / Khasra No"
                  value={editFields.survey_no || ''}
                  onChange={(e) => setEditFields({ ...editFields, survey_no: e.target.value })}
                  disabled={reviewRecord.status !== 'PENDING_REVIEW'}
                />
                <Input
                  id="rev-owner"
                  label="Owner Name"
                  value={editFields.owner_name || ''}
                  onChange={(e) => setEditFields({ ...editFields, owner_name: e.target.value })}
                  disabled={reviewRecord.status !== 'PENDING_REVIEW'}
                />
                <Input
                  id="rev-area"
                  label="Area"
                  value={editFields.area || ''}
                  onChange={(e) => setEditFields({ ...editFields, area: e.target.value })}
                  disabled={reviewRecord.status !== 'PENDING_REVIEW'}
                />
                <Input
                  id="rev-deed"
                  label="Deed Type"
                  value={editFields.deed_type || ''}
                  onChange={(e) => setEditFields({ ...editFields, deed_type: e.target.value })}
                  disabled={reviewRecord.status !== 'PENDING_REVIEW'}
                />
              </div>
              <Input
                id="rev-boundaries"
                label="Boundaries"
                value={editFields.boundaries || ''}
                onChange={(e) => setEditFields({ ...editFields, boundaries: e.target.value })}
                disabled={reviewRecord.status !== 'PENDING_REVIEW'}
              />

              {reviewRecord.status === 'PENDING_REVIEW' && (
                <>
                  <Input
                    id="rev-remarks"
                    label="Officer Remarks"
                    placeholder="Optional approval or rejection notes"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                  <div className="action-row">
                    <Button type="submit" size="sm" variant="ghost" loading={busyId === reviewRecord.id}>
                      Save Field Corrections
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      loading={busyId === reviewRecord.id}
                      onClick={() => handleApprove(reviewRecord.id)}
                    >
                      Approve, Encrypt & Commit to Chain
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      loading={busyId === reviewRecord.id}
                      onClick={() => handleReject(reviewRecord.id)}
                    >
                      Reject
                    </Button>
                  </div>
                </>
              )}
            </form>

            {recordAudit.length > 0 && (
              <div>
                <h4 style={{ marginBottom: '0.5rem' }}>Record Audit Trail</h4>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Action</th>
                        <th>Actor</th>
                        <th>Detail</th>
                        <th>At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recordAudit.map((ev) => (
                        <tr key={ev.id}>
                          <td><strong>{ev.action}</strong></td>
                          <td>{ev.actor}</td>
                          <td>{ev.detail}</td>
                          <td>{ev.createdAt ? new Date(ev.createdAt).toLocaleString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* M3 System Audit Log */}
        {isOfficerOrAdmin && (
          <Card title={`System Audit Events (${auditEvents.length})`}>
            {auditEvents.length === 0 ? (
              <p style={{ color: 'var(--color-gray-500)', fontSize: 'var(--font-size-sm)' }}>No audit events yet.</p>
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
                    {auditEvents.slice(0, 25).map((a) => (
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
        )}
      </div>
    </AppLayout>
  );
}
