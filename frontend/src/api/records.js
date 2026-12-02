/**
 * api/records.js
 *
 * API client for land records, OCR field corrections, officer review,
 * encrypted IPFS storage verification/download, chain queries, and version history.
 */

import { get, post, put } from './client.js';

const SESSION_KEY = 'tl_session';
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

function getToken() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw)?.token ?? null : null;
  } catch {
    return null;
  }
}

export function uploadRecord(file) {
  const formData = new FormData();
  formData.append('file', file);
  return post('/api/records', formData);
}

export function listRecords(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return get(`/api/records${query}`);
}

export function getRecord(id) {
  return get(`/api/records/${encodeURIComponent(id)}`);
}

export function updateRecordFields(id, fields) {
  return put(`/api/records/${encodeURIComponent(id)}/fields`, { fields });
}

export function approveRecord(id, remarks = '') {
  return post(`/api/records/${encodeURIComponent(id)}/approve`, { remarks });
}

export function rejectRecord(id, remarks = '') {
  return post(`/api/records/${encodeURIComponent(id)}/reject`, { remarks });
}

export function getRecordAudit(id) {
  return get(`/api/records/${encodeURIComponent(id)}/audit`);
}

export function verifyRecordStorage(id) {
  return get(`/api/records/${encodeURIComponent(id)}/verify-storage`);
}

export function triggerReconcile() {
  return post('/api/records/reconcile', {});
}

export function getChainRecord(id) {
  return get(`/api/records/${encodeURIComponent(id)}/chain`);
}

export function getRecordVersions(id) {
  return get(`/api/records/${encodeURIComponent(id)}/versions`);
}

export function getChainRecordVersion(id, versionNumber) {
  return get(`/api/records/${encodeURIComponent(id)}/chain/versions/${versionNumber}`);
}

export async function downloadDecryptedRecord(id, fallbackFilename = 'deed-document') {
  const token = getToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}/api/records/${encodeURIComponent(id)}/download`, {
    method: 'GET',
    headers,
  });

  if (!res.ok) {
    throw new Error(`Download failed (HTTP ${res.status})`);
  }

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="([^"]+)"/);
  const filename = match ? match[1] : fallbackFilename;

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
