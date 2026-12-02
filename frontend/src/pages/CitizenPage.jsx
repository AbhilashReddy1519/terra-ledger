/**
 * pages/CitizenPage.jsx
 *
 * Complete Citizen Workspace:
 *  - M1: Dashboard & Wallet Linking (EIP-191)
 *  - M2: Upload deed scan, OCR extraction preview & field editing
 *  - M4: Decrypted IPFS download & storage integrity check
 *  - M5/M8: Blockchain state & immutable version history
 *  - M6: Jump to file verification
 *  - M7/M8: Initiate ownership transfer & sign seller consent (EIP-191)
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import WalletLinkCard from '../components/WalletLinkCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getCitizenDashboard } from '../api/dashboard.js';
import {
  uploadRecord,
  listRecords,
  updateRecordFields,
  downloadDecryptedRecord,
  verifyRecordStorage,
  getRecordVersions,
  getChainRecord,
} from '../api/records.js';
import {
  initiateTransfer,
  getTransfersForRecord,
  cancelTransfer,
} from '../api/transfers.js';
import {
  getSigningRequest,
  submitSigningSignature,
} from '../api/signing.js';
import {
  hasBrowserWallet,
  signWithBrowserWallet,
  signWithPrivateKey,
} from '../utils/wallet.js';

export default function CitizenPage() {
  const { walletAddress } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Upload state (M2)
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState(null);

  // Selected record inspection / edit / history / transfer
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editFields, setEditFields] = useState({});
  const [savingFields, setSavingFields] = useState(false);
  const [actionMsg, setActionMsg] = useState(null);

  // Storage / Chain / Versions inspector
  const [storageCheck, setStorageCheck] = useState(null);
  const [chainInfo, setChainInfo] = useState(null);
  const [versions, setVersions] = useState([]);
  const [transfers, setTransfers] = useState([]);

  // Transfer initiation form (M8)
  const [transferRecord, setTransferRecord] = useState(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [sellerAddress, setSellerAddress] = useState('');
  const [transferBusy, setTransferBusy] = useState(false);

  // Signing request modal/panel (M7)
  const [activeSigningReq, setActiveSigningReq] = useState(null);
  const [signingBusy, setSigningBusy] = useState(false);

  async function refreshAll() {
    setError('');
    try {
      const [dash, recs] = await Promise.all([
        getCitizenDashboard(),
        listRecords(),
      ]);
      setDashboard(dash);
      setRecords(Array.isArray(recs) ? recs : []);
    } catch (err) {
      setError(err.message || 'Failed to load citizen workspace.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    if (walletAddress && !sellerAddress) {
      setSellerAddress(walletAddress);
    }
  }, [walletAddress, sellerAddress]);

  async function handleUpload(e) {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    setUploadMsg(null);
    try {
      const created = await uploadRecord(uploadFile);
      setUploadMsg({
        type: 'success',
        text: `Uploaded "${created.fileName}" — OCR extracted Survey No: ${created.surveyNo || 'N/A'}, Owner: ${created.ownerName || 'N/A'}.`,
      });
      setUploadFile(null);
      await refreshAll();
      openRecordInspector(created);
    } catch (err) {
      setUploadMsg({ type: 'error', text: err.message || 'Upload failed.' });
    } finally {
      setUploading(false);
    }
  }

  async function openRecordInspector(record) {
    setSelectedRecord(record);
    setActionMsg(null);
    setStorageCheck(null);
    setChainInfo(null);
    setVersions([]);
    setTransfers([]);
    setActiveSigningReq(null);
    setEditFields({
      survey_no: record.surveyNo || '',
      owner_name: record.ownerName || '',
      area: record.area || '',
      boundaries: record.boundaries || '',
      deed_type: record.deedType || '',
    });

    try {
      const [vers, xfers] = await Promise.all([
        getRecordVersions(record.id).catch(() => []),
        getTransfersForRecord(record.id).catch(() => []),
      ]);
      setVersions(Array.isArray(vers) ? vers : []);
      setTransfers(Array.isArray(xfers) ? xfers : []);

      if (record.status === 'COMMITTED') {
        const chain = await getChainRecord(record.id).catch(() => null);
        setChainInfo(chain);
      }
    } catch {
      // Non-fatal
    }
  }

  async function handleSaveFields(e) {
    e.preventDefault();
    if (!selectedRecord) return;
    setSavingFields(true);
    setActionMsg(null);
    try {
      const updated = await updateRecordFields(selectedRecord.id, editFields);
      setSelectedRecord(updated);
      setActionMsg({ type: 'success', text: 'OCR fields updated.' });
      await refreshAll();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to update fields.' });
    } finally {
      setSavingFields(false);
    }
  }

  async function handleDownload(record) {
    setActionMsg(null);
    try {
      await downloadDecryptedRecord(record.id, record.fileName || 'deed.png');
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Download failed.' });
    }
  }

  async function handleVerifyStorage(record) {
    setActionMsg(null);
    try {
      const res = await verifyRecordStorage(record.id);
      setStorageCheck(res);
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Storage check failed.' });
    }
  }

  async function handleCreateTransfer(e) {
    e.preventDefault();
    if (!transferRecord) return;
    setTransferBusy(true);
    setActionMsg(null);
    try {
      const res = await initiateTransfer({
        recordId: transferRecord.id,
        buyerName,
        buyerAddress: buyerAddress || null,
        sellerAddress,
      });
      setActionMsg({
        type: 'success',
        text: `Transfer initiated (${res.id}). Please sign the seller consent request below.`,
      });
      setTransferRecord(null);
      setBuyerName('');
      setBuyerAddress('');
      await openRecordInspector(selectedRecord || transferRecord);
      if (res.signingRequestId) {
        const sr = await getSigningRequest(res.signingRequestId);
        setActiveSigningReq(sr);
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to initiate transfer.' });
    } finally {
      setTransferBusy(false);
    }
  }

  async function handleOpenSigningRequest(signingRequestId) {
    setActionMsg(null);
    try {
      const sr = await getSigningRequest(signingRequestId);
      setActiveSigningReq(sr);
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to load signing request.' });
    }
  }

  async function handleCancelTransfer(transferId) {
    setActionMsg(null);
    try {
      await cancelTransfer(transferId);
      setActiveSigningReq(null);
      setActionMsg({ type: 'success', text: `Transfer ${transferId} cancelled.` });
      if (selectedRecord) {
        await openRecordInspector(selectedRecord);
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to cancel transfer.' });
    }
  }

  async function handleSignConsent(useMetaMask) {
    if (!activeSigningReq) return;
    setSigningBusy(true);
    setActionMsg(null);
    try {
      let sigResult;
      if (useMetaMask) {
        sigResult = await signWithBrowserWallet(activeSigningReq.canonicalPayload);
      } else {
        const devPk = sessionStorage.getItem('tl_dev_pk');
        if (!devPk) {
          throw new Error('No dev private key in browser session. Link or paste a dev key in Wallet Identity above first.');
        }
        sigResult = await signWithPrivateKey(devPk, activeSigningReq.canonicalPayload);
      }

      const completed = await submitSigningSignature(activeSigningReq.id, sigResult.signature);
      setActiveSigningReq(completed);
      setActionMsg({
        type: 'success',
        text: `Consent signed by ${completed.signerAddress}. Transfer is now awaiting Land Registrar approval.`,
      });
      if (selectedRecord) {
        await openRecordInspector(selectedRecord);
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Signing failed.' });
    } finally {
      setSigningBusy(false);
    }
  }

  return (
    <AppLayout>
      <div className="dashboard-welcome">
        <h2>Citizen & Landowner Workspace</h2>
        <p>
          {dashboard?.message || 'Upload land deeds, inspect OCR extractions, verify IPFS/blockchain proofs, and initiate ownership transfers.'}
        </p>
      </div>

      {loading && <Spinner size="lg" center />}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="section-stack">
        {/* M1: Wallet Identity */}
        <WalletLinkCard
          onDevWalletReady={(_pk, addr) => {
            if (!sellerAddress) setSellerAddress(addr);
          }}
        />

        {/* M2: Upload Deed Scan */}
        <Card title="Upload Deed Scan (OCR Extraction)">
          <form className="action-row" onSubmit={handleUpload}>
            <input
              type="file"
              className="input-field"
              style={{ flex: '1 1 280px' }}
              accept="image/png,image/jpeg,image/tiff,application/pdf"
              onChange={(e) => setUploadFile(e.target.files[0] || null)}
              disabled={uploading}
            />
            <Button type="submit" loading={uploading} disabled={!uploadFile}>
              {uploading ? 'Processing OCR...' : 'Upload & Extract'}
            </Button>
          </form>
          {uploadMsg && (
            <div
              className={`alert ${uploadMsg.type === 'error' ? 'alert-error' : 'alert-success'}`}
              style={{ marginTop: '0.75rem' }}
            >
              {uploadMsg.text}
            </div>
          )}
        </Card>

        {/* Records Table */}
        <Card title={`Land Records (${records.length})`}>
          {records.length === 0 ? (
            <p style={{ color: 'var(--color-gray-500)', fontSize: 'var(--font-size-sm)' }}>
              No records found. Upload a deed scan above to begin.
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
                          <Button size="sm" variant="ghost" onClick={() => openRecordInspector(r)}>
                            Inspect
                          </Button>
                          {r.status === 'COMMITTED' && (
                            <>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => navigate(`/verify?recordId=${encodeURIComponent(r.id)}`)}
                              >
                                Verify
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => {
                                  openRecordInspector(r);
                                  setTransferRecord(r);
                                  setSellerAddress(walletAddress || sellerAddress || '');
                                }}
                              >
                                Transfer
                              </Button>
                            </>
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

        {/* Selected Record Inspector */}
        {selectedRecord && (
          <Card title={`Record Details — ${selectedRecord.surveyNo || selectedRecord.id}`} className="panel-highlight">
            {actionMsg && (
              <div
                className={`alert ${actionMsg.type === 'error' ? 'alert-error' : 'alert-success'}`}
                style={{ marginBottom: '1rem' }}
              >
                {actionMsg.text}
              </div>
            )}

            <div className="grid-2" style={{ marginBottom: '1rem', fontSize: 'var(--font-size-sm)' }}>
              <div><strong>Record ID:</strong> <span className="mono-code">{selectedRecord.id}</span></div>
              <div><strong>Status:</strong> <StatusBadge status={selectedRecord.status} /></div>
              <div><strong>File:</strong> {selectedRecord.fileName} ({selectedRecord.fileSize ? `${(selectedRecord.fileSize / 1024).toFixed(1)} KB` : '—'})</div>
              <div><strong>SHA-256:</strong> <span className="mono-code">{selectedRecord.sha256Hash || 'Pending'}</span></div>
              <div><strong>IPFS CID:</strong> <span className="mono-code">{selectedRecord.ipfsCid || 'Pending'}</span></div>
              <div><strong>Tx Hash:</strong> <span className="mono-code">{selectedRecord.txHash || 'Pending'}</span></div>
            </div>

            {/* M4 Storage Actions */}
            {(selectedRecord.status === 'APPROVED' || selectedRecord.status === 'COMMITTED') && (
              <div className="action-row" style={{ marginBottom: '1rem' }}>
                <Button size="sm" variant="ghost" onClick={() => handleDownload(selectedRecord)}>
                  Download Decrypted File
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleVerifyStorage(selectedRecord)}>
                  Verify IPFS Storage Integrity
                </Button>
              </div>
            )}

            {storageCheck && (
              <div className={`alert ${storageCheck.verified ? 'alert-success' : 'alert-error'} mb-4`}>
                IPFS Storage Check: {storageCheck.verified
                  ? `Verified — decrypted bytes (${storageCheck.fileSize} B) match SHA-256 ${storageCheck.sha256Hash}.`
                  : 'Integrity mismatch!'}
              </div>
            )}

            {/* M2 Editable OCR Fields (editable while PENDING_REVIEW) */}
            <form onSubmit={handleSaveFields} className="section-stack" style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: 'var(--font-size-base)' }}>Extracted OCR Fields</h4>
              <div className="grid-2">
                <Input
                  id="edit-survey"
                  label="Survey / Khasra No"
                  value={editFields.survey_no || ''}
                  onChange={(e) => setEditFields({ ...editFields, survey_no: e.target.value })}
                  disabled={selectedRecord.status !== 'PENDING_REVIEW'}
                />
                <Input
                  id="edit-owner"
                  label="Owner Name"
                  value={editFields.owner_name || ''}
                  onChange={(e) => setEditFields({ ...editFields, owner_name: e.target.value })}
                  disabled={selectedRecord.status !== 'PENDING_REVIEW'}
                />
                <Input
                  id="edit-area"
                  label="Area"
                  value={editFields.area || ''}
                  onChange={(e) => setEditFields({ ...editFields, area: e.target.value })}
                  disabled={selectedRecord.status !== 'PENDING_REVIEW'}
                />
                <Input
                  id="edit-deed-type"
                  label="Deed Type"
                  value={editFields.deed_type || ''}
                  onChange={(e) => setEditFields({ ...editFields, deed_type: e.target.value })}
                  disabled={selectedRecord.status !== 'PENDING_REVIEW'}
                />
              </div>
              <Input
                id="edit-boundaries"
                label="Boundaries"
                value={editFields.boundaries || ''}
                onChange={(e) => setEditFields({ ...editFields, boundaries: e.target.value })}
                disabled={selectedRecord.status !== 'PENDING_REVIEW'}
              />
              {selectedRecord.status === 'PENDING_REVIEW' && (
                <div>
                  <Button type="submit" size="sm" loading={savingFields}>
                    Save Field Corrections
                  </Button>
                </div>
              )}
            </form>

            {/* M8 Transfer Initiation Form */}
            {transferRecord && transferRecord.id === selectedRecord.id && (
              <Card title="Initiate Ownership Transfer (M8)" style={{ marginBottom: '1.25rem' }}>
                <form className="section-stack" onSubmit={handleCreateTransfer}>
                  <div className="grid-2">
                    <Input
                      id="buyer-name"
                      label="Buyer Legal Name *"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="e.g. Vikramaditya Verma"
                      required
                    />
                    <Input
                      id="buyer-addr"
                      label="Buyer Wallet Address (Recommended — links record to buyer account)"
                      value={buyerAddress}
                      onChange={(e) => setBuyerAddress(e.target.value)}
                      placeholder="0x..."
                    />
                  </div>
                  <Input
                    id="seller-addr"
                    label="Seller Signing Wallet Address *"
                    value={sellerAddress}
                    onChange={(e) => setSellerAddress(e.target.value)}
                    placeholder="0x..."
                    required
                  />
                  <div className="action-row">
                    <Button type="submit" size="sm" loading={transferBusy}>
                      Create Transfer & Consent Request
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setTransferRecord(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* M7 Signing Request Panel */}
            {activeSigningReq && (
              <Card title="Seller Consent Signature (EIP-191)" style={{ marginBottom: '1.25rem' }}>
                <p style={{ fontSize: 'var(--font-size-sm)', marginBottom: '0.5rem' }}>
                  Request ID: <span className="mono-code">{activeSigningReq.id}</span> · Status:{' '}
                  <strong>{activeSigningReq.status}</strong>
                </p>
                <pre style={{ background: 'var(--color-gray-100)', padding: '0.75rem', borderRadius: 6, fontSize: '0.78rem', overflowX: 'auto', marginBottom: '0.75rem' }}>
                  {activeSigningReq.canonicalPayload}
                </pre>
                {activeSigningReq.status === 'PENDING' && (
                  <div className="action-row">
                    {hasBrowserWallet() && (
                      <Button size="sm" loading={signingBusy} onClick={() => handleSignConsent(true)}>
                        Sign with MetaMask
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" loading={signingBusy} onClick={() => handleSignConsent(false)}>
                      Sign with Linked Dev Key
                    </Button>
                  </div>
                )}
              </Card>
            )}

            {/* Transfers for Record */}
            {transfers.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <h4 style={{ marginBottom: '0.5rem' }}>Transfer Requests ({transfers.length})</h4>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Buyer</th>
                        <th>Seller Signer</th>
                        <th>Status</th>
                        <th>Tx Hash</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transfers.map((t) => (
                        <tr key={t.id}>
                          <td>{t.buyerName}</td>
                          <td><span className="mono-code">{t.sellerAddress}</span></td>
                          <td><strong>{t.status}</strong></td>
                          <td><span className="mono-code">{t.txHash || '—'}</span></td>
                          <td>
                            <div className="action-row">
                              {t.status === 'AWAITING_SELLER_CONSENT' && (
                                <Button size="sm" onClick={() => handleOpenSigningRequest(t.signingRequestId)}>
                                  Sign Consent
                                </Button>
                              )}
                              {(t.status === 'AWAITING_SELLER_CONSENT' || t.status === 'AWAITING_REGISTRAR_APPROVAL') && (
                                <Button size="sm" variant="danger" onClick={() => handleCancelTransfer(t.id)}>
                                  Cancel
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* M5/M8 Chain & Version History */}
            {(chainInfo || versions.length > 0) && (
              <div>
                <h4 style={{ marginBottom: '0.5rem' }}>On-Chain & Version History ({versions.length})</h4>
                {chainInfo && (
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-gray-600)', marginBottom: '0.5rem' }}>
                    Live Contract <code>getLatest()</code>: v{chainInfo.version} · Approver{' '}
                    <span className="mono-code">{chainInfo.approver}</span>
                  </p>
                )}
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Version</th>
                        <th>IPFS CID</th>
                        <th>SHA-256</th>
                        <th>Approver</th>
                        <th>Committed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {versions.map((v) => (
                        <tr key={v.id || v.version}>
                          <td><strong>v{v.version}</strong></td>
                          <td><span className="mono-code">{v.cid}</span></td>
                          <td><span className="mono-code">{v.sha256}</span></td>
                          <td>{v.approvedBy}</td>
                          <td>{v.committedAt ? new Date(v.committedAt).toLocaleString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
