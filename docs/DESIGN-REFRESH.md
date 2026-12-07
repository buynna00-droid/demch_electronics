# Water-inspired DEMCH design refresh

The supplied `demch.jpg` is a GO Baikal design reference, not DEMCH product photography. This update uses its atmospheric water direction, large typography, continuous navy background and horizontal discovery pattern in an original DEMCH composition. No reference website branding, travel copy, customer photos or product claims were copied.

- New home-only palette and layout: `src/app/home.module.css`; existing design-system specimens remain independent.
- Large water hero, Mongolian headline, direct catalog/contact actions and installation message.
- Six catalog products in an accessible horizontal rail with native touch/keyboard scrolling, previous/next controls, disabled boundary states and reduced-motion support.
- Dark navigation, category tiles, service details, brand navigation and FAQ retain their existing routes and business content.
- Product photos and original DEMCH logo are still pending. No new product imagery, prices or claims were invented.

## Decorative image

`public/images/ocean-atmosphere.jpg` is a locally stored decorative ocean photograph retrieved from Unsplash's image CDN on 2026-12-04:

https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1920&q=85

Unsplash license: https://unsplash.com/license

It is a mood/background image, not a depiction of DEMCH products, treated water, Mongolia or a company location. It is not AI-generated. The original user reference is not shipped in the website.

## Verification

`tests/design-qa.mjs` runs against the isolated production QA harness, checking 320/390/768/1440px overflow, six rail items, previous/next/keyboard scrolling, browser errors and axe scans. Evidence is written to `artifacts/design/results.json` and screenshots alongside it. QA screenshots may contain fixture prices and must not be used as approved business material.

Executed after the final rebuild on 2026-12-04: production build and lint passed; all four design viewport checks passed with zero reported axe violations and no browser errors; all 39 existing browser regression groups passed, including cart, checkout and mobile navigation. Axe returns incomplete color-contrast checks over the photographic background, so this is not a full accessibility certification. Desktop/full-page and mobile hero screenshots were visually inspected. Fixed initial rail boundary detection and the design-system pending-cart text contrast during verification.

The existing development app at localhost:3000 returned HTTP 200 with the new hero and rail. Its business catalog was not replaced by QA fixtures. The isolated QA server was stopped after testing.

## Compact navigation follow-up

Header remains 64px tall with the existing palette. The logo sits before a rounded navigation pill; only that pill has a lightly translucent background and 10px backdrop blur. Search, cart and guest-profile icons sit after it. Search submits to the real catalog; profile provides guest shopping links and the session's last order when available, without implying account authentication. Mobile retains all three icons plus its menu trigger.

Executed `node tests/header-qa.mjs` against the local app: 320/390/768/1024/1440px layout, search submission, guest-profile cart navigation, Escape/focus restoration, dropdown/mobile navigation and computed blur passed. Both new dialogs passed axe scans; no uncaught browser errors. Existing browser scripts now identify the mobile drawer by its accessible name to distinguish it from the two new dialogs.

## Hero typography and motion follow-up

Removed the hero eyebrow “DEMCH ELECTRONICS / ЭРҮҮЛ АМЬДРАЛЫН ТӨЛӨӨ”. The hero now uses a centered, tall condensed Oswald Cyrillic heading “ЦЭВЭР УС”, with smaller italic “Цэвэр агаар. Эрүүл амьдрал.” above it. A curved lower text mask suggests the heading meeting the water; no reference-site artwork was copied.

`public/video/ocean-motion.mp4` is a six-second, silent, looping 1280×854 H.264 **cinemagraph animated from the existing Unsplash photograph**, not newly filmed ocean footage. It is approximately 316KB. Reproduce it with `node scripts/render-ocean-motion.mjs` (Sharp and the development-only ffmpeg-static executable). The photograph's provenance and license above apply to this derivative too.

The video has a poster and CSS image fallback, inline muted playback, an accessible pause/play control and offscreen/background-tab suspension. Reduced-motion preference prevents source assignment/autoplay; visitors can explicitly choose play. A change to that preference resets the explicit override. Video errors leave the image and shopping links available. Only one video decoder is used.

`tests/hero-motion-qa.mjs` exercises the new text, playback, pause/resume, offscreen suspension, reduced-motion opt-in, failed-video fallback and 320/390/768/1440px reflow. Results and screenshots are stored in `artifacts/hero-motion`. Automated contrast checks over moving photography remain incomplete and do not establish full WCAG compliance.

## Left-aligned hero and scrolling header (latest revision)

The latest requested layout supersedes the centered title and playback controls described above. Hero title, subtitle, description, CTAs and service note now form a left-aligned column. The heading no longer uses the decorative water mask. The pause/play button was removed at the user's request; muted looping video continues in the active tab. OS reduced-motion preferences and background-tab suspension still apply, and failures still fall back to the photograph.

The home header is fixed at the top. After 24px of scroll it transitions to white with navy text/icons and a subtle border/shadow; returning to the top restores transparency. Inner-page sticky headers use the same scroll-color behavior. Navigation blur remains confined to the pill, and header height stays 64px.

Updated hero browser checks passed at 320/390/768/1440px: left-edge alignment, no playback button, autoplay, fixed white scroll state, restored top state, search dialog from the scrolled header, no horizontal overflow, reduced-motion poster, video failure fallback and axe checks. Production build and lint passed. Evidence: `artifacts/hero-motion/results.json`, `hero-*.png`, `scrolled-*.png`.

Latest spacing refinement: hero content has 2cm of additional left padding on desktop (CSS reference units, approximately 76px); narrow phones use 8px to preserve usable width. Hero CTAs share a translucent rounded capsule with a white inset consultation button. The delivery/installation note has its own matching capsule. Desktop navigation now sizes to its contents with closer link gaps and fully rounded ends. Hero motion/reflow checks, build and lint were rerun successfully after this refinement.

## Category discovery revision — 2026-12-07

Replaced the four small category tiles with a navy horizontal rail of tall rounded cards, large category illustrations, actual category descriptions, catalog-derived counts and category links. The existing rail now supports category-specific labeling and centered previous/next controls. Category artwork uses Lucide icons, CSS rings and the existing decorative ocean photograph; it does not pretend to be product photography. No prices or extra categories were added.

Removed the homepage “ТАНИЛЦАХ БҮТЭЭГДЭХҮҮН” section. All six products remain available through their existing catalog/detail routes. “ТАНД ЗОРИУЛСАН ҮЙЛЧИЛГЭЭ” now has a full-width #0D3157 blue background with light text. Subsequent section numbers were updated. Existing logo and typography changes in the workspace were preserved.

Executed `node tests/category-design-qa.mjs`: 320/390/768/1440px checks passed for four category cards, source-derived counts, removed featured section, carousel navigation/boundaries, category route responses, blue service background, no horizontal overflow and no uncaught browser exceptions. Axe reported zero violations; contrast analysis was incomplete at 768/1440px. Desktop and mobile screenshots were inspected. Final build and lint passed. Evidence: `artifacts/categories/results.json` and `categories-*.png`.
# Homepage refinement — 2026-12-07

- Unified category heading styling and added hover/focus card motion; next control reads “Урагшлуулах”.
- Removed the duplicate service benefits section from the homepage. Expanded the three-step timeline with working service links, animated progress, orbit illustrations and a pill CTA.
- Added a leftward brand marquee with working filters, pause/resume, keyboard access and reduced-motion support.
- Displayed six payment methods with generic icons (not provider logos), inquiry links and configuration-derived availability. No payment integration was activated.
- Replaced search, cart and guest profile icons while preserving functionality.

Executed validation: production build and ESLint passed. `category-design-qa.mjs` passed at 320/390/768/1440px, including category navigation, heading consistency, timeline height, overflow and axe checks. `header-qa.mjs` passed at 320/390/768/1024/1440px, including search, cart/profile and navigation. `home-motion-qa.mjs` passed marquee motion/pause, hover motion, timeline activation, reduced motion and brand/service/payment link checks. No uncaught browser errors in the category/header runs. Axe reported no violations; image-related contrast checks remain incomplete and are not claimed as full accessibility certification.

