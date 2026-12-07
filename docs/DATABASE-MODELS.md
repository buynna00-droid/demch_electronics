# DEMCH database models — Phase 5

## Migration and storage

Continue using PostgreSQL and parameterized SQL repositories introduced in Phase 4. PGlite remains the single-process local PostgreSQL engine; hosted PostgreSQL is required in production. No existing ORM/configuration was replaced.

`src/server/schema.ts` preserves migration 1 and runs `src/server/migrations/002-integration.ts` as migration 2. Both are transactional, versioned and guarded by the same advisory migration lock. `npm run db:setup` upgrades existing data; re-running it does not reseed or reset commercial records. The test-only target argument can initialize version 1 for upgrade tests; it is not a downgrade mechanism. Future changes require migration 3 onward.

Stop a local PGlite app before invoking a separate database CLI against the same directory. Before production migration, take a database backup and verify recovery on staging. There is no destructive down migration; rollback after writes requires a reviewed forward fix or backup recovery, not dropping new tables.

## Relationships

```mermaid
erDiagram
  categories ||--o{ products : contains
  brands o|--o{ products : identifies
  products ||--o{ product_images : illustrates
  products ||--o{ product_variants : describes
  customers ||--o{ orders : places
  orders ||--|{ order_items : snapshots
  products ||--o{ order_items : references
  orders ||--|| payments : selects
  payments ||--o{ payment_attempts : attempts
  payment_attempts ||--o{ payment_events : verifies
  orders ||--o{ integration_outbox : queues
  orders ||--o| installation_requests : requests
  customers ||--o{ service_records : receives
  service_records ||--o{ filter_replacement_schedules : maintains
```

## Model inventory

| Model/table | Ownership and important rules |
| --- | --- |
| `categories` | Exactly four approved IDs, real editable names/slugs/descriptions. No extra seed categories. |
| `brands` | Five supplied named brands, independent from categories. Unknown RO brand stays null. No fabricated brand images or countries. |
| `products` | Stable ID, slug, category/brand foreign keys, optional unique SKU, model, warranty months, active/draft/archived state. Rich descriptions, feature lists and provenance-aware promotional specifications remain JSONB `content`. |
| Product price/inventory columns | Remain in `products` to avoid redundant price/inventory tables. Integer whole-MNT regular/sale amounts; approval/provenance; effective sale interval; stock approval and explicit local authority. Unknown remains null. |
| `product_images` | Ordered source paths/URLs, Mongolian alt text, approval and provenance. No files/URLs are seeded. Repository returns approved images only; actual rendering/download/host allowlists await assets. |
| `product_variants` | Model/SKU, attributes object for capacity/color/etc., nullable price and approval. No invented variants. This phase stores variant metadata; checkout still sells base products and requires a later variant inventory/cart extension before variants can be sold. |
| `product_accessories` | Product-to-product relation, no self-reference. No unapproved accessories seeded. |
| `carts`, `cart_items` | Hashed guest owner, expiry/revision; positive bounded quantity; unique product per cart. |
| `customers` | Contact entity with no mandatory account. Historical migration creates one customer snapshot per order; new orders do the same. Never merge identities solely by phone/email. No customer portal/deduplication claim. |
| `orders` | Customer FK plus immutable historical contact/delivery snapshots, unique number, session ownership, idempotency fingerprint and integer totals. Order state remains received; payment state is separate. |
| `order_items` | Name, quantity, regular/net price, SKU, model and warranty snapshots. Old unknown SKU/model/warranty snapshots remain null rather than backfilling today's facts onto past orders. |
| `payments` | Selected method and snapshotted bank instructions, current aggregate payment status and verified transaction reference. One payment summary per order. |
| `payment_attempts` | Provider, merchant, amount/currency, unique idempotency key and provider reference. One pending attempt per order. |
| `payment_events` | Deduplicated verified provider notifications, semantic digest and settlement reference. No raw card data, tokens, signatures or callback body is retained. |
| `order_events` | Local audit events for order receipt and verified payment transitions. |
| `installation_requests` | Requested address/date/time/instructions, linked to order. Customer preference is not an appointment. |
| `service_records` | Customer/order/product relationships, actual installation date, optional filter type, service state and notes. Requested installation creates pending service rows for eligible products; actual installation date stays null. |
| `filter_replacement_schedules` | Optional confirmed interval and expected date with source reference. Cannot store a due date without a known interval/source. Nothing auto-calculates an unknown schedule. |
| `contact_inquiries` | Future durable inquiry model and status. Current contact UI still prepares an email draft; no new public inquiry endpoint is implied. |
| `integration_inbox` | Validated versioned catalog proposals awaiting review. Staging never overwrites live product data. |
| `integration_outbox` | Durable order/payment event references, delivery state, retry count, leases and frozen first-delivery payload. No automatic dispatch without a configured worker/adapter. |
| Source-reference tables | Explicit internal/external product and order mappings, unique on both sides within a named system. No mapping inferred from product names. |
| `rate_limits` | Existing durable public-form/request throttling. |

## Active application integration

`LocalCatalogSource` implements the catalog repository contract. The storefront reads relational brand/model/warranty/category fields and current approved prices from it; draft/archived products are omitted. An archived item already in a cart blocks checkout but can be removed.

Order creation adds customer, item metadata snapshots, pending service records, order event and one integration event in the same transaction as the existing order/inventory/cart writes. Failure rolls back all of them. Retried order submissions do not duplicate customers/services/events. Historical orders gain customer relationships during migration; they are not automatically queued for external delivery.

## Privacy and operational boundaries

Orders, customers, installation/service records and frozen outbox payloads contain personal information. Restrict database and worker access, encrypt backups, redact logs and agree retention/deletion policy before production. Payment callback bodies/secrets are not an audit store. Inbox image URLs are untrusted metadata: staging does not fetch them, and rendering/import must enforce approved HTTPS hosts and rights.

Catalog images/variants/accessories/contact models provide storage and read boundaries, not a new admin dashboard or public mutation API. Authorization for future staff writes and reconciliation remains a required integration contract. Protected staff flows must check identity, scopes and field ownership before calling repository services.

## Verification

On 2026-12-04, all 25 automated tests passed, including populated v1→v2 migration preservation, idempotent reruns, approved metadata filtering, immutable order snapshots, payment binding/deduplication/rollback and outbox retry/lease behavior. ESLint, TypeScript and production build passed. The isolated HTTP checkout/privacy/input-limit suite passed with migration 2 and the existing storefront routes.

The workspace's local `.data/commerce` database was upgraded to versions 1 and 2, with before/after comparison confirming that prices, sale amounts, stock and approval flags were unchanged. No production database or real provider/company API was contacted. Hosted PostgreSQL operations and browser accessibility remain unverified in this environment.
