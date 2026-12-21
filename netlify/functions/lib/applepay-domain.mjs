// +961: Apple Pay on the shop's own payment page (the page the scan-with-iPhone code opens) only works once
// that page's web address is registered with Stripe for Apple Pay. This registers it when it is missing
// (in test mode and, after switching to live keys, in live mode) and reports Stripe's Apple Pay status for it.

export const PAY_HOST = '961-official.netlify.app';
export const PAY_ORIGIN = `https://${PAY_HOST}`;
// the shop itself, where the Google Pay express checkout button sits (Google Pay needs the address registered too)
export const SHOP_HOST = 'rrabuaa99-cmd.github.io';
const STRIPE_API_VERSION = '2026-11-18.endive';
const API = 'https://api.stripe.com/v1/payment_method_domains';

export async function applePayDomain(secret, { validate = false, host = PAY_HOST } = {}) {
  const headers = { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION };
  const form = { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' };
  const call = async (url, init) => {
    const res = await fetch(url, init);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data.error && data.error.message) || `Stripe answered ${res.status}`);
    return data;
  };
  const list = await call(`${API}?domain_name=${encodeURIComponent(host)}&limit=1`, { headers });
  let d = list.data && list.data[0];
  if (!d) d = await call(API, { method: 'POST', headers: form, body: new URLSearchParams({ domain_name: host, enabled: 'true' }) });
  else if (!d.enabled) d = await call(`${API}/${d.id}`, { method: 'POST', headers: form, body: new URLSearchParams({ enabled: 'true' }) });
  if (validate && d.apple_pay && d.apple_pay.status !== 'active') d = await call(`${API}/${d.id}/validate`, { method: 'POST', headers });
  const ap = d.apple_pay || {};
  const gp = d.google_pay || {};
  return { domain: d.domain_name, enabled: !!d.enabled, applePay: ap.status || 'unknown', error: (ap.status_details && ap.status_details.error_message) || '',
    googlePay: gp.status || 'unknown', googlePayError: (gp.status_details && gp.status_details.error_message) || '' };
}

// once per running copy of a function (and again after 6 hours); never slows down or breaks the caller
let last = null;
export function ensureApplePayDomain(secret) {
  if (!last || last.secret !== secret || Date.now() - last.at > 6 * 3600e3) {
    last = { secret, at: Date.now(), p: applePayDomain(secret).catch((e) => { last = null; return { error: String(e.message || e) }; }) };
  }
  return last.p;
}
