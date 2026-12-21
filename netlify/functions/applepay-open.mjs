// +961: the address inside the scan-with-iPhone code. The iPhone's camera opens it, and it shows the shop's
// own small Apple Pay page for that order (lib/paypage.mjs): the total and Stripe's Apple Pay button, so one
// tap opens Apple Pay on the iPhone. Codes made before 18 December 2026 still go on to Stripe's payment page.
// Runs on Netlify at /api/applepay-open/cs_... and uses STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY.
// (The order's code is part of the path, not after a ?, because Netlify would add a ?... onto Stripe's address.)

import { keyMode } from './lib/catalog.mjs';
import { payPage } from './lib/paypage.mjs';

const STRIPE_API_VERSION = '2026-11-18.endive';

// a small plain page for when Stripe's page can't open (already paid, too old, or not set up)
function page(title, text, status) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | +961</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fff;color:#0a0a0a;font:16px/1.5 "Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}main{max-width:26rem;padding:32px 24px;text-align:center}p.brand{margin:0 0 24px;font-weight:600;letter-spacing:.04em}h1{margin:0 0 8px;font-size:22px;font-weight:600}p{margin:0;color:rgba(10,10,10,.76)}</style></head>
<body><main><p class="brand">+961</p><h1>${title}</h1><p>${text}</p></main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}

export default async (req) => {
  if (req.method !== 'GET') return page('Something went wrong', 'Go back to the checkout and try again.', 405);

  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return page('Google Pay is not available', 'Go back to the checkout and choose another way to pay.', 503);

  const id = new URL(req.url).pathname.split('/').pop() || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return page('This page does not work', 'Go back to the +961 checkout and press Pay now again. Nothing was charged.', 400);

  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}?expand[]=line_items`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION }
  });
  const s = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Stripe error', res.status, s.error && s.error.message);
    return page('Something went wrong', 'Go back to the +961 checkout and press Pay now again. Nothing was charged.', 502);
  }
  if (s.status === 'complete') {
    if (new URL(req.url).searchParams.has('done')) return page('Payment done', 'Your order is confirmed on the +961 checkout, in the tab where you ordered. You can close this page.', 200);
    return page('Already paid', 'This order is paid. Your order confirmation is on the screen where you ordered. You can close this page.', 200);
  }
  const expired = () => page('This page has expired', 'Google Pay pages work for one hour. Nothing was charged. Go back to the +961 checkout and press Pay now again.', 410);
  if (s.status !== 'open') return expired();
  if (s.ui_mode === 'elements' && s.client_secret) {
    const pk = String(process.env.STRIPE_PUBLISHABLE_KEY || '').trim();
    if (!/^pk_/.test(pk) || keyMode(pk) !== keyMode(secret)) return page('Google Pay is not available', 'Go back to the checkout and choose another way to pay.', 503);
    // a payment page runs only its own code and Stripe's (nothing added by the host)
    const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(18))).toString('base64');
    return new Response(payPage(s, pk, nonce), { status: 200, headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': `script-src 'nonce-${nonce}' https://js.stripe.com https://*.js.stripe.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`
    } });
  }
  if (!/^https:\/\//.test(s.url || '')) return expired();
  return new Response(null, { status: 302, headers: { Location: s.url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
};

export const config = { path: '/api/applepay-open/:id' };
