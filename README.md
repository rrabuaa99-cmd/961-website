# +961 website

A complete static website for +961. It needs no server code or database: upload the folder to any static host and it works.

## What's inside

| File | Page |
| --- | --- |
| `index.html` | Home |
| `shop.html` | Shop |
| `hoodie.html` | +961 Hoodie (Black) |
| `t-shirt.html` | +961 T-Shirt (White) |
| `checkout.html` | Checkout |
| `about.html` | About |
| `size-guide.html` | Size Guide |
| `faq.html` | FAQ |
| `privacy.html` | Privacy & cookies (linked from the footer, the checkout and the cookie notice) |
| `404.html` | Page not found |

- `assets/css/site.css` holds all styles.
- `assets/js/site.js` runs the cart, WhatsApp ordering and checkout.
- `assets/js/content.js` holds your reviews and customer photos.
- `assets/img/` holds the product photos, link-preview images and icons.

## How orders reach you

Checkout happens on the site. Each order is emailed to your Gmail inbox with its order number, items, total, payment method and the customer's name, phone, email and address. If the customer gave an email, pressing Reply in your inbox answers them directly.

| Payment | What the customer sees |
| --- | --- |
| Cash on delivery | Place order, then a thank-you screen telling them you will call to arrange delivery. |
| Debit or credit card | Continue to payment opens Stripe's secure card form inside the checkout. They pay with Visa or Mastercard, and your email says PAID with the Stripe session number. |
| Apple Pay | Shown only where Apple Pay works: iPhone, iPad and Safari on a Mac. Continue to payment opens Stripe's secure page, where they tap the Apple Pay button and confirm with Face ID or Touch ID. Your email says "paid by Apple Pay" with the Stripe session number. |
| Outside Lebanon | Place order with nothing charged. You contact them with the shipping cost and how to pay. |

**Star rating.** Each order sends ONE email, with the star rating on its last line. The customer presses Place order and sees the thank-you screen straight away. Two seconds later a small window asks "How was ordering from +961?" with 1 to 5 stars and two buttons, Not now and Submit (Submit only works once they pick a star). As soon as they press either button, the order email goes out: order number, items, totals, the customer's details, payment, billing address, and then the star rating. The subject says the result too, for example "New +961 order 961-AB12C: $49, Cash on delivery, rated 4 out of 5 stars", or "rating skipped" if they press Not now. If they close the page, switch apps or go to another page before answering, the order is sent at once with "Skipped (left the page before rating)". If they leave the stars open without answering, it is sent after 3 minutes with "Skipped (no answer within 3 minutes)". If the customer's internet drops at that moment, the thank-you screen says the order has not reached you yet and shows Try again and Send my order on WhatsApp. Orders sent through WhatsApp have no rating.

WhatsApp is a second option: a "Prefer WhatsApp?" link under the main button sends the same order as a WhatsApp message. The product pages and the bag also keep their "Order on WhatsApp" buttons.

## Switching on email orders and card payments

Both settings are at the top of `assets/js/site.js`, inside `CONFIG`.

**1. Orders by email (already set up)**

Every order is emailed to **your Gmail inbox** through Web3Forms (web3forms.com, free). Each email lists the order number, order summary, subtotal, delivery fee, total, full name, phone number, email, delivery (Lebanon or the country abroad), city or area, full address, order notes and payment. If the customer gave an email, pressing Reply answers them.

The access key is `web3formsKey` in `assets/js/site.js`. It is linked to your Gmail address and is public by design. To send orders to another inbox, create a new key at web3forms.com with that address and replace it.

**2. Card payments (Stripe: Visa and Mastercard)**

Card payments need two small pieces of server code, because the Stripe secret key must never be in the website files: `netlify/functions/create-checkout.mjs` starts the payment, and `netlify/functions/checkout-status.mjs` asks Stripe whether it really went through before the order email says PAID. Both run on Netlify for free. Customers can pay by card, and by Apple Pay, Google Pay or Link when those are turned on in Stripe (Dashboard > Settings > Payment methods). The checkout's Apple Pay choice uses the same Stripe payment links as cards, so keep Apple Pay switched on there.

**Checkout look.** The checkout page uses a clean shop-checkout style: a white page, plain sans-serif writing, each set of choices in one rounded box with the chosen row in blue, the card and Apple Pay logos on the right, and a blue button. The rest of the site keeps its black and silver handwriting look. These styles are at the end of `assets/css/site.css`.

You need:
- A Stripe account. Stripe only accepts businesses registered in its supported countries, and I couldn't find Lebanon on that list. Check stripe.com/global. If Lebanon isn't there, the account has to belong to a business registered in a supported country, such as the UAE.
- The site hosted on Netlify, deployed from GitHub or with the Netlify command line. Netlify's drag-and-drop upload does not run server code, so card payments would not work with it.

Steps:
1. In Stripe, open Developers > API keys.
2. Copy the **Publishable key** (`pk_live_...`) and paste it into `assets/js/site.js`: `stripePublishableKey: 'pk_live_...',`. This key is public by design.
3. Copy the **Secret key** (`sk_live_...`). In Netlify, open Site configuration > Environment variables, add `STRIPE_SECRET_KEY` and paste it there. Never put this key in the website files and never send it to anyone.
4. Deploy. From this folder, the command line is: `npx netlify-cli deploy --prod`.
5. Test first with Stripe's test keys (`pk_test_...` and `sk_test_...`) and the test card 4242 4242 4242 4242, any future date and any 3 digits. Then switch to the live keys.
6. Optional: in Stripe, Settings > Branding, set black and white with square corners so the card form matches the site. Also turn on email notifications for successful payments, so Stripe tells you about each one too.

Until the publishable key is set, the card option is hidden at checkout.

Prices for card payments are set in `netlify/functions/lib/catalog.mjs`, so a visitor can't change what they pay. If you change a price or the delivery fee, change it there and in `assets/js/site.js`.

## Placeholder text to review

You didn't give me some business details, so the site uses realistic placeholder text for them. Open any page with `?placeholders` at the end of the address (for example `shop.html?placeholders`) to see each one outlined. In the code they carry a `data-placeholder` attribute.

| What | Where |
| --- | --- |
| Delivery fee: $4 in Lebanon | `assets/js/site.js` (`deliveryLebanon`) and `netlify/functions/lib/catalog.mjs` (`DELIVERY_LEBANON_CENTS`), plus the text on Shop, product pages, FAQ and Checkout |
| Free delivery in Lebanon on orders over $99 | `assets/js/site.js` (`freeDeliveryOver`) and `netlify/functions/lib/catalog.mjs` (`FREE_DELIVERY_OVER_CENTS`), plus the text in the home page ticker, Shop, product pages and FAQ. The bag shows how much is left to get it. Card payments for these orders use the Stripe links without the delivery line in `stripeTestLinksFreeDelivery`. There is a card link for every bag of up to 10 hoodies and 10 t-shirts, except a few mixes with many t-shirts (1 hoodie with 8-10 t-shirts, or 3-5 hoodies with 6-10 t-shirts). Those bags show a short note and pay cash on delivery |
| Delivery time: 2 to 4 working days | Shop, product pages (Delivery), FAQ |
| Exchange policy: 7 days, unworn, $4 exchange fee, 48 hours for damaged items | Product pages (Exchanges), Shop, FAQ |
| Size measurements | Size Guide page and the size guide pop-up (the `MEASURE` table) |
| Fabric, care and product descriptions | Product pages (Description and Fabric & material) and the short line on the shop cards. Change `about`, `fabric`, `fabricName` and `blurb` for each product in `P` in the build script |
| Privacy policy | `privacy.html`. If you change how you handle orders (a new delivery company, a new payment method), update it and the date at the top (`PRIVACY_UPDATED`) |
| "Relaxed fit. Take your usual size." | Product pages, Size Guide |
| Order changes, paying in Lebanese pounds, international shipping, gift orders | FAQ |

## Adding real reviews and customer photos

The home page has a reviews section and a customer photo section. Both stay hidden until you add real content to `assets/js/content.js`. Instructions are inside that file. Nothing invented is ever shown.

## Photos and the hand-made look

- The site uses black and silver: sections alternate between near-black and a soft silver-grey, with a faint silver sheen.
- The t-shirt and hoodie photos come from your studio photo of the white tee and black hoodie (front and back). Each piece was cut out, enlarged and sharpened, with clean edges and a soft shadow. Nothing about the clothes was changed.
- Every product photo has a see-through background, so the site's own silver colour shows behind the clothes. On the black sections the photos sit on a silver panel.
- The close-ups (`assets/img/detail-*.webp`) are cut from that same studio photo, framed so the edge of each piece sits on the silver colour.
- The hoodie poster at the top of the home page (`assets/img/hero-hoodie-*.webp`) had its peach background taken out, keeping the clothes, text and shadows.
- The model shots (`assets/img/model-front-*.webp`, `model-back-*.webp`) are cut from your hoodie poster.
- The full-set photos (`assets/img/flat-hoodie-*.webp`, `flat-tee-*.webp`) show the front and back side by side on the silver colour.
- All the writing on the site uses the free Nanum Pen Script handwriting font (the +961 logo keeps its EB Garamond letters). The paper texture, pen lines and round stamp are drawn in code, so they add almost nothing to loading time.
- New real photos would make the site even stronger: someone wearing the t-shirt, fabric close-ups, or the pieces out in Beirut. Send them and they can replace any photo above at the same file names.

## Publishing

1. Host the folder on Netlify, deployed from GitHub or with `npx netlify-cli deploy --prod`. Card payments need Netlify. Every other part of the site works on any static host.
2. Connect your domain.
3. Once the site is live, make the link previews work everywhere: in each HTML file, change the `og:image` path from `assets/img/og-home.jpg` to the full address, for example `https://yourdomain.com/assets/img/og-home.jpg`. WhatsApp and Instagram need the full address to show the preview image.

The site has no animations and nothing reacts to scrolling: pages, menus and pop-ups open instantly, the top bar stays the same, and the WhatsApp shortcut sits in the top bar next to the bag. If you open the files straight from your computer, links still work but load as normal pages.

## Libraries

- No animation libraries are loaded (the site has no animations).
- Fonts: Nanum Pen Script (all the writing) and EB Garamond (the +961 logo), served from `assets/fonts/`.
