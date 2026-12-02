/**
 * pages/VerifyPage.jsx
 *
 * M6 Verification Page: Upload any digital deed file to compute its SHA-256 hash
 * and compare it against the immutable LandRegistry smart contract.
 */

import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import { verifyDocument } from '../api/verify.js';

export default function VerifyPage() {
  const [searchParams] = useSearchParams();
  const [file, setFile] = useState(null);
  const [recordId, setRecordId] = useState(searchParams.get('recordId') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleVerify(e) {
    e.preventDefault();
    if (!file) {
      setError('Please select a deed file to verify.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await verifyDocument(file, recordId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="dashboard-welcome">
        <h2>Cryptographic Document Verification</h2>
        <p>Hash any deed scan (SHA-256) and compare it against the committed LandRegistry smart contract.</p>
      </div>

      <Card title="Verify Deed Integrity">
        <form className="section-stack" onSubmit={handleVerify}>
          <div className="input-group">
            <label htmlFor="verify-file" className="input-label">Select Deed Document *</label>
            <input
              id="verify-file"
              type="file"
              className="input-field"
              accept="image/*,application/pdf,.txt,text/plain"
              onChange={(e) => setFile(e.target.files[0] || null)}
              disabled={loading}
            />
            {file && (
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-gray-500)' }}>
                Selected: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)
              </span>
            )}
          </div>

          <Input
            id="verify-record-id"
            label="Record ID (Optional UUID — leave blank to auto-detect by hash)"
            type="text"
            placeholder="e.g. 280e9be3-da11-4dac-bb89-1b8137a1d5e1"
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
            disabled={loading}
          />

          <div>
            <Button type="submit" loading={loading} disabled={!file}>
              {loading ? 'Hashing & Querying Chain...' : 'Verify Against Blockchain'}
            </Button>
          </div>
        </form>

        {error && (
          <div className="alert alert-error" style={{ marginTop: '1rem' }} role="alert">
            {error}
          </div>
        )}

        {result && (
          <div className={`verify-result ${String(result.status || '').toLowerCase()}`}>
            <h3 style={{ marginBottom: '0.75rem' }}>
              {result.status === 'MATCH' && 'Identical to the Approved File'}
              {result.status === 'MISMATCH' && 'Different from the Approved File'}
              {result.status === 'NOT_FOUND' && 'No Matching Committed Record Found'}
            </h3>

            <div className="grid-2" style={{ marginBottom: '1rem', fontSize: 'var(--font-size-sm)' }}>
              <div><strong>Status:</strong> {result.status} ({result.message})</div>
              {result.recordId && <div><strong>Record ID:</strong> <span className="mono-code">{result.recordId}</span></div>}
              {result.version && <div><strong>Version:</strong> v{result.version}</div>}
              {result.approver && <div><strong>Approver:</strong> <span className="mono-code">{result.approver}</span></div>}
              {result.committedAt && <div><strong>Committed At:</strong> {new Date(result.committedAt).toLocaleString()}</div>}
              {result.cid && <div><strong>IPFS CID:</strong> <span className="mono-code">{result.cid}</span></div>}
            </div>

            <div style={{ background: '#fff', padding: '0.75rem', borderRadius: 6, border: '1px solid var(--color-gray-200)' }}>
              <div style={{ marginBottom: '0.5rem' }}>
                <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-gray-500)' }}>
                  COMPUTED FILE SHA-256
                </div>
                <div className="mono-code">{result.computedHash}</div>
              </div>
              {result.onChainHash && (
                <div>
                  <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-gray-500)' }}>
                    ON-CHAIN SMART CONTRACT SHA-256
                  </div>
                  <div className="mono-code">{result.onChainHash}</div>
                </div>
              )}
            </div>

            <div className="disclaimer-banner">
              <strong>Notice:</strong> {result.disclaimer}
            </div>
          </div>
        )}
      </Card>
    </AppLayout>
  );
}
