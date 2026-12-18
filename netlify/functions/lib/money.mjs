// +961 Online Money Finances: shared parts of the owner's money app (money-app, money-login, money-api).
//
// The app shows the money from Apple Pay and card orders and sends it to the owner's one card when the
// owner presses "Send money". Stripe holds the money and moves it; this code only asks Stripe.
// Cash on delivery orders never reach Stripe, so they are never in the app.
//
// Two settings in Netlify (Project configuration > Environment variables), never in the website files:
//   STRIPE_SECRET_KEY  the Stripe secret key (already there for the checkout)
//   MONEY_PASSWORD     the password that opens the app (at least 12 characters), chosen by the owner

import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { keyMode } from './catalog.mjs';

export const STRIPE_API_VERSION = '2026-11-18.endive';
export const COOKIE = '__Host-m961';
export const SESSION_SECONDS = 12 * 60 * 60; // the app stays open for 12 hours, then asks for the password again
export const MIN_PASSWORD = 12;

// What is set up in Netlify. problem: '' when ready, else what is missing.
export function moneySetup() {
  const secret = String(process.env.STRIPE_SECRET_KEY || '').trim();
  const password = String(process.env.MONEY_PASSWORD || '').trim();
  const mode = /^(sk|rk)_/.test(secret) ? keyMode(secret) : '';
  let problem = '';
  if (!mode) problem = 'no-stripe';
  else if (!password) problem = 'no-password';
  else if (password.length < MIN_PASSWORD) problem = 'short-password';
  return { secret, password, mode, problem };
}

export const SETUP_TEXT = {
  'no-stripe': 'Stripe is not set up in Netlify yet (STRIPE_SECRET_KEY).',
  'no-password': 'Choose your password first: in Netlify, add MONEY_PASSWORD under Project configuration > Environment variables.',
  'short-password': `Your password is too short. In Netlify, change MONEY_PASSWORD to at least ${MIN_PASSWORD} characters.`
};

// ---- the password and the 12-hour pass (a signed cookie; changing the password or the Stripe key ends every pass)
const sessionKey = (s) => createHmac('sha256', s.secret).update('961-money-session\0' + s.password).digest();
const sign = (s, text) => createHmac('sha256', sessionKey(s)).update(text).digest('base64url');

export function makePass(s, now = Date.now()) {
  const exp = Math.floor(now / 1000) + SESSION_SECONDS;
  return `v1.${exp}.${sign(s, 'v1.' + exp)}`;
}

export function passCookie(value, maxAge = SESSION_SECONDS) {
  return `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}

function readCookie(req, name) {
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

export function hasPass(req, s, now = Date.now()) {
  if (s.problem) return false;
  const m = /^v1\.(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(readCookie(req, COOKIE));
  if (!m || +m[1] * 1000 <= now) return false;
  const want = Buffer.from(sign(s, 'v1.' + m[1]));
  const got = Buffer.from(m[2]);
  return want.length === got.length && timingSafeEqual(want, got);
}

// Forgiving about capital letters and spaces (a phone may write the first letter big); compares in
// constant time whatever the lengths.
const blind = randomBytes(32);
const plain = (v) => String(v || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
export function samePassword(given, s) {
  const a = createHmac('sha256', blind).update(plain(given)).digest();
  const b = createHmac('sha256', blind).update(plain(s.password)).digest();
  return timingSafeEqual(a, b) && !!s.password;
}

// Writes (send money, keep money, lock) only from the app itself: same address, and the app's own header.
export function fromApp(req) {
  if (req.headers.get('x-money') !== '1') return false;
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  // the app header cannot be sent from another website without our permission (which is never given);
  // the address, when the browser says it, must be this one
  const origin = req.headers.get('origin');
  return !origin || origin === new URL(req.url).origin;
}

export const reply = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', ...headers }
  });

// ---- Stripe
export async function stripe(s, method, path, params, idempotencyKey) {
  const body = params ? (params instanceof URLSearchParams ? params : new URLSearchParams(params)) : null;
  const url = 'https://api.stripe.com' + path + (method === 'GET' && body && String(body) ? (path.includes('?') ? '&' : '?') + body : '');
  const headers = { Authorization: `Bearer ${s.secret}`, 'Stripe-Version': STRIPE_API_VERSION };
  if (method === 'POST') headers['Content-Type'] = 'application/x-www-form-urlencoded';
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
  try {
    const res = await fetch(url, { method, headers, body: method === 'POST' ? body || '' : undefined });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, data: { error: { message: 'Stripe could not be reached.' } } };
  }
}

const BRANDS = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', discover: 'Discover', diners: 'Diners Club', jcb: 'JCB', unionpay: 'UnionPay', cartes_bancaires: 'Cartes Bancaires', interac: 'Interac', eftpos_au: 'eftpos' };
export const brandName = (b) => BRANDS[String(b || '').toLowerCase()] || (b ? String(b).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()) : 'Card');

// how one payment was paid: Apple Pay, or the card's brand (Visa, Mastercard...)
export function paidWith(charge) {
  const d = (charge && charge.payment_method_details) || {};
  const card = d.card || d.card_present || null;
  if (!card) return { kind: 'other', label: String(d.type || 'Other').replace(/_/g, ' ') };
  const brand = brandName(card.brand);
  const wallet = card.wallet && card.wallet.type;
  if (wallet === 'apple_pay') return { kind: 'apple_pay', label: 'Apple Pay', brand };
  if (wallet === 'google_pay') return { kind: 'card', label: 'Google Pay', brand };
  return { kind: 'card', label: brand, brand };
}

// one paid order for the list: who, which order, how much, when, how. Nothing else (no card numbers, no email or phone).
export function orderOf(charge) {
  const pi = charge.payment_intent && typeof charge.payment_intent === 'object' ? charge.payment_intent : {};
  const meta = { ...(charge.metadata || {}), ...(pi.metadata || {}) };
  const name = meta.name || (charge.billing_details && charge.billing_details.name) || (pi.shipping && pi.shipping.name) || (charge.shipping && charge.shipping.name) || '';
  const how = paidWith(charge);
  return {
    id: charge.id,
    order: String(meta.order || '').slice(0, 40),
    name: String(name).replace(/\s+/g, ' ').trim().slice(0, 80),
    amount: charge.amount || 0,
    refunded: charge.amount_refunded || 0,
    currency: charge.currency || 'usd',
    created: charge.created || 0,
    kind: how.kind,
    method: how.label,
    brand: how.brand || ''
  };
}

// the receiving card (or bank account), shown as "Visa •••• 4242"
export function cardOf(ext) {
  if (!ext || typeof ext !== 'object' || !ext.last4) return null;
  if (ext.object === 'card') return { type: 'card', label: `${brandName(ext.brand)} •••• ${ext.last4}` };
  return { type: 'bank', label: `${ext.bank_name || 'Bank account'} •••• ${ext.last4}` };
}

export function payoutOf(p) {
  return {
    id: p.id,
    amount: p.amount || 0,
    currency: p.currency || 'usd',
    created: p.created || 0,
    arrival: p.arrival_date || 0,
    status: p.status || '',
    automatic: !!p.automatic,
    to: cardOf(p.destination),
    failure: p.failure_message ? String(p.failure_message).slice(0, 200) : ''
  };
}

const usd = (list) => {
  const row = (list || []).find((b) => b.currency === 'usd');
  return row ? row.amount : 0;
};

// Everything the app shows, in one go.
export async function moneyData(s) {
  const [balance, account, payouts] = await Promise.all([
    stripe(s, 'GET', '/v1/balance'),
    stripe(s, 'GET', '/v1/account'),
    stripe(s, 'GET', '/v1/payouts', [['limit', '20'], ['expand[]', 'data.destination']])
  ]);
  if (!balance.ok) return { error: 'Stripe did not answer. Try again in a minute.', status: balance.status };

  // all paid card and Apple Pay payments, newest first (up to 1,000)
  const charges = [];
  let after = '';
  for (let page = 0; page < 10; page++) {
    const q = [['limit', '100'], ['expand[]', 'data.payment_intent']];
    if (after) q.push(['starting_after', after]);
    const r = await stripe(s, 'GET', '/v1/charges', q);
    if (!r.ok) return { error: 'Stripe did not answer. Try again in a minute.', status: r.status };
    const list = r.data.data || [];
    charges.push(...list);
    if (!r.data.has_more || !list.length) break;
    after = list[list.length - 1].id;
  }
  const orders = charges
    .filter((c) => c.paid && c.status === 'succeeded' && c.currency === 'usd')
    .map(orderOf)
    .filter((o) => o.kind === 'apple_pay' || o.kind === 'card');

  const sum = (list) => list.reduce((t, o) => t + o.amount - o.refunded, 0);
  const apple = orders.filter((o) => o.kind === 'apple_pay');
  const card = orders.filter((o) => o.kind === 'card');

  const acct = account.ok ? account.data : null;
  const sentList = payouts.ok ? (payouts.data.data || []).map(payoutOf) : [];
  // the one card the money goes to: the default one Stripe pays out to
  let to = null;
  const ext = acct && acct.external_accounts && acct.external_accounts.data;
  if (ext && ext.length) to = cardOf(ext.find((e) => e.default_for_currency && e.currency === 'usd') || ext[0]);
  if (!to) to = (sentList.find((p) => p.to) || {}).to || null;
  const schedule = acct && acct.settings && acct.settings.payouts && acct.settings.payouts.schedule;

  return {
    mode: s.mode,
    ready: Math.max(0, usd(balance.data.available)),
    coming: Math.max(0, usd(balance.data.pending)),
    owed: Math.min(0, usd(balance.data.available)),
    made: sum(orders),
    count: orders.length,
    apple: { total: sum(apple), count: apple.length },
    card: { total: sum(card), count: card.length },
    orders,
    sent: sentList,
    to,
    schedule: schedule && schedule.interval ? schedule.interval : '',
    canSend: acct ? acct.payouts_enabled !== false : true,
    stripeLink: s.mode === 'live' ? 'https://dashboard.stripe.com/settings/payouts' : 'https://dashboard.stripe.com/test/settings/payouts'
  };
}

// Stripe's refusal in plain words
export function sendProblem(r) {
  const e = (r.data && r.data.error) || {};
  const msg = String(e.message || '');
  if (e.code === 'balance_insufficient' || /insufficient/i.test(msg)) return 'There is not enough money ready to send yet.';
  if (/external account|bank account|debit card|destination/i.test(msg) && /(no|not|any|add)/i.test(msg)) return 'Connect your card first (Your card, below).';
  if (/automatic payouts|payout schedule|manual payouts/i.test(msg)) return 'Stripe is still sending money by itself. Press "Keep money here until I press Send money" first.';
  if (/payouts? (are|is) (not )?(disabled|enabled)|cannot create payouts|payouts_not_allowed/i.test(msg) || e.code === 'payouts_not_allowed') return 'Stripe has not switched on sending money for your account yet. Finish your account details in Stripe.';
  return 'The money could not be sent. Nothing was sent.' + (msg ? ` Stripe says: ${msg.slice(0, 200)}` : '');
}
