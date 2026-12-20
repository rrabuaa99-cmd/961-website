// +961: tells the checkout whether card payments are ready, and gives it the Stripe PUBLISHABLE key
// (the public one, made to be shown in web pages). Runs on Netlify at /api/stripe-config.
//
// Set both keys in Netlify: Site configuration > Environment variables
//   STRIPE_SECRET_KEY      = sk_test_... (sk_live_... when you go live). Never put this one in the website files.
//   STRIPE_PUBLISHABLE_KEY = pk_test_... (pk_live_... when you go live)
// Both must be test keys, or both live keys.

import { json, preflight, keyMode, PRODUCTS } from './lib/catalog.mjs';

export default async (req) => {
  if (req.method === 'OPTIONS') return preflight(req);
  if (req.method !== 'GET') return json({ error: 'Use GET.' }, 405, req);
  const pk = String(process.env.STRIPE_PUBLISHABLE_KEY || '').trim();
  const sk = String(process.env.STRIPE_SECRET_KEY || '').trim();
  const pkMode = keyMode(pk), skMode = /^(sk|rk)_/.test(sk) ? keyMode(sk) : '';
  if (!pkMode || !skMode || !/^pk_/.test(pk) || pkMode !== skMode) return json({ ready: false }, 200, req);
  // products: the items these functions can charge for, so the checkout offers card and Apple Pay only for those
  return json({ ready: true, publishableKey: pk, test: pkMode === 'test', products: Object.keys(PRODUCTS) }, 200, req);
};

export const config = { path: '/api/stripe-config' };
