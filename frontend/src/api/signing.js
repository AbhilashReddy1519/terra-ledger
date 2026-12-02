/**
 * api/signing.js
 *
 * Multi-party EIP-191 signing request endpoints (M7).
 */

import { get, post } from './client.js';

export function createSigningRequest({ document, action, expectedSigner, expiryMinutes = 15 }) {
  return post('/api/signing/requests', {
    document,
    action,
    expectedSigner,
    expiryMinutes,
  });
}

export function getSigningRequest(id) {
  return get(`/api/signing/requests/${encodeURIComponent(id)}`);
}

export function submitSigningSignature(id, signature) {
  return post(`/api/signing/requests/${encodeURIComponent(id)}/submit`, { signature });
}

export function getPendingSigningRequests(address) {
  return get(`/api/signing/requests/pending?address=${encodeURIComponent(address)}`);
}
