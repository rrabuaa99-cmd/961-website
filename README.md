# +961 website

A complete static website for +961. It needs no server code or database: upload the folder to any static host and it works.

## What's inside

| File | Page |
| --- | --- |
| `index.html` | Home |
| `shop.html` | Shop |
| `hoodie.html` | +961 Hoodie (Black) |
| `t-shirt.html` | +961 T-Shirt (White) |
| `grey-hoodie.html` | +961 Grey Hoodie (Grey), $18 (new, 20 December 2026) |
| `essentials-tee.html` | +961 Essentials Tee (Black), $14 (new, 20 December 2026) |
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
| Credit card | Once the card form is switched on (step 2 below): choosing Credit card opens a grey panel right in the row with Card number, Expiration date, Security code, Name on card and "Use shipping address as billing address". They press Pay now and never leave the page. Your email says PAID with the Stripe payment number (`pi_...`). Until then: Continue to payment opens Stripe's own payment page, and your email says PAID with the Stripe session number (`cs_...`). If the payment server can't charge for a piece in the bag yet, the Credit card row stays visible but greyed out, with a note under the choices. |
| PayPal | Once switched on (step 3 below): choosing PayPal puts PayPal's own yellow PayPal button in place of Place order. Pressing it checks the delivery details, then opens PayPal's window for this exact bag; they log in to PayPal and pay there. Back on the checkout they see the thank-you screen, and your email says "paid with PayPal" with the PayPal transaction number. Works for every product. |
| Outside Lebanon | Place order with nothing charged. You contact them with the shipping cost and how to pay. |

**Star rating.** Each order sends ONE email, with the star rating on its last line. The customer presses Place order and sees the thank-you screen straight away. Two seconds later a small window asks "How was ordering from +961?" with 1 to 5 stars and two buttons, Not now and Submit (Submit only works once they pick a star). As soon as they press either button, the order email goes out: order number, items, totals, the customer's details, payment, billing address, and then the star rating. The subject says the result too, for example "New +961 order 961-AB12C: $49, Cash on delivery, rated 4 out of 5 stars", or "rating skipped" if they press Not now. If they close the page, switch apps or go to another page before answering, the order is sent at once with "Skipped (left the page before rating)". If they leave the stars open without answering, it is sent after 3 minutes with "Skipped (no answer within 3 minutes)". If the customer's internet drops at that moment, the thank-you screen says the order has not reached you yet and shows Try again and Send my order on WhatsApp. Orders sent through WhatsApp have no rating.

WhatsApp is a second option: a "Prefer WhatsApp?" link under the main button sends the same order as a WhatsApp message. The product pages and the bag also keep their "Order on WhatsApp" buttons.

## Switching on email orders, card payments and PayPal

These settings are at the top of `assets/js/site.js`, inside `CONFIG`.

**1. Orders by email (already set up)**

Every order is emailed to **your Gmail inbox** through Web3Forms (web3forms.com, free). Each email lists the order number, order summary, subtotal, delivery fee, total, full name, phone number, email, delivery (Lebanon or the country abroad), city or area, full address, order notes and payment. If the customer gave an email, pressing Reply answers them.

The access key is `web3formsKey` in `assets/js/site.js`. It is linked to your Gmail address and is public by design. To send orders to another inbox, create a new key at web3forms.com with that address and replace it.

**2. The card form inside the checkout (Stripe: Visa and Mastercard)**

The card number, expiry date and security code boxes are Stripe's own secure fields, so card details go straight from the customer to Stripe and never touch this website or your email. Taking the payment needs a small piece of server code that holds your Stripe secret key, and GitHub Pages can't run server code, so a few small functions run on Netlify (free) while the shop stays on GitHub Pages:

- `netlify/functions/stripe-config.mjs` tells the checkout the card form is ready and gives it the publishable key.
- `netlify/functions/create-payment.mjs` works out the price on the server and opens the payment with Stripe.
- `netlify/functions/payment-status.mjs` asks Stripe whether the money really arrived, before the order email says PAID.

Apple Pay was removed from the checkout on 20 December 2026. The Apple Pay functions (`create-applepay.mjs`, `checkout-status.mjs`, `applepay-open.mjs`, `applepay-domain.mjs` and `lib/paypage.mjs`) stay on Netlify only so that an Apple Pay payment someone started before then can still finish, and the checkout still confirms and emails such an order when the customer comes back. Nothing on the shop opens them any more, so they can be deleted later.

(The old `create-checkout.mjs` was removed on 17 December 2026; the checkout no longer used it.)

Where it runs: the Netlify project **961-official** (https://961-official.netlify.app), and `stripeApi` in `assets/js/site.js` already points there. That project holds only these functions plus a front page that sends visitors to the shop on GitHub Pages. It is not linked to GitHub, so after changing a function, upload `netlify/functions` again (with `netlify.toml` setting `publish` to a folder with that front page). Netlify's live site must stay public: Project configuration > Access & security > Visitor access, with team login for deploy previews only.

The Stripe keys: the test keys (sandbox) are in Netlify since 17 December 2026, and the card form is on. To change them (for example to the live keys):
1. Go to app.netlify.com, open the **961-official** project, then Project configuration > Environment variables.
2. `STRIPE_SECRET_KEY` holds the **Secret key** (`sk_...`) from Stripe > Developers > API keys. Never put this key anywhere else and never send it to anyone (not in a chat or an email either).
3. `STRIPE_PUBLISHABLE_KEY` holds the **Publishable key** (`pk_...`) from the same Stripe page.
4. Deploy the functions again so they pick up the change. Until then they keep using the old keys.

Which payment methods Stripe allows is set in Stripe itself (Settings > Payment methods). Cards must stay switched on there. Stripe's current version no longer lets a function choose "card only", so `create-payment.mjs` doesn't send a list of payment methods; the card form only ever pays with a card.

Test with the card 4242 4242 4242 4242, any future date and any 3 digits (4000 0000 0000 0002 shows a declined card). To take real money later, replace both keys in Netlify with the live ones (`sk_live_...` and `pk_live_...`) and deploy the functions again. Both keys must be test keys, or both live keys, or the card form stays off.

If Netlify doesn't answer, or Stripe's fields can't load (for example an ad blocker), the Credit card choice goes back to Stripe's own payment page by itself. If a customer closes the page during the bank's check, the order is finished and emailed the next time they open the checkout, if the money arrived.

If the shop ever moves to another address, add it to `ALLOWED_ORIGINS` in `netlify/functions/lib/catalog.mjs`, so the functions answer it.

**3. PayPal (waiting for your PayPal Client ID)**

PayPal is built into the checkout and switches on as soon as `paypalClientId` at the top of `assets/js/site.js` is filled in (in the build, `src/site.js`). While it is empty, the PayPal choice stays hidden and the FAQ and search don't mention PayPal.

- **How it works.** When PayPal is chosen, PayPal's own yellow PayPal button takes the place of Place order. Pressing it first checks the delivery details (the PayPal window only opens when they are filled in), then opens PayPal's window for this exact bag: each piece, the delivery fee and the total in US dollars, with the order number. The customer logs in to PayPal and pays there. Back on the checkout, the thank-you screen shows and the order email goes out after the stars. PayPal doesn't ask for a delivery address: the one typed on the checkout is used. If the customer typed no email, the email on their PayPal account goes in the order email.
- **Every product, no Netlify.** PayPal's script runs in the customer's browser, so PayPal works for all four pieces without the payment server. It only loads once the customer chooses PayPal. Lebanon only, like card and cash; orders abroad still get a shipping quote.
- **Your order email.** The subject says "paid with PayPal". The Payment line says `PayPal, PAID $X` only when PayPal reports the full amount as completed, with the PayPal transaction number; otherwise `payment PENDING` (wait until PayPal shows it as completed) or `check this payment in your PayPal account`. **Always check in PayPal that the full amount arrived before you ship**: unlike card payments, there is no server double-checking the price.
- **If something goes wrong.** Closing the PayPal window, a declined payment or a PayPal error shows a short message (nothing was charged) with a WhatsApp button, and the customer can press PayPal again or choose another way to pay. If PayPal says it can't be used in that browser or country, the PayPal row hides itself.
- **Switching it on.** PayPal needs a PayPal Business account that can receive money. PayPal doesn't currently let accounts in Lebanon receive payments, so this needs an account that can. Then: go to developer.paypal.com, log in with that account, open Apps & Credentials, choose **Live**, Create App, and copy the **Client ID** into `paypalClientId`. The Client ID is public by design. **Never put the Secret anywhere in the site, and never send it to anyone.** For a practice run first, use a **Sandbox** app's Client ID and set `paypalTest: true` (the email then says PayPal TEST).

**Checkout look.** The checkout page uses a clean shop-checkout style: a white page, plain simple writing (the Inter font, like the rest of the site), each set of choices in one rounded box with the chosen row in blue, the card and PayPal logos on the right, and a blue button. These styles are at the end of `assets/css/site.css`.

Taking real money needs a Stripe account for a business in a country Stripe supports (check stripe.com/global; I couldn't find Lebanon on that list). Tip: in Stripe, turn on email notifications for successful payments, so Stripe tells you about each one too.

Prices for card payments are set in `netlify/functions/lib/catalog.mjs`, so a visitor can't change what they pay. If you change a price or the delivery fee, change it there and in `assets/js/site.js`.

## The four products

| Product | Price | Page | Size chart |
| --- | --- | --- | --- |
| +961 Hoodie, black | $19 | `hoodie.html` | Hoodies |
| +961 T-Shirt, white | $13 | `t-shirt.html` | T-Shirts |
| +961 Grey Hoodie (new) | $18 | `grey-hoodie.html` | Hoodies |
| +961 Essentials Tee, black (new) | $14 | `essentials-tee.html` | T-Shirts |

The grey hoodie and the Essentials tee are separate products (not colour options), each with its own page, photos, close-ups, shop card, search entry and footer link.

- **Paying for the new pieces.** Cash on delivery, WhatsApp and PayPal (once switched on) work for them straight away. Card turns on by itself once the next Netlify update is live (the new price list in `catalog.mjs` goes out with it): the checkout asks Netlify which products it can charge for (`products` in `/api/stripe-config`). Until then, a bag with a new piece shows the Credit card row greyed out, with "Card payment for the new pieces is not ready yet" under the choices, and cash on delivery is chosen. The old Stripe payment links only ever cover the black hoodie and the white t-shirt.
- **Sizes.** The new pieces use the same size charts as the black hoodie and the white t-shirt (the Size Guide says so). If their measurements are different, send the chart and it gets its own table.
- **Fabric and stock.** The new pieces show no "Fabric & material" section and no "left" label yet, because I don't know them. Add `fabricName`, `fabric` and `stock` to `greyhoodie` and `essentials` in `P` in the build script (like the black hoodie) and they appear.
- **Orders app.** The +961 Orders app and the daily backup check list them by name ("1 Grey Hoodie, size M", "2 Essentials Tee, size L") and count them in Hoodies sold and T-shirts sold. PayPal orders show as "PayPal" in the Payment column, with "Check PayPal before shipping" in their notes.
- **Photos.** From your four photos on white: front and back cut out like the other products (`assets/img/greyhoodie-*.webp`, `essentials-*.webp`), close-ups (`detail-gh-*`, `detail-ess-*`) and link-preview pictures (`og-greyhoodie.jpg`, `og-essentials.jpg`). The style quiz still suggests only the black hoodie and the white t-shirt.

## Your money app: +961 Online Money Finances

Open **https://961-official.netlify.app/money**. Only you can open it: it asks for your password first.

- **Ready to send**: money from Apple Pay and card orders that you can send now. **On the way**: newer payments; Stripe holds new payments for a few days before they can be sent.
- **Total made**: what customers paid by Apple Pay and card (before Stripe's fees), with Apple Pay and card counted separately.
- **Orders paid by Apple Pay or card**: name, order number, date, how they paid (Apple Pay, Visa, Mastercard) and the amount, with tabs for All, Apple Pay and Card. Cash on delivery orders never reach Stripe, so they are never in this list. PayPal payments go straight to your PayPal account, so they are not in this app either (Apple Pay stopped on 20 December 2026; earlier Apple Pay payments still show here).
- **Send money**: sends all the money that is ready to your one card, after asking you first. Pressing twice never sends twice.
- **Keep money here until I press Send money**: shown if Stripe is sending money by itself; one press switches that off (Stripe's "manual payouts"). Do it once in test mode (done) and once again after switching to the live keys.
- **Your card**: the card or bank account the money goes to. You add or change it on Stripe's secure page (Settings > Payouts); the app sends only to that one. Money can go to a debit card or bank account, not into a credit card.
- **Lock** closes the app on that device; it also locks by itself after 12 hours.

**Setting your password (once).** In Netlify, open the 961-official project > Project configuration > Environment variables > Add a variable: key `MONEY_PASSWORD`, value your password (at least 12 characters, not used anywhere else). Then deploy the project again (Netlify reads new settings on the next deploy). Never put the password in the website files or in a chat. To change it later, edit the same variable and deploy again: every device that had the app open is locked out.

**Put it in your Mac's Dock:** open the address in Safari, then File > Add to Dock. **On iPhone:** open it in Safari, tap Share > Add to Home Screen.

How it works: Stripe holds the money and sends it; the app only asks Stripe, using the secret key that is already in Netlify (`STRIPE_SECRET_KEY`). The files are `netlify/functions/money-app.mjs` (the screen and its icon), `money-login.mjs` (the password), `money-api.mjs` (the numbers, Send money and Keep money here) and `lib/money*.mjs`. The app shows no customer card numbers, emails or phone numbers. While the Stripe keys are test keys, the app shows test money and says so.

Real money: the app shows and sends real money as soon as the Stripe keys in Netlify are live keys. Stripe only pays out to a bank account or debit card in the country of your Stripe account (the account is set up as a US account in test mode).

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

- The whole site is white with black writing (since 17 December 2026). The sections that used to be black or silver are white now, with a thin grey line between them. These styles are the last block in `assets/css/site.css` ("All white"); remove that block to go back to black and silver.
- The t-shirt and hoodie photos come from your studio photo of the white tee and black hoodie (front and back). Each piece was cut out, enlarged and sharpened, with clean edges and a soft shadow. Nothing about the clothes was changed.
- Every product photo has a see-through background, so the page's own colour (now white) shows behind the clothes.
- The close-ups (`assets/img/detail-*.webp`) are cut from that same studio photo, framed so the edge of each piece sits on the page colour (they are see-through too).
- The hoodie poster at the top of the home page (`assets/img/hero-hoodie-*.webp`) had its peach background taken out, keeping the clothes, text and shadows.
- The model shots (`assets/img/model-front-*.webp`, `model-back-*.webp`) are cut from your hoodie poster.
- The full-set photos (`assets/img/flat-hoodie-*.webp`, `flat-tee-*.webp`) show the front and back side by side, see-through, on the page colour.
- All the writing on the site uses the plain Inter font, the same simple letters as the checkout (since 17 December 2026; before that it was the Nanum Pen Script handwriting). The +961 logo keeps its EB Garamond letters. This is the last block in `assets/css/site.css` ("Simple writing everywhere"). The pen lines and round stamp are drawn in code, so they add almost nothing to loading time.
- New real photos would make the site even stronger: someone wearing the t-shirt, fabric close-ups, or the pieces out in Beirut. Send them and they can replace any photo above at the same file names.

## Publishing

1. The shop is on GitHub Pages: pushing to the `main` branch publishes it. Only the three small card payment functions need Netlify (see step 2 above); every other part of the site works on any static host.
2. Connect your domain.
3. Once the site is live, make the link previews work everywhere: in each HTML file, change the `og:image` path from `assets/img/og-home.jpg` to the full address, for example `https://yourdomain.com/assets/img/og-home.jpg`. WhatsApp and Instagram need the full address to show the preview image.

The site has no animations and nothing reacts to scrolling: pages, menus and pop-ups open instantly, the top bar stays the same, and the WhatsApp shortcut sits in the top bar next to the bag. If you open the files straight from your computer, links still work but load as normal pages.

## Libraries

- No animation libraries are loaded (the site has no animations).
- Fonts: Nanum Pen Script (all the writing) and EB Garamond (the +961 logo), served from `assets/fonts/`.
