# DEMCH Electronics

Current delivery status and architecture: [development handoff](docs/DEVELOPMENT-HANDOFF.md). Executed verification: [Phase 6 QA](docs/PHASE-6-QA.md). Release requirements: [acceptance checklist](docs/ACCEPTANCE.md). Core shopping flows are implemented and tested locally; approved product assets and live commercial/integration configuration remain pending.

Phase 5 extends the working storefront/cart/checkout with versioned database models, customer and order snapshots, payment-attempt verification services, and internal-system inbox/outbox adapters. The component gallery remains at `/design-system`. External providers and the company system are still unconfigured; no data is sent externally by default.

## Run

Requires Node.js 24 and npm.

```sh
npm ci
npm run db:setup
npm run dev
```

Open `http://localhost:3000`. To verify/build:

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Development uses durable PGlite (PostgreSQL engine) in `.data/commerce`, one app process per database directory. Production requires `DATABASE_URL` pointing to PostgreSQL, `APP_ORIGIN` matching the HTTPS public origin, an explicit `npm run db:setup` migration, and then `npm start`. There is no production fallback to local files. `.env.example` documents configuration. Production credentials must be provisioned securely; do not commit them.

The seed creates exactly four categories and six products without approved prices/stock. Carts work immediately. Checkout deliberately rejects those unconfirmed products. It becomes operational only with authoritative approved prices/local inventory and an enabled offline payment method. All six payment methods are displayed; online providers remain unconfigured. See `docs/PHASE-4-COMMERCE.md` for activation and data ownership requirements.

The contact inquiry page still prepares a local email draft; it is separate from durable checkout/installation requests. Actual logo/product assets and external payment/notification/internal-system integrations remain pending.

Migration 2 preserves existing commercial/order data, adds five known brands and leaves unprovided images/variants empty. It links historical customers without merging identities and queues only new orders for future delivery. There is no background dispatch worker or public webhook/admin endpoint. Online payment verification is an internal service boundary awaiting real provider drivers; it cannot be activated with credentials or flags alone.

Run `node --experimental-strip-types tests/commerce-http.mjs` for a complete HTTP checkout against a temporary isolated database with clearly test-only price/stock fixtures. It starts/stops a hidden development server on port 3102 and never changes the real catalog. For the Phase 3 route smoke suite use `npm run dev -- --port 3100` and `node --experimental-strip-types tests/routes-smoke.mjs`; that suite expects the unapproved seed. These are HTTP checks, not browser interaction tests.

All pages remain `noindex` while business data and transaction flows are pending. Set the approved production origin, metadata/canonicals and indexing policy during launch work; no business domain is invented.

See `docs/DATABASE-MODELS.md`, `docs/PAYMENT-ARCHITECTURE.md` and `docs/INTERNAL-SYSTEM-CONTRACT.md` for Phase 5 models, boundaries and required future contracts. `docs/PHASE-4-COMMERCE.md` describes checkout activation; earlier phase documents retain the implementation history.
