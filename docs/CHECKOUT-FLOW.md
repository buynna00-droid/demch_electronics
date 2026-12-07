# Shopping flow (current)

This document supersedes older guest-checkout and five-payment-option descriptions. The latest client request includes bank cards; cards are shown as unavailable until a real gateway is configured.

1. Browse and add to cart without authentication.
2. The white right drawer occupies one third of desktop width (minimum 360px), full width on small screens. Product rows show approved thumbnail images, quantities and remove controls. Missing product images remain explicitly labeled.
3. Guest cart delivery region and installation preference persist in `carts.preferences`. Cart products and preferences survive signup, login and reload; auth never replaces the cart cookie or deletes cart lines. The existing cookie/storage lifetime is 30 days. This is same-browser persistence; cross-device cart merging is not implemented.
   Installation uses per-product radio choices and `installationProductIds`. Products with unknown eligibility may be selected as installation requests pending employee confirmation; explicitly ineligible products remain blocked. Checkout validates these IDs against the current cart and creates service records only for those products; mandatory installations cannot be omitted. Removed/explicitly ineligible products are filtered out of restored choices. Selecting installation does not confirm availability, fees or an appointment. No fee is copied from the design reference.
4. Continue fetches `/api/checkout`. HTTP 401 shows explicit login/register choices inside the drawer. Registration requires name, phone, email and a 12–128 character password, with confirmation. Email verification is deliberately not required. Existing accounts created before migration 006 retain nullable name/phone and can provide them at checkout.
5. Delivery/installation inputs are prefilled from account/cart data. Date/time fields are preferences, not appointments. The compact form separates contact/delivery from payment review. Changing steps does not clear form inputs.
6. Only configured payment methods can be selected. QPay, SocialPay, card and Carepay remain unavailable. Bank transfer and COD still require their existing explicit configuration. Approved prices/stock and rural-delivery restrictions remain enforced server-side.
7. Successful order creation links the account and stores the registered email server-side. The order page is authoritative for the order number and unpaid/payment state; no success is simulated.

## Migration and receipt/email dependencies

Deploy migration 006 with `npm run db:setup` before deploying application code. It adds account name/phone, durable cart preferences, requested delivery date/time and `order_documents`. Previous orders, prices, stock and account passwords remain unchanged.

Each new account-owned order atomically creates two unique `(order_id,kind)` records: `order_email` and `ebarimt`. Their recipient is read from the account, not trusted from a submitted email. Both start as `awaiting_configuration`; there is no sending worker, fabricated receipt number or fake delivery confirmation. Idempotent order retries cannot duplicate these records. Order pages display their actual status.

To enable delivery, DEMCH must supply:

- An authorized transactional-email provider, credentials, verified sender/domain and approved Mongolian order-email template.
- Official e-Barimt integration documentation, merchant/tax registration and credentials, receipt issuance rules, and cancellation/refund requirements.
- Official payment-provider merchant documentation and credentials for the desired methods.

Implement the future worker with provider-specific authentication, idempotency, retries and server-side acknowledgment before advancing a document to `sent`. Store real provider references. e-Barimt issuance must follow the confirmed payment/business event required by the official integration, never a click or an unverified payment callback. Email registration verification is not required by the client and should not be added as a checkout gate.

## Verification

Automated database tests cover account details, invalid registration/preferences, cart retention through authentication, approved thumbnails, requested delivery dates and document records staying `awaiting_configuration`. Live browser checks cover the one-third drawer, cart persistence across reload/signup, prefilled name/phone, delivery and payment steps, disabled unconfigured gateways, mobile overflow and accessibility. No real payment, receipt issuance or email delivery was claimed or executed.
