/**
 * api/transfers.js
 *
 * Title transfer & mutation endpoints (M8).
 */

import { get, post } from './client.js';

export function initiateTransfer({ recordId, buyerName, buyerAddress, sellerAddress }) {
  return post('/api/transfers', {
    recordId,
    buyerName,
    buyerAddress,
    sellerAddress,
  });
}

export function getTransfer(id) {
  return get(`/api/transfers/${encodeURIComponent(id)}`);
}

export function getTransfersForRecord(recordId) {
  return get(`/api/records/${encodeURIComponent(recordId)}/transfers`);
}

export function getPendingRegistrarTransfers() {
  return get('/api/registrar/transfers/pending');
}

export function approveTransfer(id, remarks = 'Approved by Registrar') {
  return post(`/api/registrar/transfers/${encodeURIComponent(id)}/approve`, { remarks });
}

export function rejectTransfer(id, remarks = 'Rejected by Registrar') {
  return post(`/api/registrar/transfers/${encodeURIComponent(id)}/reject`, { remarks });
}

export function cancelTransfer(id) {
  return post(`/api/transfers/${encodeURIComponent(id)}/cancel`, {});
}
