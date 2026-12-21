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
| Credit card (Visa / Mastercard) | Card on delivery, Lebanon only: Place order, then a thank-you screen saying they pay by Visa or Mastercard when the order arrives. Nothing is charged online and no card number is typed on the site; you take the card payment at the door with a card machine (or a tap-to-pay phone app). The email says "Card on delivery (Visa / Mastercard), collect $X with the card machine". |
| PayPal | Once switched on (step 2 below): choosing PayPal puts PayPal's own yellow PayPal button in place of Place order. Pressing it checks the delivery details, then opens PayPal's window for this exact bag; they log in to PayPal and pay there. Back on the checkout they see the thank-you screen, and your email says "paid with PayPal" with the PayPal transaction number. Works for every product. |
| Outside Lebanon | Place order with nothing charged. You contact them with the shipping cost and how to pay. |

**Star rating.** Each order sends ONE email, with the star rating on its last line. The customer presses Place order and sees the thank-you screen straight away. Two seconds later a small window asks "How was ordering from +961?" with 1 to 5 stars and two buttons, Not now and Submit (Submit only works once they pick a star). As soon as they press either button, the order email goes out: order number, items, totals, the customer's details, payment, and then the star rating. The subject says the result too, for example "New +961 order 961-AB12C: $49, Cash on delivery, rated 4 out of 5 stars", or "rating skipped" if they press Not now. If they close the page, switch apps or go to another page before answering, the order is sent at once with "Skipped (left the page before rating)". If they leave the stars open without answering, it is sent after 3 minutes with "Skipped (no answer within 3 minutes)". If the customer's internet drops at that moment, the thank-you screen says the order has not reached you yet and shows Try again and Send my order on WhatsApp. Orders sent through WhatsApp have no rating.

WhatsApp is a second option: a "Prefer WhatsApp?" link under the main button sends the same order as a WhatsApp message. The product pages and the bag also keep their "Order on WhatsApp" buttons.

## Switching on email orders and PayPal

These settings are at the top of `assets/js/site.js`, inside `CONFIG`.

**1. Orders by email (already set up)**

Every order is emailed to **your Gmail inbox** through Web3Forms (web3forms.com, free). Each email lists the order number, order summary, subtotal, delivery fee, total, full name, phone number, email, delivery (Lebanon or the country abroad), city or area, full address, order notes and payment. If the customer gave an email, pressing Reply answers them.

The access key is `web3formsKey` in `assets/js/site.js`. It is linked to your Gmail address and is public by design. To send orders to another inbox, create a new key at web3forms.com with that address and replace it.

**No Stripe on the checkout (since 20 December 2026)**

You asked for no Stripe on the checkout, so it has none: no Stripe card form, no Stripe script, no Stripe payment links, and the checkout no longer calls the Netlify payment server. In Lebanon customers pay on delivery, by Visa / Mastercard (with your card machine) or in cash; abroad, they pay after your shipping quote; and WhatsApp orders still work. Paying by card online (before delivery) would need another payment company, with your own account there, added to the checkout.

The Netlify project **961-official** (https://961-official.netlify.app) still holds the old payment functions in `netlify/functions` and your money app (below). Nothing on the shop uses those functions any more.

**2. PayPal (off for now: you chose to skip it on 20 December 2026)**

PayPal is built into the checkout and switches on as soon as `paypalClientId` at the top of `assets/js/site.js` is filled in (in the build, `src/site.js`). While it is empty, the PayPal choice stays hidden and the FAQ, search and privacy page don't mention PayPal. It is empty now, so customers see Credit card (on delivery) and Cash on delivery.

- **How it works.** When PayPal is chosen, PayPal's own yellow PayPal button takes the place of Place order. Pressing it first checks the delivery details (the PayPal window only opens when they are filled in), then opens PayPal's window for this exact bag: each piece, the delivery fee and the total in US dollars, with the order number. The customer logs in to PayPal and pays there. Back on the checkout, the thank-you screen shows and the order email goes out after the stars. PayPal doesn't ask for a delivery address: the one typed on the checkout is used. If the customer typed no email, the email on their PayPal account goes in the order email.
- **Every product, no Netlify.** PayPal's script runs in the customer's browser, so PayPal works for every product without the payment server. It only loads once the customer chooses PayPal. Lebanon only, like cash; orders abroad still get a shipping quote.
- **Your order email.** The subject says "paid with PayPal". The Payment line says `PayPal, PAID $X` only when PayPal reports the full amount as completed, with the PayPal transaction number; otherwise `payment PENDING` (wait until PayPal shows it as completed) or `check this payment in your PayPal account`. **Always check in PayPal that the full amount arrived before you ship**: there is no server double-checking the price. In the +961 Orders app, PayPal orders show as "PayPal" in the Payment column, with "Check PayPal before shipping" in their notes.
- **If something goes wrong.** Closing the PayPal window, a declined payment or a PayPal error shows a short message (nothing was charged) with a WhatsApp button, and the customer can press PayPal again or choose another way to pay. If PayPal says it can't be used in that browser or country, the PayPal row hides itself.
- **Switching it on.** PayPal needs a PayPal Business account that can receive money. PayPal doesn't currently let accounts in Lebanon receive payments, so this needs an account that can. Then: go to developer.paypal.com, log in with that account, open Apps & Credentials, choose **Live**, Create App, and copy the **Client ID** into `paypalClientId`. The Client ID is public by design. **Never put the Secret anywhere in the site, and never send it to anyone.** For a practice run first, use a **Sandbox** app's Client ID and set `paypalTest: true` (the email then says PayPal TEST).

**Checkout look.** The checkout page uses a clean shop-checkout style: a white page, plain simple writing (the Inter font, like the rest of the site), each set of choices in one rounded box with the chosen row in blue, a small logo on the right (a dollar bill for cash, the PayPal mark for PayPal), and a blue button. These styles are at the end of `assets/css/site.css`.

## Your money app: +961 Online Money Finances

Open **https://961-official.netlify.app/money**. Only you can open it: it asks for your password first. It shows money from the card and Apple Pay payments the checkout took through Stripe before 20 December 2026; the checkout takes no Stripe payments now, so nothing new arrives here.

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
| Delivery fee: $4 in Lebanon | `assets/js/site.js` (`deliveryLebanon`), plus the text on Shop, product pages, FAQ and Checkout |
| Free delivery in Lebanon on orders over $99 | `assets/js/site.js` (`freeDeliveryOver`), plus the text in the home page ticker, Shop, product pages and FAQ. The bag shows how much is left to get it. |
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

1. The shop is on GitHub Pages: pushing to the `main` branch publishes it. The whole shop works on any static host; it needs no Netlify.
2. Connect your domain.
3. Once the site is live, make the link previews work everywhere: in each HTML file, change the `og:image` path from `assets/img/og-home.jpg` to the full address, for example `https://yourdomain.com/assets/img/og-home.jpg`. WhatsApp and Instagram need the full address to show the preview image.

The site has no animations and nothing reacts to scrolling: pages, menus and pop-ups open instantly, the top bar stays the same, and the WhatsApp shortcut sits in the top bar next to the bag. If you open the files straight from your computer, links still work but load as normal pages.

## Libraries

- No animation libraries are loaded (the site has no animations).
- Fonts: Nanum Pen Script (all the writing) and EB Garamond (the +961 logo), served from `assets/fonts/`.
