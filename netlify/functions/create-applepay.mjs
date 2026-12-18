// +961: starts an Apple Pay payment for the customer's bag on Stripe's own secure payment page.
// Runs on Netlify at /api/create-applepay. Stripe's page shows the Apple Pay button on an iPhone, an iPad
// and Safari on a Mac. On other computers the checkout shows a code to scan with an iPhone, which opens
// this same page on the iPhone (through /api/applepay-open).
//
// Uses the same STRIPE_SECRET_KEY as create-payment. Prices come from lib/catalog.mjs, on the server,
// so a visitor cannot change what they pay.

import { cleanItems, itemsCents, PRODUCTS, COLOURS, DELIVERY_LEBANON_CENTS, FREE_DELIVERY_OVER_CENTS, ALLOWED_ORIGINS, clean, json, preflight, keyMode, stripeReason } from './lib/catalog.mjs';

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
  const delivery = subtotal > FREE_DELIVERY_OVER_CENTS ? 0 : DELIVERY_LEBANON_CENTS;

  const order = body.order || {};
  const ref = clean(order.ref, 40) || 'web';
  const summary = items.map((i) => `${i.qty} x ${PRODUCTS[i.id].name} (${COLOURS[i.id][i.colour]}, ${i.size})`).join(', ');

  const params = new URLSearchParams();
  params.append('mode', 'payment');
  // Which payment methods Stripe's page offers comes from the Stripe dashboard (Settings > Payment methods).
  // Apple Pay must be switched on there.
  params.append('client_reference_id', ref);
  // back to the shop after paying (or after pressing back on Stripe's page); &on=phone tells the iPhone
  // that scanned the code that the order confirmation is on the computer
  const phone = onPhone ? '&on=phone' : '';
  params.append('success_url', `${page}?applepay=paid${phone}&session_id={CHECKOUT_SESSION_ID}`);
  params.append('cancel_url', `${page}?applepay=back${phone}`);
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
    params.append(`line_items[${d}][price_data][product_data][name]`, 'Delivery in Lebanon');
  }

  // Scanned with an iPhone: the code shows as soon as Apple Pay is chosen, before the customer may have typed
  // their details, so Stripe's page asks for the name, phone number and delivery address (Apple Pay fills them
  // in from the iPhone). Delivery is in Lebanon only.
  if (onPhone) {
    params.append('shipping_address_collection[allowed_countries][0]', 'LB');
    params.append('phone_number_collection[enabled]', 'true');
  }

  const email = clean(order.email, 200);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) params.append('customer_email', email);

  // Order details appear on the payment in your Stripe dashboard.
  const meta = {
    order: ref,
    items: clean(summary, 450),
    delivery: delivery ? `$${delivery / 100}` : 'Free',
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
  if (!res.ok || !/^cs_(test|live)_/.test(data.id || '') || !/^https:\/\//.test(data.url || '')) {
    console.error('Stripe error', res.status, data.error && data.error.message);
    return json({ error: 'Apple Pay could not start.', reason: stripeReason(res, data) }, 502, req);
  }
  // only what the checkout needs
  return json({ id: data.id, url: data.url, amount: data.amount_total, currency: data.currency }, 200, req);
};

export const config = { path: '/api/create-applepay' };
