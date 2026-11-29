// +961: asks Stripe whether a card payment really went through, before the order email says PAID.
// This runs on Netlify as a serverless function at /api/checkout-status?session_id=cs_...
// It uses the same STRIPE_SECRET_KEY environment variable as create-checkout.

import { json } from './lib/catalog.mjs';

const STRIPE_API_VERSION = '2026-11-18.endive';

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'Use GET.' }, 405);

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return json({ error: 'Card payments are not set up yet.' }, 503);

  const id = new URL(req.url).searchParams.get('session_id') || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return json({ error: 'Invalid session.' }, 400);

  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION }
  });
  const s = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Stripe error', res.status, s.error && s.error.message);
    return json({ error: 'Could not check the payment.' }, 502);
  }
  // Only what the checkout page needs: no customer or card details leave the server.
  return json({ status: s.status, paymentStatus: s.payment_status, amountTotal: s.amount_total, currency: s.currency });
};

export const config = { path: '/api/checkout-status' };
