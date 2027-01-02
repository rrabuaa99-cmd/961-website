/* +961 — site script (every page except the checkout, which keeps site.js).
   The bag is saved in the browser under '961-cart' in the same shape the checkout reads:
   [{ id: 'hoodie' | 'tshirt', colour: 'black' | 'white', size: 'S' | 'M' | 'L', qty: 1-99 }] */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var PRODUCTS = {
    tshirt: { name: 'The +961 Tee', price: 13, url: 't-shirt.html', colour: 'white', thumb: 'assets/img/p-tee-front-200.webp' },
    hoodie: { name: 'The +961 Hoodie', price: 19, url: 'hoodie.html', colour: 'black', thumb: 'assets/img/p-hoodie-front-200.webp' }
  };
  var SIZES = ['S', 'M', 'L'];
  var KEY = '961-cart';
  /* Shopify checkout (the owner asked for it, 2 Jan 2027). While `on` is false the bag's Checkout button opens the
     site's own checkout (checkout.html). When true, the bag is sent to the +961 Shopify store and the customer pays on
     Shopify's checkout. Safety: if Shopify's prices are not in US dollars or do not match the prices here, or Shopify
     does not answer, the customer goes to the site's own checkout instead, so nobody is ever charged a wrong price.
     The token is Shopify's public Storefront token (made to sit in a web page; it cannot change the store). */
  var SHOPIFY = {
    on: false,
    api: 'https://0ytq-f1zkpu-3k.myshopify.com/api/2026-10/graphql.json',
    token: 'd7256163c844143832576b9ec7981258',
    variants: {
      tshirt: { S: '51916318703873', M: '51916318736641', L: '51916318769409' },
      hoodie: { S: '51916319162625', M: '51916319195393', L: '51916319228161' }
    }
  };
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function money(n) { return '$' + n; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };
  var ICON = {
    minus: '<svg class="ico ico--35" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg class="ico ico--35" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    x: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
  };

  /* ------------------------------------------------------------------ bag */
  var Cart = {
    items: [],
    load: function () {
      var v;
      try { v = JSON.parse(store.get(KEY) || '[]'); } catch (e) { v = []; }
      var out = [];
      (Array.isArray(v) ? v : []).forEach(function (i) {
        if (!i || !PRODUCTS[i.id] || SIZES.indexOf(i.size) < 0 || !(i.qty > 0)) return;
        if (i.colour && i.colour !== PRODUCTS[i.id].colour) return;   // a colour no longer sold is left out, as at checkout
        var qty = Math.min(99, Math.max(1, i.qty | 0));
        var same = out.filter(function (m) { return m.id === i.id && m.size === i.size; })[0];
        if (same) same.qty = Math.min(99, same.qty + qty);
        else out.push({ id: i.id, colour: PRODUCTS[i.id].colour, size: i.size, qty: qty });
      });
      this.items = out;
    },
    save: function () { store.set(KEY, JSON.stringify(this.items)); render(); },
    find: function (id, size) { return this.items.filter(function (i) { return i.id === id && i.size === size; })[0]; },
    add: function (id, size) { var it = this.find(id, size); if (it) it.qty = Math.min(99, it.qty + 1); else this.items.push({ id: id, colour: PRODUCTS[id].colour, size: size, qty: 1 }); this.save(); },
    step: function (id, size, d) { var it = this.find(id, size); if (!it) return; it.qty = Math.min(99, Math.max(1, it.qty + d)); this.save(); },
    remove: function (id, size) { this.items = this.items.filter(function (i) { return !(i.id === id && i.size === size); }); this.save(); },
    count: function () { return this.items.reduce(function (n, i) { return n + i.qty; }, 0); },
    subtotal: function () { return this.items.reduce(function (n, i) { return n + i.qty * PRODUCTS[i.id].price; }, 0); }
  };

  var bag = $('[data-bag]'), scrim = $('[data-scrim]'), lastFocus = null;
  function render() {
    var n = Cart.count();
    $$('[data-bag-count]').forEach(function (b) { b.textContent = n; });
    $$('[data-bag-open]').forEach(function (b) { b.setAttribute('aria-label', 'Open bag, ' + n + (n === 1 ? ' item' : ' items')); });
    if (!bag) return;
    $('[data-bag-sub]', bag).textContent = n ? n + (n === 1 ? ' piece' : ' pieces') + ' in your bag' : 'Nothing in here yet.';
    $('[data-bag-empty]', bag).hidden = n > 0;
    $('[data-bag-list]', bag).hidden = n === 0;
    $('[data-bag-foot]', bag).hidden = n === 0;
    $('[data-bag-list]', bag).innerHTML = Cart.items.map(function (i) {
      var p = PRODUCTS[i.id], k = 'data-id="' + i.id + '" data-size="' + i.size + '"';
      return '<li class="line"><img src="' + p.thumb + '" alt="' + esc(p.name) + '" width="200" height="225">' +
        '<div style="min-width:0"><p class="line__name">' + esc(p.name) + '</p><p class="line__size">Size ' + i.size + '</p>' +
        '<div class="qty"><button type="button" data-step="-1" ' + k + (i.qty < 2 ? ' disabled' : '') + ' aria-label="Remove one ' + esc(p.name) + '">' + ICON.minus + '</button>' +
        '<span aria-live="polite">' + i.qty + '</span>' +
        '<button type="button" data-step="1" ' + k + (i.qty > 98 ? ' disabled' : '') + ' aria-label="Add one ' + esc(p.name) + '">' + ICON.plus + '</button></div></div>' +
        '<div class="line__end"><p class="line__price">' + money(i.qty * p.price) + '</p>' +
        '<button type="button" class="line__rm" data-rm ' + k + ' aria-label="Remove ' + esc(p.name) + ' size ' + i.size + '">' + ICON.x + '</button></div></li>';
    }).join('');
    $('[data-bag-total]', bag).textContent = money(Cart.subtotal());
  }
  function pop() {
    $$('[data-bag-count]').forEach(function (b) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); });
  }
  function openBag() {
    if (!bag) return;
    lastFocus = doc.activeElement;
    root.classList.add('bag-open');
    bag.setAttribute('aria-hidden', 'false');
    setTimeout(function () { var x = $('[data-bag-close]', bag); if (x) x.focus(); }, 60);
  }
  function closeBag() {
    if (!bag || !root.classList.contains('bag-open')) return;
    root.classList.remove('bag-open');
    bag.setAttribute('aria-hidden', 'true');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('[data-bag-open]')) { e.preventDefault(); openBag(); return; }
    var go = t.closest('.bag__go');
    if (go && SHOPIFY.on) { e.preventDefault(); toShopify(go); return; }
    if (t.closest('[data-bag-close]') || t.closest('[data-scrim]')) { closeBag(); return; }
    var s = t.closest('[data-step]');
    if (s) { Cart.step(s.getAttribute('data-id'), s.getAttribute('data-size'), +s.getAttribute('data-step')); return; }
    var r = t.closest('[data-rm]');
    if (r) { Cart.remove(r.getAttribute('data-id'), r.getAttribute('data-size')); var f = $('[data-bag-close]', bag); if (f) f.focus(); return; }
    // "Shop the collection" in the empty bag: close the bag first when the collection is on this page
    var a = t.closest('[data-bag] a[href*="#shop"]');
    if (a && $('#shop')) { closeBag(); }
  });
  // the bag to Shopify: make a Shopify cart with the same pieces, check the prices, then open Shopify's checkout
  var shopifyBusy = false;
  function toShopify(go) {
    if (shopifyBusy || !Cart.count()) return;
    var own = go.getAttribute('href') || 'checkout.html';
    var lines = Cart.items.map(function (i) { return { merchandiseId: 'gid://shopify/ProductVariant/' + SHOPIFY.variants[i.id][i.size], quantity: i.qty }; });
    var label = go.innerHTML;
    shopifyBusy = true; go.setAttribute('aria-busy', 'true'); go.firstChild.textContent = 'Opening checkout… ';
    var done = function (url) { shopifyBusy = false; go.removeAttribute('aria-busy'); go.innerHTML = label; location.href = url; };
    var timer = setTimeout(function () { done(own); }, 12000);
    fetch(SHOPIFY.api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': SHOPIFY.token },
      body: JSON.stringify({ query: 'mutation ($lines: [CartLineInput!]!) { cartCreate(input: { lines: $lines }) { cart { checkoutUrl cost { subtotalAmount { amount currencyCode } } } userErrors { message } } }', variables: { lines: lines } })
    }).then(function (r) { return r.json(); }).then(function (d) {
      clearTimeout(timer);
      var c = d && d.data && d.data.cartCreate && d.data.cartCreate.cart;
      var sub = c && c.cost && c.cost.subtotalAmount;
      var ok = c && /^https:\/\/[a-z0-9-]+\.myshopify\.com\//.test(c.checkoutUrl || '') && sub && sub.currencyCode === 'USD' && Math.abs(parseFloat(sub.amount) - Cart.subtotal()) < 0.01;
      done(ok ? c.checkoutUrl : own);
    }).catch(function () { clearTimeout(timer); done(own); });
  }
  doc.addEventListener('keydown', function (e) {
    if (!root.classList.contains('bag-open')) return;
    if (e.key === 'Escape') { closeBag(); return; }
    if (e.key !== 'Tab') return;
    var f = $$('button:not([disabled]), a[href]', bag).filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { Cart.load(); render(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { Cart.load(); render(); } });

  /* ------------------------------------------------------------------ product page */
  var pdp = $('[data-pdp]');
  if (pdp) {
    var id = pdp.getAttribute('data-pdp'), chosen = '';
    var shots = $$('[data-shot]', pdp), thumbs = $$('[data-thumb]', pdp);
    thumbs.forEach(function (b, n) {
      b.addEventListener('click', function () {
        shots.forEach(function (s, m) { s.classList.toggle('is-on', m === n); });
        thumbs.forEach(function (t, m) { t.setAttribute('aria-pressed', m === n ? 'true' : 'false'); });
      });
    });
    var addBtn = $('[data-add]', pdp), label = $('[data-add-label]', pdp), sizes = $$('[data-size-pick]', pdp), timer;
    sizes.forEach(function (b) {
      b.addEventListener('click', function () {
        chosen = b.getAttribute('data-size-pick');
        sizes.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        addBtn.disabled = false;
        label.textContent = 'Add to bag';
      });
    });
    addBtn.addEventListener('click', function () {
      if (!chosen || !PRODUCTS[id]) return;
      Cart.add(id, chosen);
      pop();
      label.textContent = 'Added';
      clearTimeout(timer);
      timer = setTimeout(function () { label.textContent = 'Add to bag'; }, 1600);
      openBag();
    });
  }

  /* ------------------------------------------------------------------ header and scroll */
  var hd = $('[data-hd]');
  function onScroll() { if (hd) hd.classList.toggle('is-solid', window.scrollY > 16); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (r) { io.observe(r); });
  } else reveals.forEach(function (r) { r.classList.add('is-in'); });

  /* ------------------------------------------------------------------ always the newest version */
  // When a newer version of the site is published, an older copy kept by the browser reloads itself once.
  var BUILD = root.getAttribute('data-build'), lastCheck = 0;
  function checkVersion() {
    if (!BUILD || !window.fetch || location.protocol === 'file:' || Date.now() - lastCheck < 30000) return;
    lastCheck = Date.now();
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.v || j.v === BUILD || store.get('961-reloaded', true) === j.v) return;
      store.set('961-reloaded', j.v, true);
      location.reload();
    }).catch(function () { /* offline: keep the page */ });
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) { lastCheck = 0; checkVersion(); } });
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'visible') checkVersion(); });

  Cart.load();
  render();
  checkVersion();
})();
