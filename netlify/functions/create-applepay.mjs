// +961: starts an Apple Pay payment for the customer's bag (the Apple Pay express checkout button).
// Runs on Netlify at /api/create-applepay.
// On an iPhone, an iPad and Safari on a Mac, the customer goes to Stripe's own secure payment page, which
// shows the Apple Pay button. On other computers the checkout shows a code to scan with an iPhone; the code
// opens the shop's own small Apple Pay page (/api/applepay-open), which shows just the Apple Pay button.
//
// Uses the same STRIPE_SECRET_KEY as create-payment. Prices come from lib/catalog.mjs, on the server,
// so a visitor cannot change what they pay.

import { cleanItems, itemsCents, PRODUCTS, COLOURS, deliveryCents, deliveryCode, ALLOWED_ORIGINS, clean, json, preflight, keyMode, stripeReason } from './lib/catalog.mjs';
import { PAY_ORIGIN, ensureApplePayDomain } from './lib/applepay-domain.mjs';

const STRIPE_API_VERSION = '2026-11-18.endive';

// Stripe sends the customer back to the shop's checkout page, and only to the shop's own address
function checkoutPage(raw) {
  let u;
  try { u = new URL(String(raw || '')); } catch { return ''; }
  if (!ALLOWED_ORIGINS.includes(u.origin) || !/^\/[A-Za-z0-9._\/-]*checkout(\.html)?$/.test(u.pathname)) return '';
  return u.origin + u.pathname;
}

export default async (req) => {
  if (req.method === 'OPTIONS') return preflight(req);
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405, req);

  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return json({ error: 'Apple Pay is not set up yet.' }, 503, req);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400, req);
  }

  const items = cleanItems(body.items);
  if (!items.length) return json({ error: 'Your bag is empty.' }, 400, req);
  const page = checkoutPage(body.back);
  if (!page) return json({ error: 'Invalid request.' }, 400, req);
  const onPhone = body.on === 'phone';   // paid on an iPhone after scanning the code on a computer

  // delivery in Lebanon: the bag, plus delivery unless the order gets it free
  const subtotal = itemsCents(items);
  const code = deliveryCode(body.code);   // a free-delivery discount code, if the customer applied one
  const delivery = deliveryCents(subtotal, body.ship, code);

  const order = body.order || {};
  const ref = clean(order.ref, 40) || 'web';
  const summary = items.map((i) => `${i.qty} x ${PRODUCTS[i.id].name} (${COLOURS[i.id][i.colour]}, ${i.size})`).join(', ');

  const params = new URLSearchParams();
  params.append('mode', 'payment');
  // Which payment methods Stripe's page offers comes from the Stripe dashboard (Settings > Payment methods).
  // Apple Pay must be switched on there.
  params.append('client_reference_id', ref);
  if (onPhone) {
    // paid on the shop's own Apple Pay page (Stripe's Apple Pay button inside it), not on Stripe's page.
    // Apple Pay is a card payment, so only cards are offered there.
    params.append('ui_mode', 'elements');
    params.append('allowed_payment_method_types[0]', 'card');
    params.append('wallet_options[link][display]', 'never');
    // only used when a bank asks the customer to confirm a card payment on its own page
    params.append('return_url', `${PAY_ORIGIN}/api/applepay-open/{CHECKOUT_SESSION_ID}?done=1`);
  } else {
    // back to the shop after paying (or after pressing back on Stripe's page)
    params.append('success_url', `${page}?applepay=paid&session_id={CHECKOUT_SESSION_ID}`);
    params.append('cancel_url', `${page}?applepay=back`);
  }
  // the code and Stripe's page work for one hour
  params.append('expires_at', String(Math.floor(Date.now() / 1000) + 3600));

  items.forEach((item, n) => {
    const p = PRODUCTS[item.id];
    params.append(`line_items[${n}][quantity]`, String(item.qty));
    params.append(`line_items[${n}][price_data][currency]`, 'usd');
    params.append(`line_items[${n}][price_data][unit_amount]`, String(p.cents));
    params.append(`line_items[${n}][price_data][product_data][name]`, `${p.name} (${COLOURS[item.id][item.colour]}, ${item.size})`);
  });
  if (delivery) {
    const d = items.length;
    params.append(`line_items[${d}][quantity]`, '1');
    params.append(`line_items[${d}][price_data][currency]`, 'usd');
    params.append(`line_items[${d}][price_data][unit_amount]`, String(delivery));
    params.append(`line_items[${d}][price_data][product_data][name]`, body.ship === 'express' ? 'Express delivery in Lebanon' : 'Delivery in Lebanon');
  }

  // Scanned with an iPhone: the code shows as soon as Apple Pay is chosen, before the customer may have typed
  // their details, so Apple Pay on the iPhone asks for the name, phone number and delivery address (filled in
  // from the iPhone). Delivery is in Lebanon only.
  // (In practice mode a US address is taken too, so the owner can try it with any wallet address.)
  if (onPhone) {
    params.append('shipping_address_collection[allowed_countries][0]', 'LB');
    if (keyMode(secret) === 'test') params.append('shipping_address_collection[allowed_countries][1]', 'US');
    params.append('phone_number_collection[enabled]', 'true');
  }

  const email = clean(order.email, 200);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) params.append('customer_email', email);

  // Order details appear on the payment in your Stripe dashboard.
  const meta = {
    order: ref,
    items: clean(summary, 450),
    delivery: (body.ship === 'express' ? 'Express ' : '') + (delivery ? `$${delivery / 100}` : code ? `Free (code ${code})` : 'Free'),
    code,
    name: clean(order.name, 200),
    phone: clean(order.phone, 60),
    city: clean(order.city, 200),
    address: clean(order.address),
    notes: clean(order.notes)
  };
  for (const [key, value] of Object.entries(meta)) {
    if (!value) continue;
    params.append(`metadata[${key}]`, value);
    params.append(`payment_intent_data[metadata][${key}]`, value);
  }
  params.append('payment_intent_data[description]', `+961 order ${ref}`);

  // the Apple Pay page's address must be registered with Stripe for Apple Pay (checked once, at the same time)
  const domain = onPhone ? ensureApplePayDomain(secret) : null;
  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Stripe-Version': STRIPE_API_VERSION
    },
    body: params
  });
  const data = await res.json().catch(() => ({}));
  if (domain) {
    const d = await domain;
    if (d.error || d.applePay !== 'active') console.error('Apple Pay page address', JSON.stringify(d));
  }
  const url = onPhone ? `${PAY_ORIGIN}/api/applepay-open/${data.id}` : data.url;
  if (!res.ok || !/^cs_(test|live)_/.test(data.id || '') || !/^https:\/\//.test(url || '') || (onPhone && !data.client_secret)) {
    console.error('Stripe error', res.status, data.error && data.error.message);
    return json({ error: 'Apple Pay could not start.', reason: stripeReason(res, data) }, 502, req);
  }
  // only what the checkout needs
  return json({ id: data.id, url, amount: data.amount_total, currency: data.currency }, 200, req);
};

export const config = { path: '/api/create-applepay' };
