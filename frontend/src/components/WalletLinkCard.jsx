/**
 * components/WalletLinkCard.jsx
 *
 * M1 Wallet Linking & Challenge-Signature Verification.
 * Supports MetaMask (window.ethereum) and local browser-memory dev wallets.
 */

import { useState } from 'react';
import Card from './Card.jsx';
import Button from './Button.jsx';
import Input from './Input.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getWalletChallenge } from '../api/auth.js';
import {
  hasBrowserWallet,
  signWithBrowserWallet,
  signWithPrivateKey,
  createRandomDevWallet,
} from '../utils/wallet.js';

export default function WalletLinkCard({ onDevWalletReady }) {
  const { walletAddress, linkWallet } = useAuth();
  const [devPrivateKey, setDevPrivateKey] = useState(
    () => sessionStorage.getItem('tl_dev_pk') || ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleLinkWithMetaMask() {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const challenge = await getWalletChallenge();
      const { address, signature } = await signWithBrowserWallet(challenge.message);
      await linkWallet({ nonce: challenge.nonce, signature });
      setSuccess(`Wallet ${address} linked and verified via EIP-191 signature.`);
    } catch (err) {
      setError(err.message || 'Failed to link browser wallet.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLinkWithDevKey(keyOverride) {
    const keyToUse = keyOverride ?? devPrivateKey;
    if (!keyToUse.trim()) {
      setError('Enter or generate a dev private key first.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const challenge = await getWalletChallenge();
      const { address, signature } = await signWithPrivateKey(keyToUse, challenge.message);
      await linkWallet({ nonce: challenge.nonce, signature });
      sessionStorage.setItem('tl_dev_pk', keyToUse.trim());
      if (onDevWalletReady) onDevWalletReady(keyToUse.trim(), address);
      setSuccess(`Dev wallet ${address} linked and verified via EIP-191 signature.`);
    } catch (err) {
      setError(err.message || 'Failed to verify dev wallet signature.');
    } finally {
      setLoading(false);
    }
  }

  function handleGenerateDevWallet() {
    const { privateKey } = createRandomDevWallet();
    setDevPrivateKey(privateKey);
    sessionStorage.setItem('tl_dev_pk', privateKey);
    handleLinkWithDevKey(privateKey);
  }

  return (
    <Card title="Wallet Identity (EIP-191)">
      <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-gray-600)', marginBottom: '0.75rem' }}>
        Linked Wallet:{' '}
        {walletAddress ? (
          <span className="mono-code">{walletAddress}</span>
        ) : (
          <strong>Not linked yet</strong>
        )}
      </p>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '0.75rem' }} role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" style={{ marginBottom: '0.75rem' }}>
          {success}
        </div>
      )}

      <div className="action-row" style={{ marginBottom: '0.75rem' }}>
        {hasBrowserWallet() && (
          <Button onClick={handleLinkWithMetaMask} loading={loading} size="sm">
            Link MetaMask Wallet
          </Button>
        )}
        <Button onClick={handleGenerateDevWallet} loading={loading} variant="ghost" size="sm">
          Generate & Link Dev Wallet
        </Button>
      </div>

      <div className="action-row">
        <div style={{ flex: '1 1 260px' }}>
          <Input
            id="dev-pk"
            label="Or paste local dev private key (stays in browser memory only)"
            type="password"
            placeholder="0x..."
            value={devPrivateKey}
            onChange={(e) => {
              setDevPrivateKey(e.target.value);
              sessionStorage.setItem('tl_dev_pk', e.target.value);
            }}
            disabled={loading}
          />
        </div>
        <Button
          onClick={() => handleLinkWithDevKey()}
          loading={loading}
          variant="ghost"
          size="sm"
          style={{ marginTop: '1.35rem' }}
        >
          Sign Challenge & Link
        </Button>
      </div>

      <div className="disclaimer-banner">
        <strong>Notice:</strong> Private keys never leave your browser. A wallet signature proves control of a cryptographic key, not legal property ownership.
      </div>
    </Card>
  );
}
