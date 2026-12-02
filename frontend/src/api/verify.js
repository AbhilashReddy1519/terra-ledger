/**
 * api/verify.js
 *
 * Calls POST /api/verify to compute SHA-256 and compare against on-chain LandRegistry.
 */

import { post } from './client.js';

export function verifyDocument(file, recordId = '') {
  const formData = new FormData();
  formData.append('file', file);
  if (recordId && recordId.trim()) {
    formData.append('recordId', recordId.trim());
  }
  return post('/api/verify', formData);
}
