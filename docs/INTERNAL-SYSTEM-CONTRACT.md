# Internal business system integration contract — proposed version 1

## Current state

The company's system type, API, authentication and payloads are unknown. No ERP/POS/CRM assumption, URL, credential, synchronization schedule or transport is invented. `internalSystem()` returns an unconfigured adapter with all external capabilities disabled. Calling it fails explicitly before any network request. The storefront uses `LocalCatalogSource` for approved local data.

These are application-side TypeScript/validation contracts, not representations of an existing company API. A future adapter must translate the actual vendor contract into these shapes after agreement.

## Boundaries

- `CatalogSource` (`src/server/repositories/catalog.ts`): local products/categories/approved images/approved variant metadata. Does not publish unapproved pricing or infer model numbers.
- `InternalSystemAdapter` (`src/server/integration/contracts.ts`): named system, explicit capabilities, `readCatalog(cursor)` and `deliverOrder(envelope)`.
- `InventoryGateway`: proposed external `reserve`/`release` interface with stable idempotency keys and reservation reference/expiry. Default implementation throws. Current checkout still requires local stock authority; a populated external stock field cannot silently activate external selling.
- `stageCatalogBatch`: strict Zod validation, 1,000 products and 2 MB maximum, semantic digest and `(system,batchId)` deduplication. Reusing an identifier for different content fails. Stores proposals as `awaiting_review` and **does not apply them**.
- `deliverNextEvent`: explicit future worker operation, not a scheduled task or public route. No worker runs by default.

## Proposed inbound catalog shape

The exact executable schema is `catalogBatchSchema` in `contracts.ts`.

| Field | Meaning |
| --- | --- |
| `version` | Literal 1; incompatible versions rejected |
| `batchId`, `cursor` | Stable source batch identity and opaque next cursor; cursor can be null |
| Product `externalId`, `sourceVersion` | Immutable source key plus version/change token; never derive from name |
| `localProductId` | Explicit mapping if already known; null for an unreviewed new proposal |
| `categoryId` | One of water, air, filters, other; vendor categories must be mapped deliberately |
| Name/brand/model/SKU/description | Source content; unknown model/SKU remains null |
| Specifications | Name/value with explicit client-promotional or manufacturer-verified provenance; vendor evidence requirements must be agreed |
| `priceMnt`, `saleMnt`, `stock` | Nonnegative integer MNT/count or null; no currency conversion, zero substitution or Korean-price reuse |
| Approval flags and sale dates | Source claims, not automatic DEMCH approval. Invalid approved price/sale structures are rejected |
| `inventoryAuthority` | unconfirmed/local/external; unknown source authority never authorizes local stock writes |
| `images` | Approved-claim HTTPS URL/alt/source metadata; no fetching or publishing during staging |
| `sourceReference`, `status` | Evidence reference and draft/active/archived proposal |

Field-level approval/conflict resolution is deliberately not implemented without an agreed authoritative source. Before adding an apply operation, specify ownership of description, image, price, sale, stock, status, model and warranty independently; reject stale versions, validate mappings and preserve prior values/audit history. Do not treat a catalog feed's stock number as permission to overwrite the internal system.

## Proposed outbound order shape

`OrderEnvelope` includes version 1, event ID/type and order ID/number/currency/total/payment status/method. It includes the order's historical contact/delivery/notes, item name/SKU/model/quantity/net-price snapshots and requested installation details. It excludes guest tokens/hashes, browser idempotency keys, payment credentials and card details.

The receiver must return `accepted: true`, the matching event ID and a stable external order ID **after actual durable acceptance**. A generic HTTP 200 without that acknowledgement is not enough. Repeated event IDs must return the same external order ID without creating duplicate orders. Mapping conflicts fail rather than overwrite existing mappings. No transport URL or authentication header is specified until actual API documentation is supplied.

## Delivery semantics and recovery

- New order creation transactionally enqueues one `order.created` event. Verified payment transitions enqueue `payment.updated`. No historical order backfill is automatic.
- Worker claims with a database lock and a two-minute lease, then releases the transaction before invoking the adapter. Adapters must use network timeouts shorter than the lease; long operations need a reviewed lease-renewal design before activation.
- Event payload is a snapshot of the order at the first delivery attempt; it is then frozen and canonically serialized for every retry. Thus an event signals that an order/current payment projection is available; it is not a historical snapshot of every prior state transition. The local `order_events` table is the historical audit log.
- Only a matching acknowledgement marks delivered. A timeout/crash may occur after remote acceptance: delivery is **at least once**, so remote idempotency is mandatory. Local code cannot promise exactly-once external side effects.
- Errors retry after one minute, up to five attempts. Expired leases can be reclaimed; an expired fifth attempt moves to failed. Late workers cannot acknowledge a lease owned by a newer worker. Error codes are generic to avoid storing external PII/secrets.
- Payment events are not dispatched before an order mapping exists for that system. Adapter capability flags must expressly permit payment export.
- Failed events need an authorized operator to investigate and requeue; no automatic deletion, destination switching or unbounded retry is implemented. Destination replacement requires a deliberate data-transfer/backfill plan; a delivered event is not automatically sent to a different system.
- A worker must be disabled until API terms, authentication, customer-data disclosure, network controls and data retention are agreed. No customer data was sent externally in this phase.

## Information required from DEMCH/system owner

1. Owner/contact and official API availability/docs, sandbox, read/write operations and versioning.
2. Authentication scheme, scopes, secret storage/rotation, IP restrictions, rate limits and error/retry semantics.
3. Product/category/brand/variant IDs, model/SKU rules, prices/currency/tax units, approval evidence, sale windows, stock definitions and update timestamps.
4. Image rights and trusted asset hosts; source-specific provenance and spec verification evidence.
5. Field ownership/conflict rules; authoritative stock reservation/expiry/release behavior. A reservation must be confirmed before external-stock checkout can accept an order.
6. Order acceptance/rejection, cancellation, refunds, customer identity mapping, installation approval and service records.
7. Pagination/incremental cursors, idempotency, webhook authentication, replay windows and acknowledgement guarantees.
8. Payment-state authority, reconciliation, settlement references and who can mark offline payments paid.
9. Privacy/retention/deletion, audit access, backup/restore and approved deployment infrastructure.

If no API exists, discuss reviewed CSV import/export, a vendor-supported bridge, or a controlled staff workflow. None is automatically implemented; no scraping, direct edits to the company's database or fake synchronization is authorized by the presence of these adapter interfaces.
