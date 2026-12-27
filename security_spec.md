# Security Specification — Portfolio Firestore Rules

## 1. Data Invariants

1. Public visitors can only read the single published portfolio snapshot `/portfolio_public/main` (`get` only; `list` denied).
2. Unpublished drafts in `/portfolio_drafts/main` are readable and writable exclusively by verified administrators.
3. Visitor contact submissions in `/contact_inquiries/{inquiryId}` contain PII (`name`, `email`, `message`). Public callers may `create` strictly validated documents starting in `status: "new"` with `createdAt == request.time`, but only verified administrators may `get`, `list`, `update`, or `delete` them.
4. No client may create or modify `/admins/{uid}` documents (prevents self-assigned admin escalation).
5. Admin identity checks require BOTH `request.auth != null` AND either an `/admins/{uid}` marker doc OR the bootstrapped runtime admin email with `request.auth.token.email_verified == true`.
6. Every single-document ID path variable passes `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, max length 128).
7. Every write operation validates strict key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), types, and size boundaries.

## 2. The "Dirty Dozen" Attack Payloads

1. **Unverified Admin Email Spoof:** Sign in with `email: "kumarapdeepak16@gmail.com"`, `email_verified: false` → write `/portfolio_public/main` → `PERMISSION_DENIED`.
2. **Self-Assigned Admin Escalation:** Signed-in non-admin writes `/admins/{uid}` with `{ role: "admin" }` → `PERMISSION_DENIED`.
3. **Draft Portfolio Leak:** Anonymous visitor calls `get` on `/portfolio_drafts/main` → `PERMISSION_DENIED`.
4. **Contact Inquiry PII Scraping:** Anonymous or non-admin signed-in user calls `list` or `get` on `/contact_inquiries` → `PERMISSION_DENIED`.
5. **Shadow Field Injection on Contact Form:** Public `create` on `/contact_inquiries/inq1` with extra key `{ isAdmin: true }` → `PERMISSION_DENIED`.
6. **Status Shortcutting on Contact Form:** Public `create` on `/contact_inquiries/inq2` with `{ status: "archived" }` → `PERMISSION_DENIED`.
7. **Forged Timestamp on Contact Form:** Public `create` on `/contact_inquiries/inq3` with client-supplied `createdAt` not matching `request.time` → `PERMISSION_DENIED`.
8. **Oversized Denial-of-Wallet Message:** Public `create` on `/contact_inquiries/inq4` with 100 KB `message` string → `PERMISSION_DENIED`.
9. **ID Poisoning:** Public `create` on `/contact_inquiries/<invalid chars / >128 chars>` → `PERMISSION_DENIED`.
10. **Invalid Email Format:** Public `create` on `/contact_inquiries/inq5` with `email: "not-an-email"` → `PERMISSION_DENIED`.
11. **UpdatedBy Identity Spoofing:** Admin writes `/portfolio_drafts/main` with `updatedBy: "someone-else"` → `PERMISSION_DENIED`.
12. **Public Collection Enumeration:** Anonymous visitor calls `list` on `/portfolio_public` → `PERMISSION_DENIED`.
