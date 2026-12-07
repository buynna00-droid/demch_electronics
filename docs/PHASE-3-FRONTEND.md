# Phase 3 — Core frontend

Historical phase record. Phase 4 now provides database-backed catalog/cart/order functionality; see `PHASE-4-COMMERCE.md` for current behavior and remaining business activation requirements.

## Delivered routes

- `/`: original navy/aqua hero, exactly four category cards, product discovery, service benefits/process, brand navigation, pending bundle/Carepay information, honest testimonial empty state and policy-based FAQs.
- `/products`: GET-based search and filters. Query keys: `q`, `brand`, `category`, `sort`, `availability`, `min`, `max`, `sale`. Form state survives reloads and URLs can be shared. Price filters exclude unknown prices; price sorts put unknowns last. No undated product is presented as new.
- `/categories/water-purifiers`, `/categories/air-purifiers`, `/categories/filters`, `/categories/other-products`: same listing service, fixed category scope, active sidebar and mobile accordion. The filters category is deliberately empty until real filter SKUs are supplied.
- Six `/products/[slug]` routes: complete supplied descriptions, explicitly attributed promotional specifications, features, filter/installation/warranty information, real inquiry links and related products by category. STEVOOR remains one integrated product and MACRO is in Other Products.
- `/services`: service overview.
- `/services/delivery`, `/services/installation`, `/services/filter-replacement`, `/services/warranty`: confirmed policies, service steps and contextual contact links.
- `/about`: factual company introduction without invented history, certifications or statistics.
- `/contact`: supplied phone/email/Facebook plus client-side email draft builder. Product and service inquiry links preselect context. The form validates locally and previews text; it does not save or send a request. The visitor explicitly opens their mail app and sends the email. Editing invalidates an already prepared draft.
- `/design-system`: preserved Phase 2 gallery, separate from the shared storefront shell.

Shared storefront header/footer link to actual routes. Navigation has keyboard-operable desktop dropdown and modal mobile drawer. Internal links use Next Link. Cart remains a noninteractive pending label because commerce flows are not yet implemented. Error/404 pages give working recovery links.

## Data and honesty boundaries

`src/domain/catalog.ts` is the provisional catalog source with stable category/product IDs, verification-aware null pricing/model/warranty fields and a pure filter function. It is not a database or live company integration. Persist category and product records through the approved repository/database adapter in the data phase; there are no invented API endpoints.

No current selling prices, inventory counts, sale offers, model numbers, warranties or review totals are invented. Historic promotional prices and unapproved gifts are not published as offers. Product features/specifications are labeled as client promotional information, not manufacturer certification. Brand names are text; brand marks and product photos await actual supplied files. Pending media panels have no fake gallery/zoom controls. Purchase/quantity controls are deferred until authoritative sellable products exist.

Bundle composition/discount remains unconfirmed; STEVOOR is never described as a separate heater listing. Carepay is a separate financing concept with pending terms/integration and no payment initiation. No payment or appointment is confirmed by the frontend.

## Responsive and metadata

Reuse Phase 2 tokens and components. Listing uses left sidebar at desktop, collapsible categories on mobile, three/two/one product columns as available width changes. Product pages use a two-column layout and sticky information panel on desktop, stacked content on small screens. All pages have Mongolian titles/descriptions; product and home Open Graph use factual text. No fictional domain or image URL is emitted. Staging remains globally noindex until launch approval/data readiness.

## Validation

- `npm test`: five domain tests cover exact catalog boundaries, composition of search/brand/category filters, unknown prices, test-only price sorting/ranges/sales and date sorting.
- `npm run lint`, `npm run typecheck`, `npm run build`: code and production compilation checks.
- `tests/routes-smoke.mjs`: production HTTP checks for 20 pages, URL filter behavior, contact context, unknown routes and all internal homepage destinations. Uses `SMOKE_ORIGIN`, default `http://localhost:3100`.
- No browser visual or interaction automation was performed in this phase. Responsive styling, modal keyboard behavior, form validation and client hydration still require browser review; HTTP tests do not establish those properties.

## Next dependencies

Verification completed on 2026-12-04: lint, TypeScript, five domain tests and production build passed. Production HTTP checks passed for all 20 pages, filter/contact cases, four missing-route 404 responses and 29 internal homepage destinations. A streamed 200 response on an unknown category was corrected by scoping the loading boundary to products rather than the entire storefront.

Original logo and approved product/brand assets; authoritative current prices/stock/models/warranty durations; actual filter SKUs; approved bundle/financing terms; database/repository implementation; cart/checkout/order persistence; authenticated tracking; provider contracts and credentials; durable contact/service forms and notifications; internal-system API agreement. Do not call this frontend a completed transactional e-commerce system.
