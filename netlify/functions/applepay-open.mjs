// +961: the shop's own small Apple Pay page for one order (lib/paypage.mjs): the total and the Apple Pay
// button, so one tap opens Apple Pay. Pay now in the checkout opens it; after paying, the customer goes
// straight back to the checkout page, which confirms the order. (Older checkouts showed a code to scan with
// an iPhone, which opened this page too; payments made before 18 December 2026 go on to Stripe's page.)
// Runs on Netlify at /api/applepay-open/cs_... and uses STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY.
// (The order's code is part of the path, not after a ?, because Netlify would add a ?... onto Stripe's address.)

import { keyMode, ALLOWED_ORIGINS } from './lib/catalog.mjs';
import { payPage } from './lib/paypage.mjs';

const STRIPE_API_VERSION = '2026-11-18.endive';

// a small plain page for when Stripe's page can't open (already paid, too old, or not set up)
function page(title, text, status) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | +961</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fff;color:#0a0a0a;font:16px/1.5 "Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}main{max-width:26rem;padding:32px 24px;text-align:center}p.brand{margin:0 0 24px;font-weight:600;letter-spacing:.04em}h1{margin:0 0 8px;font-size:22px;font-weight:600}p{margin:0;color:rgba(10,10,10,.76)}</style></head>
<body><main><p class="brand">+961</p><h1>${title}</h1><p>${text}</p></main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}

// the shop's checkout page this payment came from (saved on it when it was made): only the shop's own address
function shopPage(raw) {
  let u;
  try { u = new URL(String(raw || '')); } catch { return ''; }
  if (!ALLOWED_ORIGINS.includes(u.origin) || !/^\/[A-Za-z0-9._\/-]*checkout(\.html)?$/.test(u.pathname) || u.search || u.hash) return '';
  return u.origin + u.pathname;
}

export default async (req) => {
  if (req.method !== 'GET') return page('Something went wrong', 'Go back to the checkout and try again.', 405);

  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!/^(sk|rk)_/.test(secret) || !keyMode(secret)) return page('Apple Pay is not available', 'Go back to the checkout and choose another way to pay.', 503);

  const id = new URL(req.url).pathname.split('/').pop() || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return page('This code does not work', 'Go back to the checkout and choose Apple Pay again for a new code.', 400);

  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}?expand[]=line_items`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION }
  });
  const s = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Stripe error', res.status, s.error && s.error.message);
    return page('Something went wrong', 'Go back to the checkout and choose Apple Pay again for a new code.', 502);
  }
  // back to the shop's checkout: paid (it checks with Stripe, then confirms the order), or not paid
  const back = shopPage(s.metadata && s.metadata.back);
  const toShop = (state) => new Response(null, { status: 302, headers: {
    Location: `${back}?applepay=${state}${state === 'paid' ? `&session_id=${id}` : ''}`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer'
  } });
  if (s.status === 'complete') {
    if (back) return toShop('paid');
    if (new URL(req.url).searchParams.has('done')) return page('Payment done', 'Your order confirmation is on the computer where you ordered. You can close this page.', 200);
    return page('Already paid', 'This order is paid. Your order confirmation is on the screen where you ordered. You can close this page.', 200);
  }
  const expired = () => page('This code has expired', 'Codes work for one hour. Go back to the checkout and choose Apple Pay again for a new code.', 410);
  if (s.status !== 'open') return back ? toShop('back') : expired();
  if (s.ui_mode === 'elements' && s.client_secret) {
    const pk = String(process.env.STRIPE_PUBLISHABLE_KEY || '').trim();
    if (!/^pk_/.test(pk) || keyMode(pk) !== keyMode(secret)) return page('Apple Pay is not available', 'Go back to the checkout and choose another way to pay.', 503);
    // a payment page runs only its own code and Stripe's (nothing added by the host)
    const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(18))).toString('base64');
    return new Response(payPage(s, pk, nonce, back), { status: 200, headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': `script-src 'nonce-${nonce}' https://js.stripe.com https://*.js.stripe.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`
    } });
  }
  if (!/^https:\/\//.test(s.url || '')) return expired();
  return new Response(null, { status: 302, headers: { Location: s.url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
};

export const config = { path: '/api/applepay-open/:id' };
