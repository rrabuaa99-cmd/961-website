// +961 prices, used by the payment functions so a visitor can never change what they pay.
// If you change a price or the delivery fee, change it here and in assets/js/site.js.

export const PRODUCTS = {
  hoodie: { name: '+961 Hoodie', colour: 'Black', cents: 1900 },
  tshirt: { name: '+961 T-Shirt', colour: 'White', cents: 1300 }
};
export const SIZES = ['S', 'M', 'L'];
export const COLOURS = { hoodie: { black: 'Black' }, tshirt: { white: 'White' } };
export const DELIVERY_LEBANON_CENTS = 400; // PLACEHOLDER: keep equal to deliveryLebanon in assets/js/site.js
export const FREE_DELIVERY_OVER_CENTS = 9900; // orders over this get free delivery; keep equal to freeDeliveryOver in assets/js/site.js
export const DELIVERY_EXPRESS_CENTS = 600; // express delivery in Lebanon (never free); keep equal to deliveryExpress in assets/js/site.js

// Discount codes that give free delivery in Lebanon (standard and express). Customers can type them in any
// letters, with or without spaces. Keep equal to freeDeliveryCodes in assets/js/site.js.
export const FREE_DELIVERY_CODES = ['961OFFICIAL'];
export function deliveryCode(code) {
  const k = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40);
  return FREE_DELIVERY_CODES.includes(k) ? k : '';
}

// delivery for a bag in Lebanon: free with a free-delivery code; express when the customer picked it, otherwise
// standard (free over the threshold)
export function deliveryCents(subtotal, ship, code) {
  if (deliveryCode(code)) return 0;
  if (ship === 'express') return DELIVERY_EXPRESS_CENTS;
  return subtotal > FREE_DELIVERY_OVER_CENTS ? 0 : DELIVERY_LEBANON_CENTS;
}

export function cleanItems(raw) {
  return (Array.isArray(raw) ? raw : [])
    .slice(0, 20)
    .filter((i) => i && PRODUCTS[i.id] && SIZES.includes(i.size))
    .map((i) => ({ id: i.id, colour: COLOURS[i.id][i.colour] ? i.colour : Object.keys(COLOURS[i.id])[0], size: i.size, qty: Math.min(99, Math.max(1, parseInt(i.qty, 10) || 1)) }));
}

export function itemsCents(items) {
  return items.reduce((sum, i) => sum + PRODUCTS[i.id].cents * i.qty, 0);
}

export const clean = (value, max = 450) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);

// The shop pages are on GitHub Pages and these functions on Netlify, so the browser asks first
// whether the shop may call them. Only the addresses listed here may.
export const ALLOWED_ORIGINS = ['https://961wear.github.io', 'https://rrabuaa99-cmd.github.io'];   // the shop's address; the old one still works while it forwards

export function corsHeaders(req) {
  const origin = req && req.headers ? req.headers.get('origin') : null;
  if (!origin || !ALLOWED_ORIGINS.includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin'
  };
}

// the browser's "may I?" question before the real request
export const preflight = (req) => new Response(null, { status: 204, headers: corsHeaders(req) });

export const json = (data, status = 200, req) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders(req) }
  });

// Stripe's test keys start sk_test_ / pk_test_, live keys sk_live_ / pk_live_. Both keys must be the same kind.
export const keyMode = (key) => (/^(sk|pk|rk)_(test|live)_[A-Za-z0-9]{10,}$/.exec(String(key || '').trim()) || [])[2] || '';

// Stripe's short reason for a refusal (HTTP status, type, code, field): no message text, nothing secret.
export const stripeReason = (res, data) => {
  const e = (data && data.error) || {};
  return [res.status, e.type, e.code, e.param].filter(Boolean).map((v) => String(v).slice(0, 60)).join(' ');
};
