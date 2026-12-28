// +961: starts a card payment (Visa, Mastercard) for the customer's bag, for the card form inside the checkout.
// Runs on Netlify at /api/create-payment. The card number never comes here: it goes straight from the
// customer's browser to Stripe, in Stripe's own secure fields.
//
// Your Stripe SECRET key is never in the website files. Add it in Netlify:
//   Site configuration > Environment variables > STRIPE_SECRET_KEY = sk_test_... (sk_live_... when you go live)
//
// Prices come from lib/catalog.mjs, on the server, so a visitor cannot change what they pay.

import { cleanItems, itemsCents, PRODUCTS, COLOURS, deliveryCents, deliveryCode, clean, json, preflight, keyMode, stripeReason } from './lib/catalog.mjs';

const STRIPE_API_VERSION = '2026-11-18.endive';

export default async (req) => {
  if (req.method === 'OPTIONS') return preflight(req);
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405, req);

  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return json({ error: 'Card payments are not set up yet.' }, 503, req);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400, req);
  }

  const items = cleanItems(body.items);
  if (!items.length) return json({ error: 'Your bag is empty.' }, 400, req);

  // card payments are for delivery in Lebanon: the bag, plus delivery unless the order gets it free
  const subtotal = itemsCents(items);
  const code = deliveryCode(body.code);   // a free-delivery discount code, if the customer applied one
  const delivery = deliveryCents(subtotal, body.ship, code);
  const amount = subtotal + delivery;

  const order = body.order || {};
  const ref = clean(order.ref, 40) || 'web';
  const summary = items.map((i) => `${i.qty} x ${PRODUCTS[i.id].name} (${COLOURS[i.id][i.colour]}, ${i.size})`).join(', ');

  const params = new URLSearchParams();
  params.append('amount', String(amount));
  params.append('currency', 'usd');
  // Which payment methods are allowed comes from the Stripe dashboard (Settings > Payment methods);
  // this Stripe version no longer accepts a list here. The card form only ever confirms with a card.
  params.append('description', `+961 order ${ref}`);

  const email = clean(order.email, 200);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) params.append('receipt_email', email);

  // where the order goes, shown on the payment in your Stripe dashboard
  const name = clean(order.name, 200);
  const address = clean(order.address, 200);
  if (name && address) {
    params.append('shipping[name]', name);
    params.append('shipping[address][line1]', address);
    const city = clean(order.city, 200);
    if (city) params.append('shipping[address][city]', city);
    params.append('shipping[address][country]', 'LB');
    const phone = clean(order.phone, 60);
    if (phone) params.append('shipping[phone]', phone);
  }

  const meta = {
    order: ref,
    items: clean(summary, 450),
    delivery: (body.ship === 'express' ? 'Express ' : '') + (delivery ? `$${delivery / 100}` : code ? `Free (code ${code})` : 'Free'),
    code,
    name,
    phone: clean(order.phone, 60),
    city: clean(order.city, 200),
    address: clean(order.address),
    notes: clean(order.notes)
  };
  for (const [key, value] of Object.entries(meta)) {
    if (value) params.append(`metadata[${key}]`, value);
  }

  const res = await fetch('https://api.stripe.com/v1/payment_intents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Stripe-Version': STRIPE_API_VERSION
    },
    body: params
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.client_secret) {
    console.error('Stripe error', res.status, data.error && data.error.message);
    return json({ error: 'Card payment could not start.', reason: stripeReason(res, data) }, 502, req);
  }
  // only what the card form needs
  return json({ id: data.id, clientSecret: data.client_secret, amount: data.amount, currency: data.currency }, 200, req);
};

export const config = { path: '/api/create-payment' };
