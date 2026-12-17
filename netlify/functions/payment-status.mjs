// +961: asks Stripe whether a card payment really went through, before the order email says PAID.
// Runs on Netlify at /api/payment-status?id=pi_... and uses the same STRIPE_SECRET_KEY as create-payment.

import { json, preflight, keyMode, stripeReason } from './lib/catalog.mjs';

const STRIPE_API_VERSION = '2026-11-18.endive';

export default async (req) => {
  if (req.method === 'OPTIONS') return preflight(req);
  if (req.method !== 'GET') return json({ error: 'Use GET.' }, 405, req);

  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return json({ error: 'Card payments are not set up yet.' }, 503, req);

  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^pi_[A-Za-z0-9]{10,200}$/.test(id)) return json({ error: 'Invalid payment.' }, 400, req);

  const res = await fetch(`https://api.stripe.com/v1/payment_intents/${id}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION }
  });
  const p = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Stripe error', res.status, p.error && p.error.message);
    return json({ error: 'Could not check the payment.', reason: stripeReason(res, p) }, 502, req);
  }
  // Only what the checkout needs: no customer or card details leave the server.
  return json({ status: p.status, amount: p.amount_received || 0, currency: p.currency, order: (p.metadata && p.metadata.order) || '', test: p.livemode === false }, 200, req);
};

export const config = { path: '/api/payment-status' };
