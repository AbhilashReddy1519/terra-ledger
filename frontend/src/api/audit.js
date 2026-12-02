/**
 * api/audit.js
 *
 * System-wide audit log endpoint (OFFICER / ADMIN).
 */

import { get } from './client.js';

export function getAllAuditEvents() {
  return get('/api/audit-events');
}
