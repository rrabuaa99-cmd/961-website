// +961 Online Money Finances: the owner's money app, at https://961-official.netlify.app/money
// (the screen, its icon, and what lets a Mac add it to the Dock or an iPhone to the Home Screen).
// The screen asks for the owner's password before it shows anything (see money-login.mjs and money-api.mjs).

import { randomBytes } from 'node:crypto';
import { moneyPage } from './lib/money-page.mjs';
import { ICON_180, ICON_512 } from './lib/money-icon.mjs';

const manifest = {
  name: '+961 Online Money Finances',
  short_name: '+961 Money',
  start_url: '/money',
  scope: '/money',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#ffffff',
  icons: [
    { src: '/money/icon-180.png', sizes: '180x180', type: 'image/png' },
    { src: '/money/icon-512.png', sizes: '512x512', type: 'image/png' }
  ]
};

export default async (req) => {
  const path = new URL(req.url).pathname.replace(/\/+$/, '');
  if (path === '/money/icon-180.png' || path === '/money/icon-512.png') {
    return new Response(Buffer.from(path.endsWith('180.png') ? ICON_180 : ICON_512, 'base64'), {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' }
    });
  }
  if (path === '/money/app.webmanifest') {
    return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'public, max-age=3600' } });
  }
  if (path !== '/money') return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain' } });

  const nonce = randomBytes(18).toString('base64');
  return new Response(moneyPage(nonce), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      // only this page's own code runs here (no outside scripts, nothing can frame it)
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; img-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY'
    }
  });
};

export const config = { path: ['/money', '/money/', '/money/app.webmanifest', '/money/icon-180.png', '/money/icon-512.png'] };
