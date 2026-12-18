// +961 Online Money Finances: the app screen (served by money-app.mjs at /money).
// Everything on it comes from /api/money/*, only after the owner's password. Customer names are
// put on the screen as plain text, never as HTML.

export function moneyPage(nonce) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>+961 Online Money Finances</title>
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#ffffff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="+961 Money">
<meta name="application-name" content="+961 Money">
<link rel="manifest" href="/money/app.webmanifest">
<link rel="icon" type="image/png" sizes="180x180" href="/money/icon-180.png">
<link rel="apple-touch-icon" href="/money/icon-180.png">
<style nonce="${nonce}">
:root{--ink:#0a0a0a;--soft:rgba(10,10,10,.6);--line:#e8e8e8;--bg2:#f6f6f7;--blue:#0D5BD1;--blue-dark:#0A49AD;--red:#c4211b;--green:#1a7f37}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--ink);font:15px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,Arial,sans-serif}
[hidden]{display:none!important}
button{font:inherit;cursor:pointer}
a{color:var(--blue)}
.wrap{max-width:52rem;margin:0 auto;padding:0 20px}
.top{border-bottom:1px solid var(--line);padding-top:env(safe-area-inset-top)}
.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px}
.logo{display:flex;align-items:baseline;gap:10px;min-width:0}
.logo .b{font:600 24px/1 "EB Garamond",Georgia,"Times New Roman",serif;letter-spacing:.01em}
.logo .t{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
main.wrap{padding-top:22px;padding-bottom:calc(40px + env(safe-area-inset-bottom))}
.ghost{height:36px;padding:0 14px;border:1px solid var(--line);border-radius:8px;background:#fff;color:var(--ink);font-weight:500;white-space:nowrap}
.ghost:hover{background:var(--bg2)}
.primary{height:50px;padding:0 28px;border:0;border-radius:10px;background:var(--blue);color:#fff;font-size:16px;font-weight:600}
.primary:hover{background:var(--blue-dark)}
.primary:disabled{opacity:.4;cursor:default;background:var(--blue)}
.line{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 16px;line-height:1.3;text-align:center;border:1px solid #cfcfcf;border-radius:9px;background:#fff;color:var(--ink);font-weight:600;font-size:14px;text-decoration:none}
.line:hover{background:var(--bg2)}
.line:disabled{opacity:.5;cursor:default}
.linkbtn{border:0;background:none;padding:0;color:var(--blue);font-weight:500}
.wait{padding:60px 0;text-align:center;color:var(--soft)}
.lock{max-width:23rem;margin:9vh auto 0;text-align:center}
.lock img{width:72px;height:72px;border-radius:16px;display:block;margin:0 auto 18px}
.lock h1{margin:0 0 6px;font-size:22px;font-weight:600}
.lock p{margin:0 0 20px;color:var(--soft)}
.lock label{display:block;text-align:left;font-size:14px;font-weight:500;margin:0 0 6px}
.lock input{width:100%;height:48px;padding:0 14px;border:1px solid #d4d4d4;border-radius:9px;font:inherit;font-size:16px;color:var(--ink);background:#fff;-webkit-appearance:none;appearance:none}
.lock input:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 1px var(--blue)}
.lock .primary{width:100%;margin-top:14px}
.msg{min-height:1.5em;margin:12px 0 0;color:var(--red);font-size:14px}
.setup{margin:0 0 16px;padding:14px 16px;border-radius:10px;background:#fff8e6;border:1px solid #f3dfa6;text-align:left;font-size:14px}
.banner{margin:0 0 16px;padding:10px 14px;border-radius:10px;background:var(--bg2);color:var(--soft);font-size:14px}
.notice{margin:0 0 16px;padding:16px 18px;border-radius:12px;background:#fff8e6;border:1px solid #f3dfa6}
.notice p{margin:0 0 12px}
.notice .small{margin:10px 0 0}
.hero{margin:0 0 16px;padding:24px;border:1px solid var(--line);border-radius:14px}
.label{margin:0;color:var(--soft);font-size:13px;font-weight:500}
.big{margin:2px 0 6px;font-size:46px;font-weight:600;letter-spacing:-.02em;line-height:1.1;font-variant-numeric:tabular-nums}
.sub{margin:0;color:var(--soft);font-size:14px}
.send-row{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:20px}
.to{margin:0;font-size:14px}
.status{margin:12px 0 0;font-size:14px;font-weight:500}
.status:empty{display:none}
.ok{color:var(--green)}
.bad{color:var(--red)}
.small{color:var(--soft);font-size:13px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 16px}
.stat{padding:16px 18px;border:1px solid var(--line);border-radius:12px;min-width:0}
.stat p{margin:0}
.stat .num{margin:2px 0;}
.num{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}
.box{margin:0 0 16px;padding:20px 20px 6px;border:1px solid var(--line);border-radius:14px}
.box h2{margin:0;font-size:17px;font-weight:600}
.box-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.tabs{display:flex;gap:6px;flex-wrap:wrap}
.tabs button{height:32px;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:#fff;color:var(--ink);font-size:13px;font-weight:500}
.tabs button[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:#fff}
.note{margin:6px 0 10px;color:var(--soft);font-size:13px}
ol.list{list-style:none;margin:0;padding:0}
.order,.sent{display:grid;grid-template-columns:minmax(0,1fr) auto 7.5rem;grid-template-areas:"who how amt";gap:4px 16px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.sent{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"who state"}
.who{grid-area:who;min-width:0}
.name{display:block;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.meta{display:block;color:var(--soft);font-size:13px}
.how{grid-area:how;justify-self:start;display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:6px;border:1px solid var(--line);background:var(--bg2);font-size:12px;font-weight:600;white-space:nowrap}
.how-apple{background:#000;border-color:#000;color:#fff}
.how-visa{background:#eef0fb;border-color:#d9dcf3;color:#1a1f71}
.how-mastercard{background:#fff1e6;border-color:#f6d6bb;color:#9a3a00}
.amt{grid-area:amt;text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.amt s{color:var(--soft);font-weight:500}
.tag{display:block;font-size:12px;font-weight:500;color:var(--red)}
.state{grid-area:state;text-align:right;font-size:13px;font-weight:600;white-space:nowrap}
.state.on{color:var(--blue)}
.empty{margin:0;padding:12px 0 14px;border-top:1px solid var(--line);color:var(--soft)}
.more{display:block;width:100%;padding:12px 0 14px;border:0;border-top:1px solid var(--line);background:none;color:var(--blue);font-weight:500;text-align:left}
.cardline{margin:10px 0 4px;font-size:18px;font-weight:600}
.box .line{margin:8px 0 16px}
.foot{margin:6px 0 0;color:var(--soft);font-size:13px;text-align:center}
dialog{width:calc(100% - 32px);max-width:24rem;padding:24px;border:0;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.22);color:var(--ink)}
dialog::backdrop{background:rgba(0,0,0,.35)}
dialog h2{margin:0 0 8px;font-size:20px;font-weight:600}
dialog p{margin:0 0 6px}
.btns{display:flex;gap:10px;justify-content:flex-end;margin-top:20px}
.btns .primary{height:44px;padding:0 20px;font-size:15px}
.btns .ghost{height:44px}
@media (max-width:600px){
  .logo .t{font-size:14px}
  .big{font-size:40px}
  .hero{padding:20px}
  .stats{grid-template-columns:1fr 1fr}
  .stats .stat:first-child{grid-column:1/-1}
  .box{padding:18px 16px 4px}
  .order{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"who amt" "how amt"}
  .send-row .primary{width:100%}
  .sent{grid-template-columns:minmax(0,1fr);grid-template-areas:"who" "state"}
  .sent .name{white-space:normal}
  .state{text-align:left;white-space:normal}
}
</style></head>
<body>
<header class="top"><div class="wrap">
<div class="logo"><span class="b">+961</span><span class="t">Online Money Finances</span></div>
<button class="ghost" type="button" data-lockbtn hidden>Lock</button>
</div></header>
<main class="wrap">

<section class="wait" data-wait><p data-wait-text>Opening…</p><button class="line" type="button" data-retry hidden>Try again</button></section>

<section class="lock" data-lock hidden>
<img src="/money/icon-180.png" alt="">
<h1>+961 Online Money Finances</h1>
<p>Type your password to open your money.</p>
<p class="setup" data-setup hidden></p>
<form data-lock-form novalidate>
<label for="pw">Password</label>
<input id="pw" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required>
<button class="primary" type="submit">Open</button>
<p class="msg" data-lock-msg role="alert"></p>
</form>
</section>

<section data-app hidden>
<p class="banner" data-test hidden>Test mode: these are test payments, not real money. Real money shows here once your Stripe account is live.</p>

<div class="notice" data-auto hidden>
<p><strong>Right now Stripe sends your money to your bank by itself.</strong> Switch this off to keep the money here until you press Send money.</p>
<button class="line" type="button" data-keep>Keep money here until I press Send money</button>
<p class="small bad" data-keep-msg hidden></p>
</div>

<div class="notice" data-off hidden>
<p><strong>Stripe has not switched on sending money for your account yet.</strong> Finish your account details in Stripe, then come back here.</p>
<a class="line" data-stripe-link target="_blank" rel="noopener noreferrer">Open Stripe</a>
</div>

<section class="hero">
<p class="label">Ready to send</p>
<p class="big" data-ready>$0.00</p>
<p class="sub" data-coming></p>
<p class="sub bad" data-owed hidden></p>
<div class="send-row">
<button class="primary" type="button" data-send disabled>Send money</button>
<p class="to" data-to></p>
</div>
<p class="status" data-send-msg role="status" aria-live="polite"></p>
</section>

<section class="stats">
<div class="stat"><p class="label">Total made</p><p class="num" data-made>$0.00</p><p class="small" data-made-n></p></div>
<div class="stat"><p class="label">Apple Pay</p><p class="num" data-apple>$0.00</p><p class="small" data-apple-n></p></div>
<div class="stat"><p class="label">Card</p><p class="num" data-card>$0.00</p><p class="small" data-card-n></p></div>
</section>

<section class="box">
<div class="box-head"><h2>Orders paid by Apple Pay or card</h2>
<div class="tabs" data-tabs>
<button type="button" data-f="all" aria-pressed="true">All</button>
<button type="button" data-f="apple_pay" aria-pressed="false">Apple Pay</button>
<button type="button" data-f="card" aria-pressed="false">Card</button>
</div></div>
<p class="note">Cash on delivery orders are not counted here.</p>
<ol class="list" data-orders></ol>
<p class="empty" data-orders-empty hidden></p>
<button class="more" type="button" data-more hidden></button>
</section>

<section class="box">
<h2>Your card</h2>
<p class="cardline" data-cardline></p>
<p class="small" data-cardnote></p>
<a class="line" data-cardlink target="_blank" rel="noopener noreferrer">Connect your card</a>
</section>

<section class="box">
<h2>Money sent to your card</h2>
<ol class="list" data-sent></ol>
<p class="empty" data-sent-empty hidden>Nothing sent yet.</p>
</section>

<p class="foot"><span data-updated></span> · <button class="linkbtn" type="button" data-refresh>Refresh</button></p>
</section>
</main>

<dialog data-confirm aria-labelledby="ctitle">
<form method="dialog">
<h2 id="ctitle">Send <span data-c-amount></span>?</h2>
<p data-c-to></p>
<p class="small">You will see the day it arrives right after you send it.</p>
<p class="small" data-c-test hidden>Test mode: no real money moves.</p>
<div class="btns"><button class="ghost" value="cancel">Cancel</button><button class="primary" value="send">Send money</button></div>
</form>
</dialog>

<script nonce="${nonce}">
(function () {
  var $ = function (q) { return document.querySelector(q); };
  var data = null, filter = 'all', showAll = false, loading = false, sendAmount = 0, sendKey = '';
  var dlg = $('[data-confirm]'), sendBtn = $('[data-send]');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function money(c) { var n = Math.abs(c || 0) / 100; return (c < 0 ? '-' : '') + '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function date(sec, time) {
    var d = new Date(sec * 1000), o = { day: 'numeric', month: 'short' };
    if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return d.toLocaleDateString('en-GB', o) + (time ? ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '');
  }
  function day(sec) { return new Date(sec * 1000).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function newKey() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var a = new Uint8Array(16); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function call(path, body) {
    var opt = { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Money': '1' } };
    if (body !== undefined) { opt.method = 'POST'; opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch('/api/money/' + path, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; });
    }, function () { return { status: 0, error: 'No internet connection. Try again.' }; });
  }

  function show(which) {
    $('[data-wait]').hidden = which !== 'wait';
    $('[data-lock]').hidden = which !== 'lock';
    $('[data-app]').hidden = which !== 'app';
    $('[data-lockbtn]').hidden = which !== 'app';
  }
  function showLock(msg, setup) {
    data = null;
    show('lock');
    $('[data-setup]').hidden = !setup;
    $('[data-setup]').textContent = setup ? msg : '';
    $('[data-lock-form]').hidden = !!setup;
    $('[data-lock-msg]').textContent = setup ? '' : (msg || '');
    if (!setup) $('#pw').focus();
  }
  function problem(msg) {
    show('wait');
    $('[data-wait-text]').textContent = msg;
    $('[data-retry]').hidden = false;
  }

  function load(afterSignIn) {
    if (loading) return;
    loading = true;
    call('data').then(function (j) {
      loading = false;
      if (j.status === 200) { data = j; render(); show('app'); return; }
      if (j.status === 401) return showLock(afterSignIn ? 'Your password was right, but this browser did not keep you signed in. In Safari: Safari menu > Settings > Privacy, turn off "Block all cookies", then try again.' : '');
      if (j.status === 503 && j.setup) return showLock(j.error, true);
      var msg = j.status === 429 ? 'Too many refreshes. Wait a minute, then try again.' : (j.error || 'Something went wrong. Try again.');
      if (data) $('[data-updated]').textContent = msg; else problem(msg);
    });
  }

  function render() {
    var d = data;
    $('[data-test]').hidden = d.mode !== 'test';
    $('[data-auto]').hidden = !(d.schedule && d.schedule !== 'manual');
    $('[data-off]').hidden = d.canSend !== false;
    $('[data-stripe-link]').href = d.stripeLink;

    $('[data-ready]').textContent = money(d.ready);
    $('[data-coming]').textContent = d.coming > 0 ? money(d.coming) + ' more is on the way. New payments wait a few days at Stripe before you can send them.' : (d.ready > 0 ? '' : 'Nothing is ready to send yet.');
    $('[data-owed]').hidden = !(d.owed < 0);
    $('[data-owed]').textContent = d.owed < 0 ? 'Refunds took ' + money(-d.owed) + ' more than was ready. New payments cover it first.' : '';
    sendBtn.disabled = !(d.ready > 0);
    $('[data-to]').textContent = d.to ? 'Goes to ' + d.to.label : '';

    $('[data-made]').textContent = money(d.made);
    $('[data-made-n]').textContent = plural(d.count, 'order', 'orders') + ', before Stripe\\'s fees';
    $('[data-apple]').textContent = money(d.apple.total);
    $('[data-apple-n]').textContent = plural(d.apple.count, 'order', 'orders');
    $('[data-card]').textContent = money(d.card.total);
    $('[data-card-n]').textContent = plural(d.card.count, 'order', 'orders') + ' (Visa, Mastercard)';
    var tabs = { all: d.count, apple_pay: d.apple.count, card: d.card.count }, names = { all: 'All', apple_pay: 'Apple Pay', card: 'Card' };
    Array.prototype.forEach.call(document.querySelectorAll('[data-f]'), function (b) { b.textContent = names[b.dataset.f] + ' (' + tabs[b.dataset.f] + ')'; });
    renderOrders();

    $('[data-cardline]').textContent = d.to ? d.to.label : 'No card connected yet';
    $('[data-cardnote]').textContent = d.to
      ? 'All the money you send goes to this one card. To change it, open Stripe.'
      : 'Add your card once on Stripe\\'s secure page: a debit card or bank account in your name (money cannot be sent into a credit card). It then shows here.';
    var cl = $('[data-cardlink]');
    cl.href = d.stripeLink;
    cl.textContent = d.to ? 'Change card in Stripe' : 'Connect your card';

    var sent = $('[data-sent]');
    sent.textContent = '';
    d.sent.forEach(function (p) {
      var li = el('li', 'sent'), who = el('div', 'who');
      who.appendChild(el('span', 'name', money(p.amount) + (p.to ? ' to ' + p.to.label : '')));
      who.appendChild(el('span', 'meta', 'Sent ' + date(p.created, true) + (p.automatic ? ' (sent by Stripe by itself)' : '')));
      var st = p.status === 'paid' ? ['Arrived ' + date(p.arrival), 'ok']
        : (p.status === 'pending' || p.status === 'in_transit') ? ['On the way, arrives ' + date(p.arrival), 'on']
        : p.status === 'failed' ? ['Did not arrive' + (p.failure ? ': ' + p.failure : ''), 'bad']
        : p.status === 'canceled' ? ['Cancelled', 'bad'] : [p.status, ''];
      li.appendChild(who);
      li.appendChild(el('span', 'state ' + st[1], st[0]));
      sent.appendChild(li);
    });
    $('[data-sent-empty]').hidden = d.sent.length > 0;
    $('[data-updated]').textContent = 'Updated ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  function renderOrders() {
    var list = $('[data-orders]');
    list.textContent = '';
    var rows = data.orders.filter(function (o) { return filter === 'all' || o.kind === filter; });
    var shown = showAll ? rows : rows.slice(0, 50);
    shown.forEach(function (o) {
      var li = el('li', 'order'), who = el('div', 'who');
      who.appendChild(el('span', 'name', o.name || 'No name given'));
      who.appendChild(el('span', 'meta', (o.order ? o.order + ' · ' : '') + date(o.created, true)));
      var cls = o.kind === 'apple_pay' ? 'apple' : String(o.method).toLowerCase().replace(/[^a-z]/g, '');
      var how = el('span', 'how how-' + cls, o.method);
      if (o.kind === 'apple_pay' && o.brand) how.title = 'Apple Pay (' + o.brand + ' card)';
      var amt = el('span', 'amt');
      if (o.refunded >= o.amount) { amt.appendChild(el('s', '', money(o.amount))); amt.appendChild(el('span', 'tag', 'Refunded')); }
      else if (o.refunded > 0) { amt.appendChild(document.createTextNode(money(o.amount - o.refunded))); amt.appendChild(el('span', 'tag', money(o.refunded) + ' refunded')); }
      else amt.textContent = money(o.amount);
      li.appendChild(who); li.appendChild(how); li.appendChild(amt);
      list.appendChild(li);
    });
    var empty = $('[data-orders-empty]');
    empty.hidden = rows.length > 0;
    empty.textContent = filter === 'apple_pay' ? 'No Apple Pay orders yet.' : filter === 'card' ? 'No card orders yet.' : 'No Apple Pay or card orders yet.';
    var more = $('[data-more]');
    more.hidden = rows.length <= shown.length;
    more.textContent = 'Show all ' + rows.length + ' orders';
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-f]'), function (b) {
    b.addEventListener('click', function () {
      filter = b.dataset.f; showAll = false;
      Array.prototype.forEach.call(document.querySelectorAll('[data-f]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderOrders();
    });
  });
  $('[data-more]').addEventListener('click', function () { showAll = true; renderOrders(); });

  $('[data-lock-form]').addEventListener('submit', function (e) {
    e.preventDefault();
    var pw = $('#pw'), btn = e.target.querySelector('button');
    if (!pw.value.trim()) { $('[data-lock-msg]').textContent = 'Type your password.'; pw.focus(); return; }
    btn.disabled = true;
    $('[data-lock-msg]').textContent = '';
    call('login', { password: pw.value }).then(function (j) {
      btn.disabled = false;
      if (j.status === 200) { pw.value = ''; show('wait'); $('[data-wait-text]').textContent = 'Opening…'; $('[data-retry]').hidden = true; load(true); return; }
      if (j.status === 503 && j.setup) return showLock(j.error, true);
      $('[data-lock-msg]').textContent = j.status === 429 ? 'Too many tries. Wait a minute, then try again.' : (j.error || 'Something went wrong. Try again.');
      pw.select();
    });
  });

  $('[data-retry]').addEventListener('click', function () { $('[data-wait-text]').textContent = 'Opening…'; $('[data-retry]').hidden = true; load(); });
  $('[data-refresh]').addEventListener('click', function () { $('[data-updated]').textContent = 'Updating…'; load(); });
  $('[data-lockbtn]').addEventListener('click', function () { call('lock', {}).then(function () { showLock(''); }); });

  $('[data-keep]').addEventListener('click', function () {
    var b = this, m = $('[data-keep-msg]');
    b.disabled = true; m.hidden = true;
    call('keep', {}).then(function (j) {
      b.disabled = false;
      if (j.status === 200) { load(); return; }
      if (j.status === 401) return showLock('');
      m.textContent = (j.error || 'Something went wrong. Try again.') + (j.detail ? ' (Stripe says: ' + j.detail + ')' : '');
      m.hidden = false;
    });
  });

  function sendMsg(text, kind) { var m = $('[data-send-msg]'); m.textContent = text; m.className = 'status ' + (kind || ''); }
  sendBtn.addEventListener('click', function () {
    if (!data || !(data.ready > 0)) return;
    sendAmount = data.ready; sendKey = newKey();
    $('[data-c-amount]').textContent = money(sendAmount);
    $('[data-c-to]').textContent = data.to ? 'All of it goes to your card ' + data.to.label + '.' : 'All of it goes to the card connected in Stripe.';
    $('[data-c-test]').hidden = data.mode !== 'test';
    dlg.returnValue = '';
    dlg.showModal();
  });
  dlg.addEventListener('close', function () {
    if (dlg.returnValue !== 'send') return;
    sendBtn.disabled = true;
    sendMsg('Sending ' + money(sendAmount) + '…');
    call('send', { amount: sendAmount, key: sendKey }).then(function (j) {
      if (j.status === 200) {
        sendMsg('Sent ' + money(j.amount) + (j.to ? ' to ' + j.to.label : '') + '.' + (j.arrival ? ' It should arrive by ' + day(j.arrival) + '.' : ''), 'ok');
        load();
        return;
      }
      if (j.status === 401) return showLock('');
      sendMsg(j.error || 'The money could not be sent. Nothing was sent.', 'bad');
      sendBtn.disabled = !(data && data.ready > 0);
      if (j.status === 409) load();
    });
  });

  // keeps itself up to date while it is open
  setInterval(function () { if (data && !document.hidden && !dlg.open) load(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (data && !document.hidden) load(); });

  load();
})();
</script>
</body></html>`;
}
