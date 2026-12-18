// +961 Online Money Finances: what the owner's app asks for, once it is open with the password.
//   GET  /api/money/data     money ready to send, money on the way, paid Apple Pay and card orders, money sent
//   POST /api/money/send     sends the money that is ready to the owner's card (Stripe payout)
//   POST /api/money/keep     makes Stripe keep the money until the owner presses Send money (manual payouts)
//   POST /api/money/lock     closes the app on this device

import { moneySetup, SETUP_TEXT, hasPass, fromApp, reply, stripe, moneyData, sendProblem, cardOf, passCookie } from './lib/money.mjs';

export default async (req) => {
  const what = new URL(req.url).pathname.replace(/^\/api\/money\//, '');
  const s = moneySetup();

  if (what === 'lock') {
    if (req.method !== 'POST' || !fromApp(req)) return reply({ error: 'Not allowed.' }, 403);
    return reply({ ok: true }, 200, { 'Set-Cookie': passCookie('', 0) });
  }
  if (s.problem) return reply({ error: SETUP_TEXT[s.problem], setup: s.problem }, 503);
  if (!hasPass(req, s)) return reply({ error: 'Locked.' }, 401);

  if (what === 'data') {
    if (req.method !== 'GET') return reply({ error: 'Use GET.' }, 405);
    const d = await moneyData(s);
    if (d.error) return reply({ error: d.error }, 502);
    return reply(d);
  }

  if (req.method !== 'POST') return reply({ error: 'Use POST.' }, 405);
  if (!fromApp(req)) return reply({ error: 'Not allowed.' }, 403);
  let body = {};
  try { body = await req.json(); } catch { /* empty */ }

  if (what === 'keep') {
    const r = await stripe(s, 'POST', '/v1/balance_settings', [['payments[payouts][schedule][interval]', 'manual']]);
    if (!r.ok) {
      const msg = r.data && r.data.error && r.data.error.message;
      console.error('keep: Stripe refused', r.status, msg);
      return reply({ error: 'Stripe did not let the app change this. Do it once in Stripe: Settings > Payouts > Payout schedule > Manual.', detail: msg ? String(msg).slice(0, 200) : '' }, 502);
    }
    return reply({ ok: true });
  }

  if (what === 'send') {
    const want = Number.isInteger(body.amount) ? body.amount : 0;
    const key = /^[A-Za-z0-9-]{16,64}$/.test(String(body.key || '')) ? String(body.key) : '';
    if (want <= 0 || !key) return reply({ error: 'Press Send money again.' }, 400);
    const bal = await stripe(s, 'GET', '/v1/balance');
    if (!bal.ok) return reply({ error: 'Stripe did not answer. Nothing was sent. Try again in a minute.' }, 502);
    const ready = ((bal.data.available || []).find((b) => b.currency === 'usd') || {}).amount || 0;
    if (ready <= 0) return reply({ error: 'There is no money ready to send yet.' }, 409);
    if (ready < want) return reply({ error: 'The amount ready to send has changed. Check it and press Send money again.', ready }, 409);
    // exactly the amount the owner agreed to; the same press never sends twice (Idempotency-Key)
    const r = await stripe(s, 'POST', '/v1/payouts', [['amount', String(want)], ['currency', 'usd'], ['description', '+961 Online Money Finances'], ['metadata[from]', '+961 money app'], ['expand[]', 'destination']], 'money-send-' + key);
    if (!r.ok) {
      console.error('send: Stripe refused', r.status, r.data && r.data.error && r.data.error.code);
      return reply({ error: sendProblem(r) }, 502);
    }
    return reply({ ok: true, amount: r.data.amount, arrival: r.data.arrival_date || 0, status: r.data.status || '', to: cardOf(r.data.destination) });
  }

  return reply({ error: 'Not found.' }, 404);
};

export const config = {
  path: ['/api/money/data', '/api/money/send', '/api/money/keep', '/api/money/lock'],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
