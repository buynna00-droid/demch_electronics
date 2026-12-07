# DEMCH acceptance checklist

Status: **NOT COMPLETE — release acceptance pending**.

Asset update: the client has now supplied the DEMCH logo, integrated in shared navigation and footer. See `BRAND-ASSETS.md`. Earlier missing-logo notes below describe the initial audit; approved product photographs are still missing.

Reviewed against section 22 on 2026-12-04. Evidence below refers to the executed Phase 6 checks in `PHASE-6-QA.md` and `artifacts/qa/browser-results.json`; those tests were not rerun for this documentation review. A fresh workspace asset search found only QA screenshots, no approved logo or product photos.

| Acceptance criterion | Status and evidence |
| --- | --- |
| All four main categories work | Verified locally: four category routes, counts 4/1/0/1. Filters category intentionally has no unapproved filter products. |
| All six initial product records exist | Verified by catalog tests and six product routes. STEVOOR remains one integrated product; MACRO belongs to other products. |
| Product images display correctly | **Blocked.** No approved product image assets in workspace; product cards/details show explicitly labeled placeholders. Real image rendering, gallery and zoom acceptance remain unfinished. QA screenshots are not product assets. |
| Product detail pages work | Six text/detail routes passed; image-dependent functionality remains blocked above. |
| Product search works | Browser search, reset and no-result checks passed. |
| Category filters work | Category routing/counts and combined catalog filtering passed. |
| Cart works | Add/remove, quantity changes, totals and reload persistence passed. |
| Checkout validation works | Browser and server validation passed, including unavailable payment methods, rural restriction and unknown-price blocking. |
| Orders can be created and stored | Verified in isolated fixture databases, including persistence, atomicity and retry deduplication. **Live launch pending:** authoritative prices/stock and an enabled business-approved payment method are missing. |
| Payment methods are clearly represented | Six options represented: QPay, SocialPay, card, bank transfer, payment on delivery and separate Carepay financing. |
| Unavailable payment integrations identified honestly | Unconfigured methods disabled with explanations; no simulated payment success. |
| Installation requests captured | Verified with the test order; request remains pending employee confirmation. |
| Services clearly presented | Delivery, installation, filter replacement and warranty routes passed. |
| Mobile responsiveness verified | Chromium viewport/reflow checks passed at 320–1440 CSS pixels; actual devices and other browser engines not tested. |
| No dead buttons remain | Shopping/navigation checks passed. Supplemental browser checks now also exercise contact draft validation/generation/invalidation, FAQ/product accordions, design-system samples and mobile category controls. Unavailable payment controls are explicitly disabled; external email/telephone apps were not launched. |
| No invented company information displayed | Source/seed checks preserve unconfirmed information as pending. QA-only prices are isolated from the real catalog; no invented customer reviews or company address. Final company content approval remains necessary. |
| No fake API integration presented as real | Unconfigured payment/internal-system adapters fail closed; tested. No external API synchronization or payment completion claimed. |
| No console errors or critical application errors remain | Supplemental normal-route audit captured both browser `console.error` and `pageerror`: zero errors/exceptions. Build, lint and HTTP checks passed in Phase 6. Production infrastructure and real provider failure paths remain unverified. |

## Required to close acceptance

1. Supply approved product images, mapped to all six products. The supplied DEMCH logo is integrated; product image/gallery implementation and checks remain.
2. Confirm current selling prices, stock authority, product model details and per-product warranty. Keep unknown data unpublished until approved.
3. Configure an approved ordering/payment path (for example explicitly authorized payment on delivery). Provider integrations may remain clearly pending under section 22, but an actual enabled method and approved inventory are needed for live ordering.
4. Repeat relevant checkout/image tests after final assets/configuration. Complete manual accessibility review items documented in Phase 6. Secondary-control and normal-route console checks passed in `artifacts/qa/acceptance-results.json`; run with `node tests/acceptance-qa.mjs` against the isolated QA harness.

No credentials should be placed in this file. This checklist must not be changed to complete solely because the fixture tests passed.
