# DEMCH logo

Client supplied `demch_logo.png` in this conversation. The original 600×560 RGBA file is preserved at `public/brand/demch-logo-original.png`.

`public/brand/demch-logo.png` removes only fully transparent outer margins: crop x=127, y=55, width=340, height=330. Raw RGBA comparison confirmed that every retained artwork pixel is unchanged. The triangles, original colors, DEMCH wordmark and proportions are preserved.

`BrandLogo` displays the transparent PNG without a background, as requested by the client. Header artwork is 44px tall within the 64px header; footer artwork is 100px tall. Images use intrinsic dimensions and retain their original aspect ratio. Header and footer logo links lead to the homepage main section.

The shared navigation, storefront footer and design-system footer use this asset. Product photography is still pending; receipt of the logo does not close the product-image acceptance requirement.

At the client's subsequent request, `demch-logo-white-text.png` changes only the wordmark pixels (cropped rows 289–329) to white. Alpha, triangles, divider and dimensions were verified unchanged. This variant displays on dark backgrounds; the original black-wordmark asset displays when the scrolling header becomes white. The original source remains preserved.

Latest lockup adds live text to the right of the complete supplied logo: DEMCH on the first line, ELECTRONICS on the second. Desktop header artwork remains 44px; narrow mobile header artwork is 32px to retain the utility icons without overflow. Footer artwork is now 72px. Text inherits white/navy from its surrounding header/footer state. Header tests passed at 320–1440px with the 64px header height retained.

Latest client revision removes the wordmark beneath the symbol. The active asset is now `demch-symbol.png`, a 340×283 crop retaining the colored triangles and divider, with no bottom lettering. The two-line live text remains alongside it. Narrow mobile artwork is 28px tall; desktop remains 44px and footer 72px. Original and earlier variants remain preserved but are no longer rendered. Header/navigation checks passed at 320–1440px after this revision.
