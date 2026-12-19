// +961: the shop's small Apple Pay page (served by applepay-open.mjs). Pay now in the checkout opens it.
// It shows the order and the Apple Pay button, nothing else. One tap opens Apple Pay, where the customer
// confirms with Face ID or Touch ID; after paying they go straight back to the checkout (back), which
// confirms the order. If Apple Pay is not available in that browser, it says so and links back to the shop.
// (Older checkouts showed a code to scan with an iPhone, with no back: then Apple Pay also gives the name,
// phone number and delivery address, and without Apple Pay the page offers to pay by card here instead.)
// Payment details go straight to Stripe, never to this page.

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (cents) => '$' + (cents / 100).toFixed(2);

export function payPage(s, publishableKey, nonce, back) {
  const total = money(s.amount_total || 0);
  const lines = ((s.line_items && s.line_items.data) || []).map((l) =>
    `<li><span>${esc(l.description)}${l.quantity > 1 ? ` <span class="q">× ${l.quantity}</span>` : ''}</span><span>${money(l.amount_total)}</span></li>`).join('');
  const cfg = { pk: publishableKey, cs: s.client_secret, id: s.id, total, back: back || '' };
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
.card h2{margin:0 0 6px;font-size:18px;font-weight:600}
.card>p{margin:0 0 18px;color:var(--soft);font-size:15px}
.f{display:block;margin:0 0 12px}
.f span{display:block;margin:0 0 4px;font-size:14px;font-weight:500}
.f input{width:100%;height:48px;padding:0 14px;border:1px solid #d4d4d4;border-radius:8px;background:#fff;color:var(--ink);font:inherit;font-size:16px;-webkit-appearance:none;appearance:none}
.f input:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 1px var(--blue)}
.f input[aria-invalid="true"]{border-color:var(--red);box-shadow:0 0 0 1px var(--red)}
.f em{display:block;margin:4px 0 0;color:var(--red);font-style:normal;font-size:13px}
#card{margin:6px 0 18px;min-height:110px}
.pay{width:100%;height:54px;border:0;border-radius:10px;background:var(--blue);color:#fff;font:inherit;font-size:17px;font-weight:600;cursor:pointer}
.pay:hover{background:var(--blue-dark)}
.pay:disabled{opacity:.6;cursor:default}
.done{text-align:center;padding:24px 0}
.done svg{width:56px;height:56px;margin:0 auto 14px;display:block}
.done h1{margin:0 0 8px;font-size:24px;font-weight:600}
.done p{margin:0;color:var(--soft)}
.back{margin:22px 0 0;text-align:center;font-size:15px}
.back a{color:var(--soft)}
</style></head>
<body><main>
<p class="brand">+961</p>
<section data-pay>
<p class="to">Pay +961</p>
<p class="total">${esc(total)}</p>
<ul>${lines}</ul>
<div data-apple>
<div id="ap" aria-busy="true"></div>
<p class="note" data-note>${back ? 'Confirm with Face ID or Touch ID. You then go straight back to +961, where your order is confirmed.' : 'Apple Pay fills in your name, phone number and delivery address. Your order is confirmed on the computer where you ordered.'}</p>
</div>
<form class="card" data-card novalidate hidden>
<h2>Pay by card</h2>
<p>Apple Pay is not available in this browser, so you can pay by card here instead. Or go back to the computer and choose another way to pay.</p>
<label class="f"><span>Full name</span><input name="name" autocomplete="name" required></label>
<label class="f"><span>Phone number</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
<label class="f"><span>Email</span><input name="email" type="email" autocomplete="email" inputmode="email" required></label>
<label class="f"><span>City / area</span><input name="city" autocomplete="address-level2" required></label>
<label class="f"><span>Full address</span><input name="address" autocomplete="street-address" placeholder="Street, building, floor" required></label>
<div id="card"></div>
<button class="pay" type="submit">Pay ${esc(total)}</button>
</form>
<p class="status" data-status role="status" aria-live="polite"></p>
${back ? `<p class="back"><a href="${esc(back)}?applepay=back">Back to the shop</a></p>` : ''}
</section>
<section class="done" data-done hidden>
<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#1a7f37"/><path d="M17 29l7.5 7.5L39.5 21" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<h1>Payment done</h1>
<p>${back ? 'Taking you back to +961 to confirm your order…' : 'Your order confirmation is on the computer where you ordered. You can close this page.'}</p>
</section>
</main>
<script nonce="${nonce}">window.PAY=${data};</script>
<script nonce="${nonce}" src="https://js.stripe.com/endive/stripe.js"></script>
<script nonce="${nonce}">
(function () {
  var C = window.PAY, $ = function (q) { return document.querySelector(q); };
  // on a computer in Chrome, Edge or Firefox, Apple Pay shows Apple's own code to scan with an iPhone
  var ua = navigator.userAgent, appleDevice = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || (ua.indexOf('Safari/') > -1 && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Firefox|Android/.test(ua));
  if (C.back && !appleDevice) $('[data-note]').textContent = 'Tap the Apple Pay button, scan the code that appears with your iPhone\u2019s camera, and confirm on your iPhone. You then go straight back to +961, where your order is confirmed.';
  var status = $('[data-status]'), apple = $('[data-apple]'), box = $('#ap'), form = $('[data-card]'), btn = form.querySelector('.pay');
  function say(t, bad) { status.textContent = t || ''; status.className = 'status' + (bad ? ' is-error' : ''); }
  function done() {
    $('[data-pay]').hidden = true; $('[data-done]').hidden = false; window.scrollTo(0, 0);
    // back to the checkout, which checks the payment with Stripe and confirms the order
    if (C.back) location.replace(C.back + '?applepay=paid&session_id=' + encodeURIComponent(C.id));
  }
  function broken() { apple.hidden = true; form.hidden = true; say(C.back ? 'Something went wrong. Go back to the shop and try again. Nothing was charged.' : 'Something went wrong. Go back to the computer and choose Apple Pay again for a new code.', true); }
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
    say(m || 'The payment did not go through. Nothing was charged. Please try again.', true);
    return false;
  }
  // the Apple Pay button
  var ece = checkout.createExpressCheckoutElement({ buttonHeight: 55, buttonType: { applePay: 'buy' }, buttonTheme: { applePay: 'black' }, paymentMethods: { applePay: 'always', googlePay: 'never', link: 'never', paypal: 'never', amazonPay: 'never', klarna: 'never' } });
  ece.on('ready', function (e) {
    var a = e && e.availablePaymentMethods;
    if (a && a.applePay) { shown = true; box.className = 'is-ready'; box.removeAttribute('aria-busy'); }
    else cardInstead();
  });
  ece.on('loaderror', function () { cardInstead(); });
  ece.on('confirm', function (event) {
    say('Paying…');
    ready.then(function (a) { return a.confirm({ expressCheckoutConfirmEvent: event, redirect: 'if_required' }); })
      .then(finish, function () { say('The payment did not go through. Nothing was charged. Please try again.', true); });
  });
  ece.mount('#ap');
  setTimeout(function () { if (!shown && form.hidden && !apple.hidden) cardInstead(); }, 12000);
  // only when Apple Pay is not available: pay by card on this page
  var card = null;
  function cardInstead() {
    if (card) return;
    // from the checkout on this device: card payments are right there, so just say so
    if (C.back) { apple.hidden = true; say('Apple Pay is not available in this browser. Go back to the shop and choose Credit card instead. Nothing was charged.', true); return; }
    apple.hidden = true; form.hidden = false;
    card = checkout.createPaymentElement({ layout: 'tabs', fields: { billingDetails: { name: 'never', email: 'never', phone: 'never', address: 'never' } } });
    card.mount('#card');
  }
  function check(input) {
    var v = input.value.trim(), n = input.name, msg = '';
    if (!v) msg = 'Enter your ' + ({ name: 'full name', phone: 'phone number', email: 'email', city: 'city or area', address: 'address' })[n] + '.';
    else if (n === 'email' && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v)) msg = 'Enter a valid email, like name@example.com.';
    else if (n === 'phone' && v.replace(/\\D/g, '').length < 7) msg = 'Enter a phone number we can call.';
    var em = input.parentNode.querySelector('em');
    if (msg) { if (!em) { em = document.createElement('em'); input.parentNode.appendChild(em); } em.textContent = msg; input.setAttribute('aria-invalid', 'true'); }
    else { if (em) em.remove(); input.removeAttribute('aria-invalid'); }
    return !msg;
  }
  Array.prototype.forEach.call(form.querySelectorAll('input'), function (i) { i.addEventListener('blur', function () { if (i.value.trim() || i.hasAttribute('aria-invalid')) check(i); }); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var bad = null;
    Array.prototype.forEach.call(form.querySelectorAll('input'), function (i) { if (!check(i) && !bad) bad = i; });
    if (bad) { bad.focus(); return; }
    var f = form.elements, contact = { name: f.name.value.trim(), address: { country: 'LB', line1: f.address.value.trim(), line2: '', city: f.city.value.trim(), state: '', postal_code: '' } };
    btn.disabled = true; say('Paying…');
    ready.then(function (a) {
      return a.confirm({ email: f.email.value.trim(), phoneNumber: f.phone.value.trim(), shippingAddress: contact, billingAddress: contact, redirect: 'if_required' });
    }).then(function (res) { if (!finish(res)) btn.disabled = false; }, function () { btn.disabled = false; say('The payment did not go through. Nothing was charged. Please try again.', true); });
  });
})();
</script>
</body></html>`;
}
