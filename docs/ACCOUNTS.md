# Customer accounts

See CHECKOUT-FLOW.md for the current drawer, registration fields, delivery preferences and receipt/email integration status.

Current behavior supersedes the earlier guest-checkout descriptions in PHASE-4-COMMERCE.md and DESIGN-REFRESH.md.

- Browsing and the cart remain available without signing in. Contact, advice and service inquiries remain public.
- `/checkout` presents registration by default, with a login option for existing customers. A successful registration creates the account and signs in before showing checkout. It does not create an order or imply payment success.
- `/api/checkout` independently checks the database-backed account session before reading the cart or creating an order; a guest receives HTTP 401.
- `/account` provides login/registration, logout and the most recent 50 account orders. Registration uses name, phone, email and a 12–128 character password. Order contact details remain separate historical snapshots.
- New storefront orders receive `orders.account_id` from the server session, never from the browser payload. Returning customers can view their account orders on another device. Knowing the order UUID or possessing the old cart cookie does not grant access to an account-owned order.
- Pre-migration orders are not auto-claimed by email/phone: they retain their original browser ownership. The internal commerce service still supports null account IDs for legacy/test callers; the public storefront API always requires an account.
- Future payment-start/cancellation endpoints must pass the server-authenticated account ID to the payment service. Account-owned orders cannot be paid or cancelled using the old cart session alone; legacy orders retain session-based checks.

## Storage and security

Run `npm run db:setup` against the deployment database before deploying. Migration 005 adds `accounts`, `account_sessions`, and an indexed nullable order account relation without changing old orders or catalog approvals. Development applies it automatically using the existing database connection.

Passwords use asynchronous scrypt (N=32768, r=8, p=1) with a fresh 16-byte salt and a 64-byte derived key, compared in constant time. Passwords and session tokens are never returned by account APIs or logged. Database sessions store only SHA-256 token hashes. Random 32-byte session cookies are HttpOnly, SameSite=Lax, Secure in production, and expire after 30 days. Login rotates the current session; logout revokes it in the database. Sessions are not stored in localStorage.

Account mutations require the configured same-origin request and use existing input size limits and durable rate limiting (40 attempts/minute shared, 5/minute per normalized email hash). Set `APP_ORIGIN` correctly in production and use HTTPS. Shared limits may need tuning and a trusted edge limiter at higher traffic.

## Pending integrations

Email delivery is not configured. Email ownership is **not verified** and the site does not claim verification. No password-reset email, email OTP, phone OTP, social login or automatic historical-order linking is implemented. Connecting a verified email/reset provider is a separate requirement; do not recover access based on an unverified email alone. The interface links to general support without promising automatic recovery.

Payment enablement, approved prices/stock and installation confirmation checks remain unchanged. The production database and company privacy policy still require the previously documented business configuration.

## Validation

`tests/accounts.test.mjs` verifies password hashing, normalization, duplicate registration, invalid credentials, token rotation/expiry, cross-device ownership, guest/other-account denial, and idempotent order retry ownership using an isolated in-memory database and test-only offers.

Live browser validation exercised registration, login, logout, HttpOnly cookie flags, origin rejection, unauthorized checkout, mobile account layout and public contact access. It created a local QA account using an `@example.test` address, not a business customer or real order. No email was sent. Real order creation is tested only with approved test fixtures; production catalog stock/payment approvals are not fabricated.
