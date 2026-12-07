# Phase 4 — E-commerce functionality

Phase 5 adds migration 2, richer models and fail-closed integration/payment service boundaries. See `DATABASE-MODELS.md`, `PAYMENT-ARCHITECTURE.md` and `INTERNAL-SYSTEM-CONTRACT.md`. Checkout still only offers explicitly enabled offline methods; no real online provider or external synchronization is configured.

## Implemented behavior

- Search/category/brand/price/sale/availability filters now use database catalog records. Four real category rows and six factual product rows are seeded once. Existing approved records are never overwritten by re-running migration setup.
- Product cards and details add products to a persistent guest cart. Unknown-price products may be saved for later selection; this does not reserve stock or make them purchasable. Cart supports increment/decrement, removal, subtotal, approved time-bounded sale discounts and total. Unknown money displays as unknown, never zero.
- `/checkout` collects full name, phone, optional email, region, full address, notes and payment method. Installation eligibility/requirement is per product and requires business confirmation; eligible orders can request address, date, time and instructions. Dates and all other fields are validated on both sides. Installation remains `requested`, never automatically confirmed.
- `POST /api/checkout` re-reads approved prices, current stock and cart contents. Quote mismatch, invalid or extra fields, unknown prices/stock, unsupported payment methods and rural delivery without a quote are rejected. Monetary arithmetic uses integer whole MNT (no floating-point prices); seed has no amounts. Future fractional-price sources must explicitly extend the monetary contract rather than silently round.
- A single SQL transaction locks the cart, locks product rows in stable ID order, checks idempotency, validates totals, decrements authoritative local inventory, saves order/item snapshots, payment selection, optional installation request and clears the cart. Failure rolls back all writes. An accepted order is `received` and `unpaid`.
- Private `/orders/[id]` confirmation requires the original high-entropy guest cookie. Public order number or UUID alone is insufficient. Latest order recovery is available from the same-session empty cart/checkout, including when a response was lost. Clearing cookies or expiry removes browser access; verified cross-device recovery is future work.
- No customer registration, admin dashboard, fake payment callback or notification success was introduced.

## Storage architecture and operation

The audit found no database/server configuration or Prisma dependency. This phase uses a small parameterized SQL repository instead of adding an ORM plus a second embedded backend. `src/server/db.ts` implements the same query/transaction interface with PostgreSQL (`pg`) in production and disk-backed PGlite (PostgreSQL WASM engine) for local development. This is a justified change from the proposed Prisma plan; neither an existing database nor ORM was replaced.

Local: Node 24, `npm ci`, `npm run db:setup`, `npm run dev`. `.data/commerce` is ignored by Git and must be treated as private customer data. Development auto-initializes an empty database. Only one Node process may open a PGlite directory; stop the app before running separate database tools against that directory. Tests use independent temporary directories or memory databases.

Production: configure a PostgreSQL connection using `DATABASE_URL` (including the hosting provider's TLS requirements), exact HTTPS `APP_ORIGIN`, and run `npm run db:setup` as a deployment migration before starting. Production rejects missing `DATABASE_URL`; local files are never silently used. Use managed backups, restricted database access and verified restore procedures. The runtime has no public migration or catalog-edit endpoint.

Migration 1 in `src/server/schema.ts` creates categories, products, carts/items, orders/items, payments, installation requests and persistent rate-limit buckets. Foreign keys, unique order/idempotency references, quantity/price checks and sale-window constraints are enforced. Future changes need numbered migrations, not edits to an already-applied migration. Product descriptive content is structured JSONB; commercial approval/inventory fields are relational columns. No external-system writes occur.

## Required business activation

The shipped catalog has **no approved prices or stock**. Do not copy test fixtures or old promotional prices into it. An authorized operator/data integration must supply:

1. `price_mnt`, `price_approved`, `source_reference` and `approved_at` from approved current selling prices.
2. `stock`, `stock_approved` and explicitly agreed `inventory_authority='local'`. Checkout currently supports local authority only; it must not decrement stock owned by the unknown company system. If external authority is required, implement an agreed reservation adapter before enabling sales.
3. Optional `sale_mnt`, `sale_approved`, `sale_start`, `sale_end`, all backed by a confirmed offer. Unapproved/expired/future sales are ignored.
4. `installation_eligible` and `installation_required` for each product. Unknown eligibility cannot be automatically sold as a confirmed installation service.
5. Confirmed payment operational terms before enabling an offline method. Configuration switches are deployment controls, not evidence that business approval occurred.

No public editing endpoint, assumed API, fake synchronization or unapproved CSV workaround is provided. Production catalog activation belongs to the authorized data source/operator workflow after ownership is agreed.

## Payment method behavior

| Method | Current behavior |
| --- | --- |
| QPay | Visible, disabled; official API/merchant integration pending |
| SocialPay | Visible, disabled; official API/merchant integration pending |
| Bank card | Visible, disabled; acquiring provider integration pending |
| Bank transfer | Enabled only with `ENABLE_BANK_TRANSFER=true` and complete `BANK_NAME`, `BANK_ACCOUNT`, `BANK_BENEFICIARY`; instructions snapshotted onto the unpaid order |
| Payment upon delivery | Enabled only with `ENABLE_COD=true`; order remains unpaid |
| Carepay | Separate financing choice, disabled; official financing terms/API integration pending |

The defaults disable all methods. No method is selected on the customer's behalf. Online methods cannot be activated with an environment switch alone. There is no endpoint to mark a payment paid. Official provider documentation, server-side verification, callback authentication/replay defense, reconciliation and transaction processing remain a subsequent integration phase. Staff confirmation of offline payment also needs a protected business-system workflow. Notifications remain unconfigured and none are sent.

Ulaanbaatar product delivery and applicable installation are free according to supplied policies. Rural transport charges are unknown, so rural checkout is explicitly blocked with a phone contact; no false final total or free rural delivery is promised.

## Security and retries

- Guest token: 256 random bits, HttpOnly, SameSite=Lax, Secure in production, 30-day expiry. Only its SHA-256 hash is stored. Cart and order queries scope by that session hash.
- Mutation routes require exact Origin and reject cross-site fetches, JSON content type, bounded streaming request body (16 KiB), strict Zod schemas and server-calculated amounts. GET cart requires a custom same-origin request header; there are no CORS allow rules.
- SQL queries use bound parameters; totals and inventory are never trusted from the browser. Order payload fields are length-limited. Requests cannot inject order/payment status.
- Durable minute rate limits: 600 shared cart reads/mutations per minute, 60 mutations per guest, 10 checkout attempts per guest. Shared caps intentionally avoid trusting spoofable forwarding headers. For production traffic, tune limits and add a trusted edge limiter; the shared cap can affect unrelated guests during traffic spikes.
- Idempotency key is stored in browser sessionStorage per quote (no customer fields stored there). The order stores a hash of the validated payload. Same key/same payload returns the original order; changed payload with an already-used key is rejected. Product locks plus conditional stock updates prevent overselling. No locks or reservations are taken by merely adding to cart.
- API/checkout/order responses use private no-store headers. Private routes have noindex and no-referrer. Logs do not include request bodies or customer/payment details.
- Customer data is retained in order tables, not emailed automatically. A business-approved retention/deletion policy and protected staff operations are launch prerequisites. Expired carts and stale rate-limit keys need scheduled operational cleanup after retention is agreed; they are not automatically deleted in this phase.
- Local PostgreSQL operations are serialized by the PGlite adapter. Production uses real transaction connections/row locks. Database unavailability produces a failure response, never a successful order page.

## Validation and remaining limits

Domain/database tests cover seed preservation, disk persistence across restart, mutation validation, unknown prices, sale totals/expiry, stale quotes, method gating, rural blocking, required/ineligible installation, invalid dates, same-session duplicate submits, other-session privacy, last-unit competition and full rollback after a forced database failure. Monetary fixtures exist only in isolated tests.

`tests/commerce-http.mjs` runs a hidden temporary development server against an isolated test-only database. It verifies real HTTP cookies, origin protection, validation failures, cart totals, successful durable unpaid order creation, installation requests, idempotency, private confirmation, lost-response recovery and pending-product rejection. This is an application integration test, not a payment-provider simulation.

Production PostgreSQL connection/TLS/deployment and browser interaction/accessibility have not been tested in this environment. No claim is made that payment providers, internal-system sync, staff order processing or notifications are operational. The storefront remains noindex pending approved business data and launch review.

Verified on 2026-12-04: all 14 automated domain/database tests passed; ESLint, TypeScript and production build passed. The isolated HTTP integration suite passed checkout, session/privacy, idempotency, installation, unknown-price rejection, 23 storefront/gallery URL checks, missing-route responses, strict input/content-type/16 KiB limits and durable rate limiting. Its temporary server was stopped and test database removed. The working local catalog retains unapproved prices and stock.
