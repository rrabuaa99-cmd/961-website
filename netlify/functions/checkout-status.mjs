// +961: asks Stripe whether an Apple Pay payment on Stripe's page really went through,
// before the order email says PAID. While the scan-with-iPhone code is on screen, the checkout asks
// every few seconds, so it can say thank you as soon as the customer has paid on their iPhone.
// Runs on Netlify at /api/checkout-status?session_id=cs_... and uses the same STRIPE_SECRET_KEY as create-payment.

import { json, preflight, keyMode, stripeReason, clean } from './lib/catalog.mjs';

const STRIPE_API_VERSION = '2026-11-18.endive';

export default async (req) => {
  if (req.method === 'OPTIONS') return preflight(req);
  if (req.method !== 'GET') return json({ error: 'Use GET.' }, 405, req);

  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return json({ error: 'Apple Pay is not set up yet.' }, 503, req);

  const id = new URL(req.url).searchParams.get('session_id') || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return json({ error: 'Invalid session.' }, 400, req);

  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}?expand[]=payment_intent.payment_method`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION }
  });
  const s = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Stripe error', res.status, s.error && s.error.message);
    return json({ error: 'Could not check the payment.', reason: stripeReason(res, s) }, 502, req);
  }
  // Only what the checkout needs. No card details ever leave the server. Once paid (and only for a day), the
  // name, phone number, email and delivery address the customer gave on Stripe's page come back, so the
  // order email can say where to deliver an order paid by scanning the code.
  const out = { status: s.status, paymentStatus: s.payment_status, amount: s.amount_total || 0, currency: s.currency, order: s.client_reference_id || '', test: s.livemode === false };
  if (s.status === 'complete' && s.created && Date.now() / 1000 - s.created < 86400) {
    const ship = (s.collected_information && s.collected_information.shipping_details) || s.shipping_details || null;
    const cd = s.customer_details || {};
    const a = (ship && ship.address) || {};
    out.details = {
      name: clean((ship && ship.name) || cd.name, 200),
      phone: clean(cd.phone, 60),
      email: clean(cd.email, 200),
      line1: clean(a.line1, 200),
      line2: clean(a.line2, 200),
      city: clean(a.city, 200),
      state: clean(a.state, 200),
      country: clean(a.country, 2)
    };
    // whether it was paid with Apple Pay or with a card typed in (only the word, never card details)
    const pm = s.payment_intent && s.payment_intent.payment_method;
    if (pm && pm.type === 'card') out.paidWith = pm.card && pm.card.wallet && (pm.card.wallet.type === 'google_pay' || pm.card.wallet.type === 'apple_pay') ? pm.card.wallet.type : 'card';
  }
  return json(out, 200, req);
};

export const config = { path: '/api/checkout-status' };
