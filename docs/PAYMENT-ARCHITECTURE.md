# Payment architecture — Phase 5

## Boundaries and activation

`PaymentGateway` defines create-payment, verify-notification and request-cancellation operations for QPay, SocialPay, bank card and Carepay. `paymentGateway()` currently returns only unconfigured implementations. All fail before initiating a transaction; environment flags cannot enable an online provider. No provider URLs, credentials or signatures were invented. There are no public payment-initiation or webhook routes yet.

Bank transfer and delivery payment continue to use Phase 4's explicit operational settings and remain unpaid after order creation. Carepay stays a financing provider, not a card alias. Offline payment verification needs an authenticated staff/internal-system workflow; this phase does not expose a “mark paid” endpoint.

`beginPayment`, `processPaymentNotification` and `requestPaymentCancellation` are server service boundaries ready for a real reviewed adapter. Current checkout intentionally still accepts only enabled offline methods, so online activation also needs checkout/UI/provider wiring and sandbox validation. Test adapters exist only in the isolated test suite and are never registered in application code.

## Initiation

1. Verify the configured provider/merchant and the guest's ownership of the order.
2. Lock the order and match its selected method. Snapshot server-calculated amount/currency; do not accept those values from the customer.
3. Save an attempt with a stable idempotency key and mark payment pending. Enforce one pending attempt per order and reject attempts on paid orders.
4. Call the provider outside the DB transaction with the same idempotency key on retry.
5. Save the provider reference; conflicting references for the same key fail. A timeout is ambiguous and leaves the attempt pending for retry/reconciliation, not failed or paid.

Before a driver is declared configured, its provider must support or safely implement idempotent initiation/recovery. Credential presence alone is insufficient. Driver-produced checkout URLs/QR instructions and their safe rendering need provider-specific implementation; the current contract does not fabricate payment actions.

## Verified status handling

The gateway must authenticate the raw notification using official signature/auth rules, enforce a replay window and verify authoritative server-side transaction status as specified by that provider. Only then may it return the strictly validated normalized event. A `verified: true` flag from a client is never an input path.

The core validates provider, merchant, attempt ID, provider reference, exact amount and MNT currency against stored order/attempt data. It requires a settlement transaction reference for paid events and locks the order before the attempt to avoid conflicting settlements.

Event IDs are unique per provider; reusing one with changed normalized content fails. Repeated settlement references for the same attempt are idempotent even if the provider sends another event ID. A transaction cannot settle another attempt. The update of attempt, payment summary, order payment state, local audit event and integration outbox is atomic.

Allowed automated state transitions are pending → paid/failed/cancelled. Same-state verified repeats have no repeated business effects. Contradictory terminal events, late settlement after cancellation/failure, a second settlement transaction or an already-paid order require explicit reconciliation; they do not silently downgrade or overwrite the recorded state. Provider retry/acknowledgement behavior for such conflicts must be defined before exposing webhooks. Raw notification bodies are not persisted; normalized identifiers/digests are retained.

## Cancellation and failures

A cancellation call requires ownership, matching provider/merchant, pending state and an existing provider reference. It requests cancellation remotely but keeps the local state pending until a verified notification/status result confirms the outcome. Paid payments require a separate refund workflow; no refund is simulated. Order cancellation/inventory release is a separate business decision and is not triggered by a payment failure/cancellation.

There is deliberately no fake HMAC format, callback URL or “success” endpoint. Actual provider routing, callback content limits, authentication, status-query APIs, retries/timeouts, settlement reconciliation and operational alerts must follow supplied official documentation.

## Required provider contract

- Official docs, merchant identity, supported currencies/amount units and sandbox credentials through secure provisioning.
- Initiation idempotency semantics, provider reference mapping, redirects/QR/mobile-app actions, failure/retry behavior.
- Signature/authentication and raw-body requirements, clock tolerance, event IDs, status-query verification and replay defense.
- Cancellation, refund and disputed/late-payment semantics; reconciliation export and settlement references.
- Carepay-specific application/eligibility/terms, installment approval and financing cancellation behavior.
- Authenticated staff confirmation for bank transfer/delivery payment, with audit identity and evidence.

Never log or store card numbers, CVV, secrets or authentication headers. Tests exercise normalized behavior using clearly test-only adapters; they do not establish that any real provider integration is working.
