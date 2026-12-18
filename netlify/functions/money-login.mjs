// +961 Online Money Finances: opens the app with the owner's password (MONEY_PASSWORD in Netlify).
// Runs at /api/money/login. Netlify allows only a few tries a minute from one address.

import { moneySetup, SETUP_TEXT, samePassword, makePass, passCookie, fromApp, reply } from './lib/money.mjs';

const tries = new Map(); // extra guard inside this copy of the function: wrong tries per address

export default async (req) => {
  if (req.method !== 'POST') return reply({ error: 'Use POST.' }, 405);
  if (!fromApp(req)) return reply({ error: 'Open the app to sign in.' }, 403);
  const s = moneySetup();
  if (s.problem) return reply({ error: SETUP_TEXT[s.problem], setup: s.problem }, 503);

  const ip = req.headers.get('x-nf-client-connection-ip') || 'x';
  const now = Date.now();
  const t = tries.get(ip);
  if (t && t.n >= 5 && now - t.at < 60_000) return reply({ error: 'Too many tries. Wait a minute, then try again.' }, 429);

  let body = {};
  try { body = await req.json(); } catch { /* empty */ }
  if (!samePassword(body && body.password, s)) {
    tries.set(ip, { n: t && now - t.at < 60_000 ? t.n + 1 : 1, at: now });
    if (tries.size > 5000) tries.clear();
    await new Promise((r) => setTimeout(r, 800));
    return reply({ error: 'That password is not right.' }, 401);
  }
  tries.delete(ip);
  return reply({ ok: true }, 200, { 'Set-Cookie': passCookie(makePass(s)) });
};

export const config = {
  path: '/api/money/login',
  rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
