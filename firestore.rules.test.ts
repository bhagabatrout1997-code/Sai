/**
 * Security Rules Verification Spec for SAI AIR COMPRESSOR HRMS
 * Expected outcomes for the Dirty Dozen attack payloads defined in security_spec.md.
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Identity Spoofing on Employee Create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Self-Assigned Admin Role on User Create', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow Field Injection on Task Create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Unverified Admin Email Spoof', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'PII Cross-Read on /users/{uid}/private/info', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'ID Poisoning with 150-char document ID', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Invalid Value Type on Task Update', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Terminal State Override on Leave', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Client Timestamp Tampering', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Blanket Employee List Scraping', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Malformed Employee Code', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Audit Log Mutation by Non-Admin', expected: 'PERMISSION_DENIED' },
] as const;
