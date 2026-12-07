# DEMCH development handoff

## Architecture summary

1. **Existing structure:** Next.js 16.5 App Router, React, TypeScript, CSS modules, Noto Sans and Lucide. Routes live in `src/app`, reusable UI in `src/components`, business types/validation in `src/domain`, repositories and services in `src/server`. Preserve the configured stack.
2. **Architecture:** server-rendered catalog plus client shopping interactions; server-side validation, authoritative prices and transactional order writes; modular catalog, payment and company-system boundaries. No separate large admin dashboard.
3. **Pages:** home, catalog, exactly four categories, six product details, service overview and four service details, about, contact, cart, checkout and private order confirmation. `/design-system` documents shared components.
4. **Database:** PostgreSQL in production, durable single-process PGlite locally. Versioned migrations cover catalog/brands/images/variants, carts, customers/orders/items, payments/events, installation/service/filter schedules and integration inbox/outbox. See `DATABASE-MODELS.md`.
5. **Integration dependencies:** production PostgreSQL/origin, actual payment provider drivers and credentials, company-system API/authentication/data ownership agreement, notification service, approved bank details or explicitly enabled COD. See `PAYMENT-ARCHITECTURE.md` and `INTERNAL-SYSTEM-CONTRACT.md`.
6. **Missing business information:** original DEMCH logo, approved images for all six products, current prices/stock, exact models/specifications and per-product warranty, confirmed offers and provider arrangements. Unknown values remain unknown; no guessed addresses, reviews, credentials or endpoints.

## Staged delivery

Audit and design-system work preceded storefront implementation, followed by shopping functionality, database/integration boundaries and isolated QA. Continue from this implementation rather than regenerating the project. Acceptance is tracked in `ACCEPTANCE.md` and is still **not complete** because real product imagery and live commercial configuration are missing.

The design combines navy/aqua, Mongolian typography, responsive category discovery, service information and actual persisted cart/order flows. Installation requests are stored with orders as preferences awaiting staff confirmation. After-sales data models exist; automatic reminders and employee workflows are not connected to a live company system.

## Executed verification

Phase 6: 25 automated tests, 39 grouped browser checks, four supplemental browser checks, isolated HTTP tests, build and lint passed. See `PHASE-6-QA.md` for exact scope and limitations.

Final-instructions follow-up, 2026-12-04: started the existing production build on localhost:3105 with a fresh in-memory QA database and ran `tests/acceptance-qa.mjs`. Five additional grouped checks passed:

- Contact required-field validation, email-draft generation and invalidation on edit; no email sent.
- Homepage FAQ and product detail accordions open and close.
- Design-system quantity and input-validation controls.
- Mobile category accordion and automatic modal closure at desktop breakpoint.
- Normal-route browser console audit: zero `console.error` events and zero uncaught exceptions across 22 public routes.

Evidence: `artifacts/qa/acceptance-results.json`. This follow-up changed test/documentation files only; no new application build was necessary. The shared preview failed twice to produce screenshot frames, so Playwright Chromium performed the checks. QA server and preview tab were stopped/closed afterwards.

## Remaining work

Render the approved logo/product imagery and finish gallery/zoom acceptance when assets arrive; load approved commercial data through the agreed source; configure an approved order/payment path; connect authorized company/notification services; verify final accessibility and deployment behavior. No live-payment, actual-device, production-load or full WCAG certification is claimed.

For local operation use the README commands. The QA harness uses isolated fixture prices only and must never be treated as the business catalog.
