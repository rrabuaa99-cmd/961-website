// +961: checks that the shop's Apple Pay page address (961-official.netlify.app) is registered with Stripe for
// Apple Pay, registers it if not, and says whether Apple Pay is active there. Open
// https://961-official.netlify.app/api/applepay-domain once after switching Netlify to the live Stripe keys.
// It only ever registers this one address, so it is safe to leave open. Uses STRIPE_SECRET_KEY.

import { keyMode } from './lib/catalog.mjs';
import { applePayDomain, SHOP_HOST } from './lib/applepay-domain.mjs';

const out = (data, status) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'GET') return out({ error: 'Use GET.' }, 405);
  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return out({ error: 'Stripe is not set up yet.' }, 503);
  try {
    const r = await applePayDomain(secret, { validate: true });
    // the shop's own address, for the Google Pay express checkout button (registered here if it is missing)
    let shop = null;
    try { const s = await applePayDomain(secret, { host: SHOP_HOST }); shop = { domain: s.domain, enabled: s.enabled, googlePay: s.googlePay, googlePayError: s.googlePayError }; }
    catch (e) { shop = { error: String(e.message || e) }; }
    // is Google Pay switched on in Stripe's payment method settings (Settings > Payment methods)?
    // With ?googlepay=on it is switched on in the default settings (the +961 Google Pay page needs it); otherwise only read.
    let wallets = null, switched = null;
    try {
      const H = { Authorization: `Bearer ${secret}`, 'Stripe-Version': '2026-11-18.endive' };
      const list = () => fetch('https://api.stripe.com/v1/payment_method_configurations?limit=10', { headers: H }).then((res) => res.json());
      let j = await list();
      const def = (j.data || []).find((c) => c.is_default);
      if (new URL(req.url).searchParams.get('googlepay') === 'on' && def && !(def.google_pay && def.google_pay.display_preference && def.google_pay.display_preference.value === 'on')) {
        const up = await fetch(`https://api.stripe.com/v1/payment_method_configurations/${def.id}`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ 'google_pay[display_preference][preference]': 'on' }) });
        const u = await up.json().catch(() => ({}));
        switched = up.ok ? 'Google Pay switched on' : 'Stripe said: ' + ((u.error && u.error.message) || up.status);
        j = await list();
      }
      wallets = (j.data || []).map((c) => ({ name: c.name, isDefault: !!c.is_default, active: !!c.active,
        googlePay: c.google_pay ? { available: !!c.google_pay.available, preference: c.google_pay.display_preference && c.google_pay.display_preference.value } : null,
        applePay: c.apple_pay ? { available: !!c.apple_pay.available, preference: c.apple_pay.display_preference && c.apple_pay.display_preference.value } : null }));
    } catch (e) { wallets = 'could not read: ' + String(e.message || e); }
    return out({ ...r, mode: keyMode(secret), wallets, switched, shop }, 200);
  } catch (e) {
    console.error('Stripe error', e.message);
    return out({ error: String(e.message || e) }, 502);
  }
};

export const config = { path: '/api/applepay-domain' };
