// +961: the shop's own small Apple Pay page (served by applepay-open.mjs). Pay now on the checkout opens it in a
// new tab. It shows the order and Stripe's Apple Pay button, nothing else: one tap opens Apple Pay (Face ID or
// Touch ID; in Chrome, Edge or Firefox on a computer, Apple's own code to scan with an iPhone). There is no card
// form here: if Apple Pay is not available in that browser, it says so. The checkout tab sees the payment and
// confirms the order; this tab then closes itself. Payment details go straight to Stripe, never to this page.

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (cents) => '$' + (cents / 100).toFixed(2);

export function payPage(s, publishableKey, nonce) {
  const total = money(s.amount_total || 0);
  const lines = ((s.line_items && s.line_items.data) || []).map((l) =>
    `<li><span>${esc(l.description)}${l.quantity > 1 ? ` <span class="q">× ${l.quantity}</span>` : ''}</span><span>${money(l.amount_total)}</span></li>`).join('');
  const cfg = { pk: publishableKey, cs: s.client_secret, id: s.id, total };
  const data = JSON.stringify(cfg).replace(/</g, '\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#ffffff"><title>Pay ${esc(total)} | +961</title>
<style>
:root{--ink:#0a0a0a;--soft:rgba(10,10,10,.62);--line:#e6e6e6;--blue:#0D5BD1;--blue-dark:#0A49AD;--red:#c4211b}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--ink);font:16px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,Arial,sans-serif}
main{max-width:28rem;margin:0 auto;padding:28px 20px calc(32px + env(safe-area-inset-bottom))}
.brand{margin:0 0 28px;text-align:center;font:600 26px/1 "EB Garamond",Georgia,"Times New Roman",serif;letter-spacing:.01em}
.to{margin:0;text-align:center;color:var(--soft);font-size:15px}
.total{margin:2px 0 20px;text-align:center;font-size:40px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
ul{list-style:none;margin:0 0 24px;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
li{display:flex;justify-content:space-between;gap:16px;padding:4px 0;font-size:15px}
li span:last-child{font-variant-numeric:tabular-nums;white-space:nowrap}
.q{color:var(--soft)}
#ap{min-height:55px;border-radius:12px;background:#f2f2f2}
#ap.is-ready{background:none}
.note{margin:14px 0 0;text-align:center;color:var(--soft);font-size:14px}
.status{margin:14px 0 0;text-align:center;font-size:15px;font-weight:500;min-height:1.5em}
.status.is-error{color:var(--red)}
[hidden]{display:none!important}
.done{text-align:center;padding:24px 0}
.done svg{width:56px;height:56px;margin:0 auto 14px;display:block}
.done h1{margin:0 0 8px;font-size:24px;font-weight:600}
.done p{margin:0;color:var(--soft)}
</style></head>
<body><main>
<p class="brand">+961</p>
<section data-pay>
<p class="to">Pay +961</p>
<p class="total">${esc(total)}</p>
<ul>${lines}</ul>
<div data-apple>
<div id="ap" aria-busy="true"></div>
<p class="note" data-note>Tap the Apple Pay button and confirm with Face ID or Touch ID. Your order is then confirmed on the +961 checkout, in the tab where you ordered.</p>
</div>
<p class="status" data-status role="status" aria-live="polite"></p>
</section>
<section class="done" data-done hidden>
<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#1a7f37"/><path d="M17 29l7.5 7.5L39.5 21" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<h1>Payment done</h1>
<p>Your order is confirmed on the +961 checkout, in the tab where you ordered. You can close this page.</p>
</section>
</main>
<script nonce="${nonce}">window.PAY=${data};</script>
<script nonce="${nonce}" src="https://js.stripe.com/endive/stripe.js"></script>
<script nonce="${nonce}">
(function () {
  var C = window.PAY, $ = function (q) { return document.querySelector(q); };
  var status = $('[data-status]'), apple = $('[data-apple]'), box = $('#ap');
  function say(t, bad) { status.textContent = t || ''; status.className = 'status' + (bad ? ' is-error' : ''); }
  // on a computer in Chrome, Edge or Firefox, Apple Pay shows Apple's own code to scan with an iPhone
  var ua = navigator.userAgent, appleDevice = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || (ua.indexOf('Safari/') > -1 && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Firefox|Android/.test(ua));
  if (!appleDevice) $('[data-note]').textContent = 'Tap the Apple Pay button, scan the code that appears with your iPhone\u2019s camera, and confirm on your iPhone. Your order is then confirmed on the +961 checkout, in the tab where you ordered.';
  // paid: the +961 checkout (the tab that opened this one) confirms the order; this tab closes itself
  function done() {
    $('[data-pay]').hidden = true; $('[data-done]').hidden = false; window.scrollTo(0, 0);
    if (window.opener) setTimeout(function () { try { window.close(); } catch (e) { /* ignore */ } }, 1500);
  }
  function broken() { apple.hidden = true; say('Something went wrong. Close this page and press Pay now again on the +961 checkout. Nothing was charged.', true); }
  if (typeof Stripe !== 'function') { broken(); return; }
  var checkout, actions = null, shown = false;
  try {
    checkout = Stripe(C.pk, { developerTools: { assistant: { enabled: false } } }).initCheckoutElementsSdk({ clientSecret: C.cs, elementsOptions: { appearance: { theme: 'stripe', variables: { colorPrimary: '#0D5BD1', borderRadius: '8px', fontSizeBase: '16px' } } } });
  } catch (e) { broken(); return; }
  var ready = checkout.loadActions().then(function (r) { if (r.type !== 'success') throw new Error(r.error && r.error.message); actions = r.actions; return actions; });
  ready.catch(function () { broken(); });
  function finish(res) {
    if (res && res.type === 'success') { done(); return true; }
    var m = res && res.error && res.error.message;
    // Stripe's message about test mode is never shown to customers: a plain message takes its place
    if (m && (/test mode|non test card/i.test(m) || res.error.decline_code === 'test_mode_live_card')) m = 'This card can\u2019t be used right now. Nothing was charged. Please go back and choose cash on delivery, or pay with Whish Money.';
    say(m || 'The payment did not go through. Nothing was charged. Please try again.', true);
    return false;
  }
  // the Apple Pay button
  var ece = checkout.createExpressCheckoutElement({ buttonHeight: 55, buttonType: { applePay: 'buy' }, buttonTheme: { applePay: 'black' }, paymentMethods: { applePay: 'always', googlePay: 'never', link: 'never', paypal: 'never', amazonPay: 'never', klarna: 'never' } });
  ece.on('ready', function (e) {
    var a = e && e.availablePaymentMethods;
    if (a && a.applePay) { shown = true; box.className = 'is-ready'; box.removeAttribute('aria-busy'); }
    else noApplePay();
  });
  ece.on('loaderror', function () { noApplePay(); });
  ece.on('confirm', function (event) {
    say('Paying…');
    ready.then(function (a) { return a.confirm({ expressCheckoutConfirmEvent: event, redirect: 'if_required' }); })
      .then(finish, function () { say('The payment did not go through. Nothing was charged. Please try again.', true); });
  });
  ece.mount('#ap');
  setTimeout(function () { if (!shown && !apple.hidden) noApplePay(); }, 12000);
  // Apple Pay not available in this browser: say so (no card form on this page)
  var gave = false;
  function noApplePay() {
    if (gave) return;
    gave = true;
    apple.hidden = true;
    say('Apple Pay is not available in this browser. Close this page and choose another way to pay on the +961 checkout. Nothing was charged.', true);
  }
})();
</script>
</body></html>`;
}
