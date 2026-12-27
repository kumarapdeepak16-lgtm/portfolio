// Reference security test specification for the Dirty Dozen payloads in security_spec.md.
// Run with @firebase/rules-unit-testing against the Firebase Local Emulator Suite when desired.

export const DIRTY_DOZEN_EXPECTATIONS = [
  { id: 1, name: 'Unverified admin email spoof on portfolio_public/main', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Self-assigned admin escalation on admins/{uid}', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Draft portfolio read on portfolio_drafts/main by visitor', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Contact inquiries list/get by non-admin', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow field injection (isAdmin: true) on contact_inquiries', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Status shortcutting (status: archived) on contact_inquiries create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Forged client createdAt timestamp on contact_inquiries', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Oversized 100KB message string on contact_inquiries', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Path ID poisoning (>128 chars or invalid regex)', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Invalid email format on contact_inquiries', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'updatedBy UID spoofing on portfolio_drafts/main', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Collection list enumeration on portfolio_public', expected: 'PERMISSION_DENIED' },
] as const;
