# DEMCH Electronics — Phase 1 audit and implementation plan

Audit date: 2026-12-04. Scope: inspect the supplied workspace and plan implementation before application code is written.

## 1. Verified project state

- Workspace is empty, including hidden files. `rg --files --hidden` and PowerShell directory listing found no project files.
- No Git repository exists in this workspace or its parents.
- No applicable parent `AGENTS.md` was found.
- No framework, dependencies, lockfile, components, routes, coding conventions, database schema, API, tests, deployment configuration or environment file exists to preserve.
- No DEMCH logo, product photographs, promotional assets or GO Baikal screenshot is present.
- Available tools: Node.js 24.12.0, npm 11.6.2, Git 2.52.0. pnpm, Docker and psql were not found on PATH; this does not establish whether a remote database is available.
- The three supplied public reference URLs returned HTTP 200 and matching page titles. This was an HTTP availability check, not a visual browser review. Their content, assets and code must not be copied. Visual reference review remains part of design implementation.

There is no application to run or test yet. No application code or dependencies were installed during this audit.

## 2. Proposed stack and boundaries

Use Next.js App Router with TypeScript for server-rendered Mongolian storefront pages and server endpoints, PostgreSQL for durable commerce data, Prisma for schema/migrations/transactions, Zod for shared input schemas, and CSS modules with shared design tokens. Use npm and commit its lockfile. Select compatible current stable versions at scaffold time; do not assume the T3 Stack.

Use Lucide icons only where they communicate an action or service. Use a Cyrillic-capable locally hosted font with a verified distribution license. Test domain services with Vitest and critical customer journeys with Playwright. No authentication dependency or large administration dashboard is needed for guest shopping; authenticated business integration must use an agreed identity mechanism before exposure.

PostgreSQL connection and production hosting remain unconfigured. Provide `.env.example` with names and explanations, never credentials. Use the same database engine for development and production to avoid misleading SQLite-only verification. Development database provisioning must be documented and actually tested when available.

Suggested organization:

```text
src/app/                 Storefront routes and server route handlers
src/components/          Navigation, catalog, forms and reusable UI
src/domain/              Catalog, pricing, orders, payments, services
src/server/repositories/ Database access, server-only
src/server/adapters/     Internal system, payment and notification adapters
src/content/             Approved Mongolian editorial content
prisma/                  Schema, migrations and factual seed data
public/                  Approved logo, photographs and fonts
tests/                   Domain, database and customer journey tests
docs/                    Integration contracts and deployment instructions
```

## 3. Catalog and truthfulness rules

Store exactly four main categories as database records with stable IDs: Ус цэвэршүүлэгч, Агаар цэвэршүүлэгч, Шүүлтүүрүүд, Бусад бүтээгдэхүүнүүд. Constrain main category slots to 1–4 with uniqueness; changes to names/content come through the approved data source. Do not invent subcategories or filter products. Empty filters category has an honest empty state.

Seed six products: PURIDAY Digital, STEVOOR integrated purifier/heater, RO with storage tank, AQUA 5-stage, SAMSUNG air purifier and MACRO electric boiler. MACRO belongs to the fourth category. Brands are independent records. No extra variants or models.

Every specification records provenance and verification status. Client promotional claims remain labeled as promotional/client-provided; they are not manufacturer certification. Exact models, warranty durations, current prices and inventory stay null/unknown until approved. Zero price or zero stock must not stand in for unknown values. Keep unapproved historic promotional prices out of active storefront pricing and sorting.

Without approved current price and authoritative availability, show “Үнэ, нөөцийг лавлах” with a working inquiry action. Do not allow checkout against unknown prices or promise availability. Confirmed products support cart and checkout once data becomes available. Price filters exclude unknown prices; price sorts place them last. Discounts require approved effective dates and price values. Do not label seed order as newest or invent featured popularity, sales, ratings or review counts.

Missing photographs use a clearly labeled “Бүтээгдэхүүний зураг хүлээгдэж байна” panel, not fabricated photography. Use plain company text until the original logo is supplied; do not reconstruct its triangular mark. Testimonials remain an honest unpublished/empty section until authorized reviews arrive. Never show an empty carousel or inert control.

The requested purifier + STEVOOR bundle conflicts with describing STEVOOR as a separate instant heating device. Preserve STEVOOR as one integrated product. Bundle composition, eligibility and discount need business confirmation before an offer can be published or calculated.

## 4. Routes and customer experience

- `/`: navy aquatic editorial hero, four category links, factual product discovery, services, text brand names, conditional approved bundles/testimonials, FAQ and contact footer.
- `/products`: searchable catalog; URL query state for category, brand, approved price range, availability, discounts and sort. Desktop left sidebar; mobile accordion and filter controls.
- `/categories/[slug]`: actual category pages sharing the catalog query service.
- `/products/[slug]`: product details, provenance-aware specifications, approved gallery with zoom/keyboard navigation, quantity controls, delivery/installation/warranty information and related products by category. Gallery controls appear only when assets exist.
- `/cart`, `/checkout`: persisted guest cart and accessible validated checkout.
- `/orders/confirmation`: private confirmation after successful database commit, accessed through a secure guest session; order number alone is not authorization.
- `/orders/track`: protected tracking architecture requiring a high-entropy order access credential; add email/SMS verification only when a real delivery service is configured.
- `/services`, `/about`, `/contact`: confirmed service policies, factual company introduction and durable inquiry forms for general, installation and filter service requests.

Navigation uses Нүүр, Бүтээгдэхүүн, Үйлчилгээ, Бидний тухай, Холбоо барих and cart. Product mega-menu and mobile drawer require keyboard support, focus handling and appropriate expanded-state semantics. All visible buttons perform an action or have an explicit disabled reason.

Use the proposed navy/white/turquoise tokens, restrained radii/shadows, consistent spacing and responsive typography. Water decoration may use CSS without claiming to depict a real product. Publish the provided phones, email and Facebook only; no invented location or map.

## 5. Data design

Core relations:

- ProductCategory → Product; Brand → Product.
- Product → ProductImage, ProductSpecification, ProductVariant, ProductPrice and InventoryReference. Optional accessories through a product relation table.
- Cart → CartItem; carts use an opaque guest identifier and expiry. Cart items reference actual products/variants.
- Customer → Order; no registration requirement. Minimize retained personal data.
- Order → OrderItem, Payment, InstallationRequest and status events. Order items snapshot approved name/SKU/unit price/discount so later catalog changes do not rewrite history.
- Customer/Product/Order → ServiceRecord → FilterReplacementSchedule. Unknown replacement interval means no invented due date.
- ContactInquiry stores inquiry type, consent, contact fields and processing status.
- IntegrationOutbox and processed provider event identifiers support reliable eventual delivery and deduplication.

Use foreign keys, unique SKUs when present, positive integer quantities, nonnegative monetary values, valid sale-price bounds, unique public order numbers, unique checkout idempotency keys and unique provider transaction/event IDs. Store monetary amounts as integer minor units with currency and explicit conversion rules; never use floating point for totals. Keep source IDs and source revisions for future synchronization.

## 6. Cart, orders and installation

Persist guest carts server-side behind secure HTTP-only same-site cookies. Recompute totals and validate price/availability on the server at checkout. Reject stale or unavailable items with useful messages. Reserve inventory transactionally only where this application is the agreed stock authority; a future external authority must confirm stock/reservation before acceptance. Do not decrement external stock speculatively.

Collect name, phone, optional email, delivery region/address, notes, supported payment method and optional installation details/date/time preferences. Validate length, format and quantities on the server and client. Ulaanbaatar delivery and applicable installation are free according to supplied policies. Rural transport charges are unknown: quote them explicitly before presenting a final payable total.

Order creation uses one transaction with a unique number and immutable item snapshots. Retry with the same idempotency key returns the existing result. Only show “received” after persistence succeeds. Separate order status, payment status and installation status. Installation starts as requested, never confirmed automatically. A database write is not a payment or notification confirmation.

## 7. Payments and notifications

Define a server-only PaymentProvider contract with capabilities, create-payment, verify-status, process-callback and cancellation operations. Unsupported operations explicitly report unavailable. Provider adapters remain unconfigured until official documentation, merchant onboarding and credentials are available.

Show QPay, SocialPay, bank card, bank transfer, payment upon delivery and Carepay in payment selection with honest configuration states. Unconfigured methods cannot initiate checkout/payment. Carepay remains a financing method; advertised four installments/no down payment require approved eligibility/terms before activation. Bank transfer needs confirmed bank/account/beneficiary instructions. Delivery payment needs confirmed operational eligibility before enabling it.

Webhook verification follows each provider's official signature/authentication/replay requirements. Check server-side amount, currency, merchant and order reference; deduplicate events and enforce allowed status transitions. Redirects and button clicks never mark an order paid. Store provider references, not card details. Notification adapters send only through configured services and record actual results. An outbox supports retries without sending duplicate messages.

## 8. Existing business system integration contract

Use CatalogSource, InventoryGateway and OrderSink interfaces with a local database implementation, an explicit unconfigured external adapter and ownership settings. Never invent external URLs or pretend synchronization has occurred. Local seed data is provisional and not live stock/pricing.

Obtain before connecting:

1. System owner, API availability, official documentation, sandbox and allowed operations.
2. Authentication scheme, scopes, secret rotation, network restrictions and request limits.
3. Product/category/brand/variant IDs, price currency/tax semantics, approval flags, image rights/URLs, stock meaning and timestamps.
4. Order and customer payloads, required fields, installation requests and acceptance/rejection semantics.
5. Payment status ownership, transaction mapping, refund/cancellation behavior and reconciliation responsibilities.
6. Pagination, incremental cursor/version semantics, webhook signatures, retry/idempotency guarantees and conflict rules.
7. Privacy, retention, deletion, audit and data-residency requirements.

Default to no external writes. Use versioned inbound validation and explicit field ownership before any two-way synchronization. If no API exists, propose reviewed CSV import/export or a vendor-supported bridge; do not implement screen scraping or an automatic file workaround without agreement.

## 9. Security, accessibility and performance

Keep secrets server-only; validate inputs and constrain body sizes. Use parameterized ORM access, output escaping, origin/CSRF checks for mutations and durable shared rate limits for public forms, order lookup and checkout. Protected business operations require authenticated authorization; do not expose an unauthenticated seed/import route.

Keep customer/order pages private and non-indexable, prohibit public caching of private responses, redact PII/secrets in logs, use TLS and document backup/restore and retention. Use safe security headers and a CSP compatible with actual providers. Guest order numbers must never reveal personal data by enumeration.

Target WCAG 2.2 AA: contrast, focus visibility, labels, error summaries, reduced motion and keyboard operation. Set `lang="mn"`, Mongolian metadata, canonical URLs, sitemap and Open Graph defaults. Emit Product structured data only with factual fields; omit offers/ratings until supported. Use responsive image dimensions, lazy loading below the fold and careful hero loading.

## 10. Implementation sequence and acceptance gates

1. **Foundation:** scaffold compatible dependencies, Git, environment example, design tokens, migrations and four-category/six-product seed. Gate: clean install, typecheck, lint, migration and build on a documented database setup.
2. **Catalog and storefront:** implement repository-backed routes, navigation, search/filters, details, homepage and factual service/contact content. Gate: four categories only; correct STEVOOR/MACRO classification; no fabricated prices/assets/specifications; mobile and keyboard usability.
3. **Durable customer workflows:** implement cart, inquiries, server-side checkout, order snapshots, installation requests and private confirmations. Gate: database tests verify persistence, tamper rejection, unknown-price blocking, stale-stock handling, idempotency and unauthorized access denial. Approved test fixtures stay separate from production catalog data.
4. **Provider and internal-system boundaries:** implement explicit pending adapters, outbox, contracts and service schedule structures. Enable real providers only after official credentials/docs and successful sandbox verification. Gate: unsigned/replayed/wrong-amount callbacks cannot pay an order; duplicate events do not duplicate processing.
5. **Content and launch:** integrate original approved assets, approved catalog prices/stock/warranties, confirmed bundle terms, policies and any real testimonials; finish SEO and accessibility. Gate: representative mobile/tablet/desktop journeys, failure/retry cases, deployment/database backup checks and a real end-to-end order/payment check through an authorized provider test environment.

Do not represent foundation or pending integrations as a production-ready shop. Unknown business inputs do not prevent implementing the architecture, catalog browsing or durable inquiries, but they prevent activating unsupported sales/payment claims.

## 11. Inputs still required

- Original DEMCH logo and product images/posters with product mappings; GO Baikal reference screenshot.
- Current approved MNT prices, stock authority and inventory, exact model/SKU, warranty and installation eligibility per product.
- Actual filter SKUs and schedules; variants/accessories only where genuinely sold.
- Bundle composition/discount terms, approved Carepay terms and any authorized testimonials.
- Rural transport quote process, installation confirmation workflow, returns/cancellation/privacy terms and business identity information required for launch.
- Official payment provider documentation and secure credential provisioning; bank transfer details; delivery-payment policy.
- Internal system contract details listed above; production hosting/database and notification service choices.

No secrets should be submitted in ordinary chat or committed to the repository.
