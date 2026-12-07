# Phase 6 — executed QA

Executed 2026-12-04 on Windows, Node 24, Next.js 16.5 production build and Playwright Chromium. This is a local QA result, not production release certification.

## Isolation

`tests/qa-server.mjs` serves the production build on localhost:3105 using an **in-memory PGlite database** exposed through a local PostgreSQL-compatible socket. Approved prices, discounts, inventory and enabled cash-on-delivery in this harness are **test fixtures only**. Screenshots in `artifacts/qa` therefore contain fictional QA prices, not DEMCH selling prices. The real `.data/commerce` catalog was not changed. No external payments or notifications were sent.

The final UI journey created exactly **one order, one installation request and one unpaid payment**, verified directly in the harness database. The separate HTTP suite uses its own temporary database and removes it afterwards.

## Executed results

| Check | Result |
| --- | --- |
| `npm run build` | Passed, including TypeScript compilation |
| `npm run lint` | Passed |
| `npm test` | 25 passed, zero failed |
| `node --experimental-strip-types tests/commerce-http.mjs` | Passed: order persistence, idempotency, privacy, validation, origin protection, cookie attributes, error statuses and rate limiting |
| `node tests/browser-qa.mjs` | 39 grouped checks passed |
| `node tests/browser-extra-qa.mjs` | Four supplemental checks passed |
| Internal link crawl | 72 discovered internal URLs/fragments returned 200; fragment targets exist |
| axe 4.14.1 | 26 page/state scans, zero reported violations after fixes; four scans contain manual-review items described below |

Browser coverage includes all six product detail routes; four category counts (4/1/0/1); services, about, contact, cart, checkout and design-system routes; search and empty results; brand, price, sale and availability filters; ascending/descending price and newest fallback; reset; desktop dropdown Enter/Escape; add/remove/increment/decrement and cart reload persistence; required fields, invalid phone/email, rural checkout block, disabled payment providers; installation request; successful unpaid order confirmation; another browser's denied order access; unknown-price/out-of-stock checkout blocking; failed cart fetch and successful retry; mobile modal navigation, Escape/focus restoration and no focus on background page controls; skip link; reduced motion.

Reflow assertions covered home, catalog, product detail, cart, checkout and contact at **320, 375, 390, 768, 1280 and 1440 CSS pixels**. Supplemental checks covered 640 CSS pixels (equivalent layout width to 1280px at 200% zoom; not an actual browser zoom interaction). The mobile catalog screenshot was visually inspected. Screenshots do not substitute for actual-device testing.

Raw evidence:

- `artifacts/qa/browser-results.json`: each grouped result, axe findings, internal/external link inventory and performance samples.
- `artifacts/qa/extra-results.json`: supplemental checks.
- `artifacts/qa/mobile-catalog.png`, `desktop-home.png`, `order.png`, `contact-*.png`: browser screenshots, QA fixtures only.

## Defects found and fixed

1. DEMCH wordmark visible text concatenated without whitespace, conflicting with its accessible name. Added the text separator.
2. Service strip and design-system notice were outside landmarks. Added named regions.
3. Catalog product-card headings skipped from h1 to h3. Added a screen-reader h2 for the product list.
4. Product detail grid overflowed at 320px. Made grid tracks and children shrinkable and allowed long text wrapping.

All relevant browser checks were rerun against the rebuilt production app. Initial automation also needed locator corrections for related-product buttons and Next's hidden route announcer; those were test-selector defects. Native modal focus may move to browser chrome/body between cycles; tests verify it never reaches background page controls.

## Accessibility and performance limits

Axe reported no violations on the final run, but returned incomplete checks for accessible label matching on the design-system/populated-cart states and color contrast on populated checkout/order states. These remain manual-review items; **full WCAG compliance is not claimed**. A screen-reader walkthrough, actual mobile devices, Safari and Firefox were not tested.

Three warm-cache local production homepage samples measured TTFB **30–65ms**, FCP **220–240ms**, and load-event completion **190–213ms**. Resource transfers were approximately 8.5KB with the browser cache already warm. These are navigation timing measurements, not cold-load sizes, a Lighthouse score, LCP/INP/CLS certification, field Core Web Vitals, network-throttled mobile performance or concurrent load testing. Hosted PostgreSQL/TLS and production infrastructure were not exercised.

The shared preview browser failed twice with “The browser is not producing screenshot frames”; browser QA used Playwright Chromium after that failure. The temporary preview tab was closed.

## Remaining release dependencies

- Real approved product images and DEMCH logo remain unavailable; gallery/zoom cannot be accepted against real assets yet.
- Current business prices, stock, model details and per-product warranty require confirmation. Real catalog checkout correctly remains blocked for unapproved products.
- QPay, SocialPay, card and Carepay credentials/provider integrations, bank details, notification delivery and the internal company-system adapter cannot be end-to-end certified while unconfigured. Unit tests cover fail-closed behavior and verified-payment transaction logic, not real provider transactions.
- Contact currently creates an email draft; server-side inquiry delivery was not claimed or tested as implemented.
- External Facebook availability and actual email/telephone delivery were not exercised; contact destination syntax was checked without initiating communication.

## Reproduce

1. `npm ci` and `npx playwright install chromium`.
2. `npm run build`.
3. In an interactive terminal: `node --experimental-strip-types tests/qa-server.mjs`.
4. In another terminal: `node tests/browser-qa.mjs`, then `node tests/browser-extra-qa.mjs`.
5. Type `status` in the harness terminal to inspect counts; type `stop` to shut it down. Restart the harness for fresh fixtures before another full run.
6. Run `npm run lint`, `npm test`, and `node --experimental-strip-types tests/commerce-http.mjs` separately. The HTTP suite starts/stops its own temporary server on port 3102.

Do not point QA fixtures at a company database. Browser QA output is overwritten on each run.
