# DEMCH design system — Phase 2

Phase 3 update: the gallery now lives at `/design-system`; `/` is the storefront homepage. Shared buttons use Next Link for navigation, and product cards accept an optional detail destination. See `PHASE-3-FRONTEND.md` for current routes and data boundaries. The remaining sections record the original Phase 2 design decisions.

## Scope and implementation

The empty audited workspace now has a minimal Next.js App Router / TypeScript foundation, CSS modules, shared CSS tokens and a Mongolian component gallery at `/`. Database, pricing, checkout and provider integrations are intentionally not part of this phase. Gallery category links are working section anchors, supplied through navigation props; replace them with actual database-driven category URLs when the catalog is implemented. No live category records are claimed here.

Original logo and product images remain missing. The name is rendered as text, not a reconstruction of the DEMCH logo. Product image slots explicitly state that images are awaited. No invented price, availability, ratings, sale badges or reviews are displayed. Sample telephone links perform real call actions; the disabled payment specimen explains its configuration state.

## Color tokens

Source of truth: `src/styles/tokens.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--navy` | #071B35 | Primary text, hero, footer |
| `--blue` | #0D3157 | Secondary dark surfaces |
| `--aqua` | #13B8C5 | Primary action fill with navy text, dark-surface accent |
| `--aqua-dark` | #007580 | Links/labels on white or ice, focus ring |
| `--ice` | #F5F9FC | Page background |
| `--white` | #FFFFFF | Cards, header, inputs |
| `--gray` | #EEF2F5 | Neutral placeholders and disabled surfaces |
| `--muted` | #526477 | Secondary text |
| `--border` | #D7E1E9 | Decorative separators/card boundaries |
| `--control-border` | #718295 | Input and secondary button boundaries |

Semantic success, warning and error each have a foreground and light background token. Status always includes words; color alone is insufficient. Brand red/blue/green tokens are proposed accents only, not claims about official logo values. Preserve original artwork when supplied.

Do not use white small text on the bright aqua primary fill. Keep navy text on aqua. Light decorative borders must not serve as the only boundary for editable form controls. Focus uses a 3 px dark aqua outline with a 4 px offset; dark sections currently contain light/aqua controls with this ring. Re-check contrast when adding new component/surface combinations.

## Typography

Noto Sans is self-hosted through `@fontsource/noto-sans`, licensed under SIL OFL 1.1. The package includes its license and attribution. Import weight-level CSS with Unicode ranges, including Cyrillic Extended for Mongolian Ө/Ү and Latin Extended for currency symbols. `font-display: swap` is supplied by the package. No Google Fonts runtime request is needed.

- Body: 16 px / 1.65, weight 400, maximum paragraph width 65 characters.
- Small/metadata: 14/12 px. Avoid long paragraphs at 12 px.
- Section heading: fluid 28–44 px / 1.16, weight 600.
- Card heading: fluid 20–26 px; product names use 22 px.
- Display: fluid 40–80 px / 1.16, weight 600.
- Use normal sentence case for Mongolian prose. Reserve letter spacing/uppercase for short labels.
- Breakpoints and sizes use rem; support text zoom and reflow.

## Spacing and surfaces

4 px base scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 px. Reuse tokens instead of arbitrary spacing. Container maximum: 1280 px; responsive gutter: 16–56 px; section padding: 48–96 px. Grid gap: 20 px. Standard card padding: 24 px.

Radii: 6 px controls, 12 px cards, 20 px optional large media. Pill shape is for compact badges only. Card shadows remain subtle and are paired with borders. Avoid nested decorative cards, excessive gradients or animated backgrounds.

## Component contracts

`src/components/ui.tsx` exports:

- `Button`: native button props, `primary | secondary | quiet`, optional loading. Defaults to `type="button"`; submit must be explicit. Loading disables activation and sets `aria-busy`; caller supplies a meaningful loading label.
- `ButtonLink`: anchor equivalent for navigation/call/email actions; do not use buttons for links or anchors for form submission.
- `Badge`: `neutral | success | warning | error`; business claims require authoritative data.
- `Card`: semantic article with composable HTML attributes/children.
- `Field`: required stable ID and visible label, optional hint/error, standard native input attributes. Error and hint are connected through `aria-describedby`; required/invalid states are programmatic. Actual submission still requires server validation in a later phase.
- `ProductCard`: brand/name/description plus a real inquiry destination. Current component deliberately displays unavailable photography and unapproved pricing; introduce approved image/offer data only through the catalog domain later.
- `Accordion`: native details/summary supports keyboard toggle without custom ARIA emulation.

`Navigation` accepts links, categories, home URL, optional cart URL and current URL. It never assumes live catalog routes. Without a cart URL, render a noninteractive “Сагс удахгүй” label rather than a broken button. With a cart URL, render an accessible bag link.

Desktop dropdown is click/keyboard-operated using native details; it closes on Escape, focus departure or outside pointer interaction. Mobile uses native modal dialog for focus containment and Escape behavior, scroll lock, close control, backdrop dismissal and trigger focus restoration. Switching to desktop closes the drawer. DOM and visual navigation order match.

`InteractionSample` is explicitly a local demo: quantity 1–10 and phone format validation. Its limit is not product stock, and no data is sent or order saved.

## Responsive rules

| Width | Grid | Navigation | Other rules |
| --- | --- | --- | --- |
| Below 640 px | 1 column | Modal drawer, category accordion | Stack split layouts and section descriptions |
| 640–1023 px | 2 columns | Modal drawer | Two-column type/component examples where space allows |
| 1024 px and above | 4 columns | Desktop dropdown | 1280 px maximum container |

Controls use at least 48 px height. Product image slots use 4:3 aspect ratio; approved photographs must use `object-fit: contain`, explicit dimensions and meaningful Mongolian alt text. Actual catalog may adopt two mobile columns only after long product names and touch controls are verified at narrow widths.

## Accessibility and motion

Use `lang="mn"`, one page h1, logical section headings, distinct navigation labels, skip link, decorative icons hidden from accessibility APIs, visible labels and descriptive product inquiry links. Interactive states must remain understandable without color. Use native dialogs/details rather than simulating their keyboard behavior. All motion is disabled under `prefers-reduced-motion`; normal transitions are 150–220 ms. Never use animation to communicate the only indication of progress.

## Verification and remaining review

Required automated checks: lint, TypeScript and production build. Validate navigation and component behavior in a real browser during the browser review stage: keyboard traversal, Escape/backdrop dismissal, focus restoration, narrow widths (320/375), tablet (768), desktop (1280/1440), 200% zoom and reduced motion. Build checks alone do not certify WCAG conformance or visual quality. This phase did not run browser automation.

Completed on 2026-12-04: `npm run lint`, `npm run typecheck` and `npm run build` all passed. Calculated sRGB contrast checks: navy on aqua 7.14:1; dark aqua on ice 5.14:1; muted text on gray 5.41:1; control boundary on white 3.94:1. These verify the listed combinations only, not a full accessibility audit. npm installation reported zero known dependency vulnerabilities at installation time.

Before a public launch, replace the gallery root with the approved storefront and move/restrict this internal gallery. Supply original assets, confirm brand colors, integrate authoritative catalog data and complete the remaining application phases.
