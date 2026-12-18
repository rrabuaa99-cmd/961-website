// +961: checks that the shop's Apple Pay page address (961-official.netlify.app) is registered with Stripe for
// Apple Pay, registers it if not, and says whether Apple Pay is active there. Open
// https://961-official.netlify.app/api/applepay-domain once after switching Netlify to the live Stripe keys.
// It only ever registers this one address, so it is safe to leave open. Uses STRIPE_SECRET_KEY.

import { keyMode } from './lib/catalog.mjs';
import { applePayDomain } from './lib/applepay-domain.mjs';

const out = (data, status) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'GET') return out({ error: 'Use GET.' }, 405);
  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return out({ error: 'Stripe is not set up yet.' }, 503);
  try {
    const r = await applePayDomain(secret, { validate: true });
    return out({ ...r, mode: keyMode(secret) }, 200);
  } catch (e) {
    console.error('Stripe error', e.message);
    return out({ error: String(e.message || e) }, 502);
  }
};

export const config = { path: '/api/applepay-domain' };
