/* ==========================================================================
   +961 — site behaviour
   Cart, WhatsApp ordering, checkout, page transitions and motion.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Business settings. Edit these values to update the whole site.
     ------------------------------------------------------------------ */
  var CONFIG = {
    whatsapp: '9613179666',              // used for every WhatsApp link
    phoneDisplay: '+961 3 179 666',
    instagram: 'https://www.instagram.com/961o.fficial/',
    deliveryLebanon: 4,                  // PLACEHOLDER: standard delivery fee in USD inside Lebanon
    deliveryExpress: 6,                  // PLACEHOLDER: express delivery fee in USD inside Lebanon
    freeDeliveryOver: 99,                // orders over this amount (USD, before delivery) get free standard delivery in Lebanon
    // The only countries at checkout (30 Dec 2026, the owner's request). Both get exactly the same: the same
    // delivery fees, free delivery over freeDeliveryOver, the discount codes, Cash on delivery and delivery time.
    deliveryCountries: ['Lebanon', 'Syria'],
    // Discount codes for free delivery in Lebanon (standard and express), typed in the checkout's Discount code box
    // in any letters, with or without spaces. Keep equal to FREE_DELIVERY_CODES in netlify/functions/lib/catalog.mjs,
    // which works out the card and Apple Pay amount.
    freeDeliveryCodes: ['961OFFICIAL'],

    // Every order is emailed to your Gmail inbox through Web3Forms (free).
    // This access key is linked to that inbox. It is public by design.
    web3formsKey: '4537d6ea-4e0d-40dd-b674-000211899699',

    // SETUP 2: the card form inside the checkout (Visa, Mastercard, Amex, Discover, Diners Club, JCB, UnionPay), with Stripe.
    // Put the address of your Netlify site here, like 'https://your-site.netlify.app'. Netlify runs the
    // three small payment functions and holds your two Stripe keys (see README). No keys go in this file.
    // While this is empty, or Netlify does not answer, the Credit card choice uses the Stripe
    // payment links below instead (the customer pays on Stripe's own page).
    stripeApi: 'https://961-official.netlify.app',

    // Credit card on or off. false: the checkout offers Cash on delivery only (no Credit card choice, no Credit
    // card button under Buy now). On now in TEST mode (Stripe sandbox) at the owner's request: the card form shows
    // a clear "Test mode" note and takes no real money. It becomes live automatically once a live Stripe key is
    // connected on Netlify (the test note then disappears on its own).
    cardPayments: false,                 // off since 30 Dec 2026: the owner wants Cash on delivery only (this also hides Apple Pay)
    cardBox: false,                      // the Credit card box at checkout and under Buy now (off: replaced by OMT Pay, 28 Dec 2026)
    // Whish Money and OMT Pay at checkout (Express checkout buttons, the OMT Pay box and their own pages).
    // false since 30 Dec 2026: the owner asked for Cash on delivery only, so no order can come in with a payment
    // that never arrives. true brings them back exactly as they were.
    walletPayments: false,

    // true shows the card option (Stripe sandbox, test mode) to EVERY visitor. false hides it again
    // (you can still try it with ?cardtest). Stripe's page says "Test mode", and your order email says TEST.
    stripeTestLinksPublic: true,

    // TEST ONLY: card payments through the Stripe sandbox "+961 official sandbox" (practice mode,
    // no real money). Hidden from customers: it only shows when the checkout is opened with
    // ?cardtest at the end of the address (checkout.html?cardtest), and ?cardtest=off hides it again.
    // One Stripe payment link per number of hoodies and t-shirts ("hoodies,t-shirts"), up to 10 of each
    // (a few mixes with many t-shirts are not made yet), each with the $4 delivery in Lebanon.
    // Orders over freeDeliveryOver use stripeTestLinksFreeDelivery below instead (same keys, no delivery line).
    // A bag with no link hides the card option and shows a short note; the customer pays cash or orders on WhatsApp.
    stripeTestLinksFreeDelivery: {
      '0,8': 'https://buy.stripe.com/test_fZu00l7867Cl1aM5Bv1wY1G',
      '0,9': 'https://buy.stripe.com/test_9B69AV6427ClaLmgg91wY1H',
      '0,10': 'https://buy.stripe.com/test_4gM00l6423m54mYgg91wY1I',
      '1,7': 'https://buy.stripe.com/test_8x23cx3VUaOxaLm8NH1wY1K',
      '2,5': 'https://buy.stripe.com/test_7sY28t6423m5f1C9RL1wY0K',
      '2,6': 'https://buy.stripe.com/test_7sY28t78609T06IbZT1wY1L',
      '2,7': 'https://buy.stripe.com/test_bJe7sNfECg8RdXy2pj1wY1M',
      '2,8': 'https://buy.stripe.com/test_5kQ14peAyaOx4mY0hb1wY1N',
      '2,9': 'https://buy.stripe.com/test_bJe4gB4ZY5ud1aM0hb1wY1O',
      '2,10': 'https://buy.stripe.com/test_8x214pcsq8Gp3iUd3X1wY1P',
      '3,4': 'https://buy.stripe.com/test_dRm6oJ4ZY1dX7zagg91wY0I',
      '3,5': 'https://buy.stripe.com/test_8x29AV2RQg8R5r29RL1wY0J',
      '4,2': 'https://buy.stripe.com/test_28E14pfEC09TaLm8NH1wY0E',
      '4,3': 'https://buy.stripe.com/test_bJe4gB64209T5r2d3X1wY0F',
      '4,4': 'https://buy.stripe.com/test_5kQfZj3VU3m5dXy0hb1wY0G',
      '4,5': 'https://buy.stripe.com/test_9B614pgIG4q9aLm1lf1wY0H',
      '5,1': 'https://buy.stripe.com/test_3cI6oJ3VU2i12eQbZT1wY0z',
      '5,2': 'https://buy.stripe.com/test_eVqcN74ZYg8Rg5G2pj1wY0A',
      '5,3': 'https://buy.stripe.com/test_cNi28tfEC8Gp6v64xr1wY0B',
      '5,4': 'https://buy.stripe.com/test_7sYcN7csq8Gp4mY6Fz1wY0C',
      '5,5': 'https://buy.stripe.com/test_28E28t1NMaOxcTu6Fz1wY0D',
      '6,0': 'https://buy.stripe.com/test_6oU3cxgIG8Gp7zad3X1wY0L',
      '6,1': 'https://buy.stripe.com/test_fZudRbaki2i1f1C8NH1wY0M',
      '6,2': 'https://buy.stripe.com/test_14A7sN3VU09TdXy0hb1wY0N',
      '6,3': 'https://buy.stripe.com/test_00wbJ38cacWFcTu1lf1wY0O',
      '6,4': 'https://buy.stripe.com/test_6oU7sNgIGf4N9Hi2pj1wY0P',
      '6,5': 'https://buy.stripe.com/test_4gMdRbaki5ud4mY2pj1wY0Q',
      '6,6': 'https://buy.stripe.com/test_7sY5kF6425ud7za0hb1wY0R',
      '6,7': 'https://buy.stripe.com/test_bJe28teAy8Gpg5G0hb1wY0S',
      '6,8': 'https://buy.stripe.com/test_eVq3cxfEC3m52eQd3X1wY0T',
      '6,9': 'https://buy.stripe.com/test_fZubJ3dwu2i16v60hb1wY0U',
      '6,10': 'https://buy.stripe.com/test_eVq7sN9ge9Kt5r27JD1wY0V',
      '7,0': 'https://buy.stripe.com/test_28E14p9ge9Kt5r2bZT1wY0W',
      '7,1': 'https://buy.stripe.com/test_00w28t2RQ6yh6v6gg91wY0X',
      '7,2': 'https://buy.stripe.com/test_6oU4gB8ca8GpaLm5Bv1wY0Y',
      '7,3': 'https://buy.stripe.com/test_3cI7sN4ZY9Kt1aMaVP1wY0Z',
      '7,4': 'https://buy.stripe.com/test_14AaEZaki6yh8DeaVP1wY10',
      '7,5': 'https://buy.stripe.com/test_3cI4gBdwu2i18Degg91wY11',
      '7,6': 'https://buy.stripe.com/test_6oU28tdwu9Kt8Degg91wY12',
      '7,7': 'https://buy.stripe.com/test_3cI3cxfEC1dXbPqgg91wY13',
      '7,8': 'https://buy.stripe.com/test_00wcN72RQ7Cl1aM4xr1wY14',
      '7,9': 'https://buy.stripe.com/test_3cI5kF7866yh9HibZT1wY15',
      '7,10': 'https://buy.stripe.com/test_8x2dRb642f4N3iU2pj1wY16',
      '8,0': 'https://buy.stripe.com/test_aFadRb0JIg8RbPq7JD1wY17',
      '8,1': 'https://buy.stripe.com/test_00wcN72RQ7Clf1Ce811wY18',
      '8,2': 'https://buy.stripe.com/test_8x2bJ36429Kt5r2e811wY19',
      '8,3': 'https://buy.stripe.com/test_bJe9AVeAy2i1aLm1lf1wY1a',
      '8,4': 'https://buy.stripe.com/test_eVq6oJdwue0J8De5Bv1wY1b',
      '8,5': 'https://buy.stripe.com/test_8x27sNbome0Jf1C4xr1wY1c',
      '8,6': 'https://buy.stripe.com/test_28EbJ38ca1dX4mY1lf1wY1d',
      '8,7': 'https://buy.stripe.com/test_28EbJ3aki4q9dXy0hb1wY1e',
      '8,8': 'https://buy.stripe.com/test_bJedRb0JI09T6v60hb1wY1f',
      '8,9': 'https://buy.stripe.com/test_6oU3cx8cae0J9Hifc51wY1g',
      '8,10': 'https://buy.stripe.com/test_7sYeVfcsq5ud9Hi6Fz1wY1h',
      '9,0': 'https://buy.stripe.com/test_9B69AV642bSB06I8NH1wY1i',
      '9,1': 'https://buy.stripe.com/test_3cI7sN9ge4q93iU8NH1wY1j',
      '9,2': 'https://buy.stripe.com/test_6oU6oJbom8GpaLm2pj1wY1k',
      '9,3': 'https://buy.stripe.com/test_dRm3cx7863m5dXye811wY1l',
      '9,4': 'https://buy.stripe.com/test_7sY5kFdwug8Rg5Ggg91wY1m',
      '9,5': 'https://buy.stripe.com/test_00weVf9gecWF1aM2pj1wY1n',
      '9,6': 'https://buy.stripe.com/test_5kQcN71NM7ClaLm4xr1wY1o',
      '9,7': 'https://buy.stripe.com/test_28E14pgIGbSBf1C1lf1wY1p',
      '9,8': 'https://buy.stripe.com/test_28E14p0JI1dXaLm5Bv1wY1q',
      '9,9': 'https://buy.stripe.com/test_5kQaEZbomaOxdXy6Fz1wY1r',
      '9,10': 'https://buy.stripe.com/test_7sY8wR8ca9Ktg5G6Fz1wY1s',
      '10,0': 'https://buy.stripe.com/test_eVq28t0JI7ClaLm4xr1wY1t',
      '10,1': 'https://buy.stripe.com/test_bJe4gB9ge09T5r2aVP1wY1u',
      '10,2': 'https://buy.stripe.com/test_00waEZ9ge3m51aM3tn1wY1v',
      '10,3': 'https://buy.stripe.com/test_cNiaEZ9ge6yhf1C9RL1wY1w',
      '10,4': 'https://buy.stripe.com/test_eVq3cx4ZYcWFbPq1lf1wY1x',
      '10,5': 'https://buy.stripe.com/test_bJe4gBeAyaOxcTufc51wY1y',
      '10,6': 'https://buy.stripe.com/test_28E00l786e0J5r2fc51wY1z',
      '10,7': 'https://buy.stripe.com/test_28EaEZdwuf4N3iU1lf1wY1A',
      '10,8': 'https://buy.stripe.com/test_dRmfZj3VUbSB6v60hb1wY1B',
      '10,9': 'https://buy.stripe.com/test_eVq4gBeAy4q97za4xr1wY1C',
      '10,10': 'https://buy.stripe.com/test_28EaEZ6426yh3iU1lf1wY1D'
    },
    stripeTestLinks: {
      '0,1': 'https://buy.stripe.com/test_6oU28tfEC4q9f1Cgg91wY03',
      '0,2': 'https://buy.stripe.com/test_14AbJ3642f4N1aMgg91wY04',
      '0,3': 'https://buy.stripe.com/test_eVq4gB9gebSB06I1lf1wY05',
      '0,4': 'https://buy.stripe.com/test_4gMbJ36429Kt3iU6Fz1wY0h',
      '0,5': 'https://buy.stripe.com/test_eVq4gB9ge9Kt9Hi6Fz1wY0i',
      '0,6': 'https://buy.stripe.com/test_6oUeVfbom4q91aM6Fz1wY1E',
      '0,7': 'https://buy.stripe.com/test_aFaeVf0JI8GpcTu5Bv1wY1F',
      '1,0': 'https://buy.stripe.com/test_eVq4gB0JIf4N3iU5Bv1wY00',
      '1,1': 'https://buy.stripe.com/test_3cIaEZgIG09T3iU5Bv1wY06',
      '1,2': 'https://buy.stripe.com/test_4gM7sNfEC8Gp7zafc51wY07',
      '1,3': 'https://buy.stripe.com/test_28E8wRbom09T06I2pj1wY08',
      '1,4': 'https://buy.stripe.com/test_4gM6oJ3VUe0Jg5G7JD1wY0t',
      '1,5': 'https://buy.stripe.com/test_dRm8wR0JIf4N5r27JD1wY0w',
      '1,6': 'https://buy.stripe.com/test_28EcN72RQ6yhaLmfc51wY1J',
      '2,0': 'https://buy.stripe.com/test_14AaEZ1NM9Ktg5Ggg91wY01',
      '2,1': 'https://buy.stripe.com/test_dRmaEZ786aOxcTud3X1wY09',
      '2,2': 'https://buy.stripe.com/test_8x26oJbom1dX06I7JD1wY0a',
      '2,3': 'https://buy.stripe.com/test_6oUbJ32RQ8Gp06Ifc51wY0b',
      '2,4': 'https://buy.stripe.com/test_5kQbJ30JI6yh2eQfc51wY0u',
      '2,5': 'https://buy.stripe.com/test_eVqfZj2RQ1dX9Hi4xr1wY0x',
      '3,0': 'https://buy.stripe.com/test_bJecN7aki5ud9Hi9RL1wY02',
      '3,1': 'https://buy.stripe.com/test_28E7sNgIG7Cl6v6fc51wY0c',
      '3,2': 'https://buy.stripe.com/test_bJe8wR1NM2i1aLmaVP1wY0d',
      '3,3': 'https://buy.stripe.com/test_5kQfZj642e0J5r23tn1wY0e',
      '3,4': 'https://buy.stripe.com/test_14A3cxeAyg8RcTu8NH1wY0v',
      '3,5': 'https://buy.stripe.com/test_eVqdRbgIG6yhg5Gd3X1wY0y',
      '4,0': 'https://buy.stripe.com/test_7sYcN74ZY5ud6v68NH1wY0f',
      '4,1': 'https://buy.stripe.com/test_9B600l9ge5ud9Hi7JD1wY0j',
      '4,2': 'https://buy.stripe.com/test_6oU00l2RQ7Cl1aMfc51wY0k',
      '4,3': 'https://buy.stripe.com/test_8x2aEZaki2i15r23tn1wY0l',
      '4,4': 'https://buy.stripe.com/test_eVqaEZaki4q9cTu3tn1wY0m',
      '4,5': 'https://buy.stripe.com/test_5kQ3cx4ZYg8R1aM8NH1wY0n',
      '5,0': 'https://buy.stripe.com/test_28E8wR3VU4q9bPq2pj1wY0g',
      '5,1': 'https://buy.stripe.com/test_aFa8wR0JI7Cl4mY0hb1wY0o',
      '5,2': 'https://buy.stripe.com/test_4gM6oJgIG3m5dXy3tn1wY0p',
      '5,3': 'https://buy.stripe.com/test_3cI4gB642e0J06Ie811wY0q',
      '5,4': 'https://buy.stripe.com/test_8x228t7867Cl4mY4xr1wY0r',
      '5,5': 'https://buy.stripe.com/test_dRm7sN6429Ktg5GbZT1wY0s'
    }
  };

  // Each product lists its colours. The first colour is the default.
  var PRODUCTS = {
    hoodie: {
      id: 'hoodie', name: '+961 Hoodie', price: 19, url: 'hoodie.html', short: 'Hoodie',
      colours: {
        black: { label: 'Black', img: 'hoodie', tile: 'light',
          alt: ['+961 Hoodie in black, front view with a small white +961 print on the chest', '+961 Hoodie in black, back view with a large white +961 print across the back'],
          desc: 'A black hoodie with +961 printed small on the chest and large across the back. Relaxed through the body with a soft brushed-fleece inside — made for every day, and for cool nights wherever you are.',
          print: '+961 printed in white on the chest and across the back' }
      }
    },
    tshirt: {
      id: 'tshirt', name: '+961 T-Shirt', price: 13, url: 't-shirt.html', short: 'T-Shirt',
      colours: {
        white: { label: 'White', img: 'tshirt', tile: 'dark',
          alt: ['+961 T-Shirt in white, front view with a small black +961 print on the chest', '+961 T-Shirt in white, back view with a large black +961 print across the back'],
          desc: 'A white t-shirt with +961 printed small on the chest and large across the back. Crew neck and short sleeves, in soft 100% cotton jersey with an easy everyday fit.',
          print: '+961 printed in black on the chest and across the back' }
      }
    }
  };
  var CARD_TEST = (function () {
    try {
      var q = new URLSearchParams(location.search).get('cardtest');
      // Stored in localStorage so the owner's preview sticks across tabs, reloads and app switches on this device.
      // Opening the link once turns it on until ?cardtest=off; customers never have the link, so they never see it.
      if (q === 'off') localStorage.removeItem('961-cardtest');
      else if (q !== null) localStorage.setItem('961-cardtest', '1');
      return localStorage.getItem('961-cardtest') === '1';
    } catch (e) { return false; }
  })();
  function colourKeys(id) { return Object.keys(PRODUCTS[id].colours); }
  function validColour(id, c) { return PRODUCTS[id].colours[c] ? c : colourKeys(id)[0]; }
  // One product in one colour, with everything the page needs to show it
  function pv(id, colour) {
    var p = PRODUCTS[id], key = validColour(id, colour), c = p.colours[key];
    var img = function (view, w) { return 'assets/img/' + c.img + '-' + view + '-' + w + '.webp?v=15940c58'; };
    var set = function (view) { return [400, 600, 800, 1000, 1200, 1500].map(function (w) { return img(view, w) + ' ' + w + 'w'; }).join(', '); };
    return {
      id: id, name: p.name, price: p.price, url: p.url, colourKey: key, colour: c.label,
      waName: c.label + ' ' + p.short, type: p.short, colourCount: colourKeys(id).length, tile: c.tile, desc: c.desc, print: c.print,
      thumb: img('front', 400), thumb600: img('front', 600), img: img,
      views: [{ src: img('front', 1000), set: set('front'), src1500: img('front', 1500), alt: c.alt[0] }, { src: img('back', 1000), set: set('back'), src1500: img('back', 1500), alt: c.alt[1] }]
    };
  }
  var SIZES = ['S', 'M', 'L'];
  var ROUTES = ['index', 'shop', 'hoodie', 't-shirt', 'checkout', 'about', 'size-guide', 'faq', 'privacy', '404'];

  /* ------------------------------------------------------------------ utils */
  var doc = document, root = doc.documentElement;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function money(n) { return '$' + n; }
  function cents(n) { return '$' + Number(n).toFixed(2); }   // $19.00, as in the checkout order summary
  // free delivery in Lebanon on orders over CONFIG.freeDeliveryOver
  function freeDelivery(sub) { return sub > CONFIG.freeDeliveryOver; }
  function deliveryFee(sub) { return freeDelivery(sub) ? 0 : CONFIG.deliveryLebanon; }
  function feeText(f) { return f === 0 ? 'Free' : money(f); }
  function freeDeliveryGap(sub) { return Math.floor(CONFIG.freeDeliveryOver - sub) + 1; }  // dollars to add to go over
  function freeDeliveryLine(sub) {
    return freeDelivery(sub) ? 'Your order gets free delivery.' : 'Add ' + money(freeDeliveryGap(sub)) + ' more for free delivery.';
  }
  // Estimated delivery in Lebanon: 2 to 4 working days after the order (Monday to Friday, fixed public holidays skipped)
  var HOLIDAYS = ['1-1', '1-6', '2-9', '3-25', '5-1', '5-25', '8-15', '11-22', '12-25'];
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function workingDaysAfter(n) {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    while (n > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6 && HOLIDAYS.indexOf((d.getMonth() + 1) + '-' + d.getDate()) < 0) n--;
    }
    return d;
  }
  function deliveryWindow() {   // e.g. "Thu 24 – Tue 29 Dec"
    var a = workingDaysAfter(2), b = workingDaysAfter(4);
    return DAY[a.getDay()] + ' ' + a.getDate() + (a.getMonth() === b.getMonth() ? '' : ' ' + MON[a.getMonth()]) + ' \u2013 ' + DAY[b.getDay()] + ' ' + b.getDate() + ' ' + MON[b.getMonth()];
  }
  // Shipping-method delivery estimates (local same-hour delivery)
  function standardWindow() { return 'Within 1\u00bd hours'; }
  function expressWindow() { return 'Within 30 minutes'; }
  // Headline test on the home page: each visitor sees one of two headlines (the same one on later visits). The order
  // email says which one the customer saw, so the orders show which headline sells better. ?headline=a or ?headline=b shows one.
  var HEADLINES = { A: "Wherever you are, you're +961.", B: '+961. More than a number.' };
  function headlineSeen() { var v = store.get('961-headline'); return HEADLINES[v] ? v + ': ' + HEADLINES[v] : 'Did not see the home page'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function waLink(text) { return 'https://wa.me/' + CONFIG.whatsapp + (text ? '?text=' + encodeURIComponent(text) : ''); }
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* storage unavailable */ } },
    del: function (k, s) { try { (s ? sessionStorage : localStorage).removeItem(k); } catch (e) { /* storage unavailable */ } }
  };
  var reduce = true;  // the heavy motion engine stays off: no intro, no page curtain, pages change instantly
  var ui = (function () { try { return !window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();  // short animations (buttons, bag, photos) unless the device asks for less motion
  var G = (!reduce && window.gsap) ? window.gsap : null;
  var ST = G && window.ScrollTrigger ? window.ScrollTrigger : null;
  if (ST) G.registerPlugin(ST);
  var EASE = 'power3.out', EASE_IO = 'power3.inOut';
  var lite = false;
  try {
    var conn = navigator.connection;
    lite = !!(conn && conn.saveData) || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2);
  } catch (e) { /* unknown device */ }
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (lite) document.documentElement.classList.add('is-lite');
  // phones: the address bar showing or hiding does not recalculate every animation
  if (ST) ST.config({ ignoreMobileResize: true });

  var ICON = {
    minus: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    wa: '<svg class="icon icon--wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>'
  };

  if (/[?&]placeholders\b/.test(location.search)) root.classList.add('show-placeholders');

  /* ------------------------------------------------------------------ smooth scroll */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    if (G) {
      if (ST) lenis.on('scroll', ST.update);
      G.ticker.add(function (t) { lenis.raf(t * 1000); });
      G.ticker.lagSmoothing(0);
    } else {
      var rafLoop = function (t) { lenis.raf(t); requestAnimationFrame(rafLoop); };
      requestAnimationFrame(rafLoop);
    }
  }
  // the header row only: the announcement bar above it slides away once the page has scrolled
  function headerOffset() { var h = $('#header'); if (!h) return 72; var a = $('[data-ann]', h); return h.offsetHeight - (a ? a.offsetHeight : 0); }
  function scrollToY(y, immediate) {
    if (lenis) lenis.scrollTo(y, { immediate: !!immediate, force: true, duration: 1.1 });
    else window.scrollTo({ top: y, behavior: immediate || reduce ? 'auto' : 'smooth' });
  }
  function scrollToEl(el, immediate, extra) {
    var y = el.getBoundingClientRect().top + window.scrollY - headerOffset() - (extra || 24);
    scrollToY(Math.max(0, y), immediate);
  }
  var locks = 0;
  function lockScroll(on) {
    locks = Math.max(0, locks + (on ? 1 : -1));
    if (locks > 0) { if (lenis) lenis.stop(); root.style.overflow = 'hidden'; }
    else { if (lenis) lenis.start(); root.style.overflow = ''; }
  }

  /* ------------------------------------------------------------------ cart */
  var Cart = {
    items: [],
    load: function () {
      var v = [];
      try { v = JSON.parse(store.get('961-cart') || '[]'); } catch (e) { v = []; }
      this.items = Array.isArray(v) ? v.filter(function (i) {
        // a colour that is no longer sold (e.g. the black t-shirt) is taken out of the bag rather than swapped
        return i && PRODUCTS[i.id] && SIZES.indexOf(i.size) > -1 && i.qty > 0 && (!i.colour || PRODUCTS[i.id].colours[i.colour]);
      }).map(function (i) { return { id: i.id, colour: validColour(i.id, i.colour), size: i.size, qty: Math.min(99, Math.max(1, i.qty | 0)) }; }) : [];
      var merged = [];
      this.items.forEach(function (i) {
        var same = merged.filter(function (m) { return m.id === i.id && m.colour === i.colour && m.size === i.size; })[0];
        if (same) same.qty = Math.min(99, same.qty + i.qty); else merged.push(i);
      });
      this.items = merged;
    },
    save: function () { store.set('961-cart', JSON.stringify(this.items)); renderCart(); },
    find: function (id, colour, size) { return this.items.filter(function (i) { return i.id === id && i.colour === colour && i.size === size; })[0]; },
    add: function (id, colour, size, qty) { colour = validColour(id, colour); var it = this.find(id, colour, size); if (it) it.qty = Math.min(99, it.qty + qty); else this.items.push({ id: id, colour: colour, size: size, qty: qty }); this.save(); },
    ensure: function (id, colour, size) { colour = validColour(id, colour); if (!this.find(id, colour, size)) this.add(id, colour, size, 1); },
    set: function (id, colour, size, qty) { var it = this.find(id, colour, size); if (!it) return; it.qty = Math.min(99, Math.max(1, qty)); this.save(); },
    remove: function (id, colour, size) { this.items = this.items.filter(function (i) { return !(i.id === id && i.colour === colour && i.size === size); }); this.save(); },
    clear: function () { this.items = []; this.save(); },
    count: function () { return this.items.reduce(function (n, i) { return n + i.qty; }, 0); },
    subtotal: function () { return this.items.reduce(function (n, i) { return n + i.qty * PRODUCTS[i.id].price; }, 0); }
  };
  Cart.load();
  window.addEventListener('storage', function (e) { if (e.key === '961-cart') { Cart.load(); renderCart(); } });

  function cartMessage() {
    var lines = Cart.items.map(function (i) {
      var p = pv(i.id, i.colour);
      return '- ' + p.waName + ', size ' + i.size + ', quantity ' + i.qty + ': ' + money(p.price * i.qty);
    });
    return "Hi +961, I'd like to order:\n" + lines.join('\n') + '\nTotal: ' + money(Cart.subtotal()) + (freeDelivery(Cart.subtotal()) ? ' (free delivery)' : ' (delivery not included)');
  }

  var cartEl = $('#cart');
  var shownCount = null;
  function renderCart() {
    var n = Cart.count();
    root.classList.toggle('has-bag', n > 0);
    root.style.setProperty('--bag-lines', Cart.items.length);
    try { doc.dispatchEvent(new CustomEvent('961:cart')); } catch (e) { /* old browser */ }
    $$('[data-cart-count]').forEach(function (el) {
      el.classList.toggle('has-items', n > 0);
      el.innerHTML = '<span>' + n + '</span>';
      if (G && shownCount !== null && n !== shownCount) G.fromTo(el.firstChild, { yPercent: n > shownCount ? 100 : -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: EASE });
    });
    shownCount = n;
    $$('[data-cart-open]').forEach(function (b) { b.setAttribute('aria-label', 'Open bag, ' + n + (n === 1 ? ' item' : ' items')); });
    if (!cartEl) return;
    $('[data-cart-title-count]', cartEl).textContent = n ? '(' + n + ')' : '';
    var list = $('[data-cart-lines]', cartEl), empty = $('[data-cart-empty]', cartEl), foot = $('[data-cart-foot]', cartEl);
    empty.hidden = n > 0; foot.hidden = n === 0; list.hidden = n === 0;
    list.innerHTML = Cart.items.map(function (i) {
      var p = pv(i.id, i.colour);
      return '<li class="line-item" data-id="' + i.id + '" data-colour="' + i.colour + '" data-size="' + i.size + '">' +
        '<a class="line-item__media tile--' + p.tile + '" href="' + p.url + (p.colourKey !== colourKeys(p.id)[0] ? '?colour=' + p.colourKey : '') + '"><img src="' + p.thumb + '" alt="' + esc(p.name) + ' in ' + p.colour.toLowerCase() + ', front view" width="600" height="750" loading="lazy" decoding="async"></a>' +
        '<div class="line-item__info">' +
          '<div class="line-item__top"><p class="line-item__name">' + esc(p.name) + '</p><p class="line-item__price">' + money(p.price * i.qty) + '</p></div>' +
          '<p class="small muted">' + p.colour + ' / ' + i.size + '</p>' +
          '<div class="line-item__actions">' +
            '<div class="qty" role="group" aria-label="Quantity, ' + esc(p.name) + ' size ' + i.size + '">' +
              '<button type="button" data-qty="-1" aria-label="Decrease quantity"' + (i.qty <= 1 ? ' disabled' : '') + '>' + ICON.minus + '</button>' +
              '<output aria-live="polite">' + i.qty + '</output>' +
              '<button type="button" data-qty="1" aria-label="Increase quantity"' + (i.qty >= 99 ? ' disabled' : '') + '>' + ICON.plus + '</button>' +
            '</div>' +
            '<button type="button" class="line-item__remove" data-remove>Remove</button>' +
          '</div>' +
        '</div></li>';
    }).join('');
    $('[data-cart-subtotal]', cartEl).textContent = money(Cart.subtotal());
    var freeText = $('[data-free-del-text]', cartEl), freeBar = $('[data-free-del-bar]', cartEl);
    if (freeText) freeText.textContent = freeDeliveryLine(Cart.subtotal()).replace(/\.$/, '');  // the motorcycle emoji follows
    var feeEl = $('[data-cart-fee]', cartEl);
    if (feeEl) feeEl.textContent = feeText(deliveryFee(Cart.subtotal()));
    if (freeBar) freeBar.style.width = Math.min(100, Cart.subtotal() / (CONFIG.freeDeliveryOver + 1) * 100) + '%';
    $$('[data-free-del]', cartEl).forEach(function (el) { el.classList.toggle('is-free', freeDelivery(Cart.subtotal())); });
    var wa = $('[data-cart-wa]', cartEl);
    if (wa) wa.href = waLink(n ? cartMessage() : "Hi +961, I'd like to place an order.");
    renderBagExtras(n);
  }
  // In the bag: offer the other piece (one tap on a size adds it), and say when the order arrives.
  function renderBagExtras(n) {
    var body = $('.drawer__body', cartEl), foot = $('[data-cart-foot]', cartEl);
    if (!body || !foot) return;
    var up = $('[data-upsell]', cartEl);
    if (!up) { up = doc.createElement('div'); up.className = 'upsell'; up.setAttribute('data-upsell', ''); body.appendChild(up); }
    var has = {}; Cart.items.forEach(function (i) { has[i.id] = true; });
    var other = has.hoodie && !has.tshirt ? 'tshirt' : has.tshirt && !has.hoodie ? 'hoodie' : '';
    up.hidden = !n || !other;
    if (other && up.getAttribute('data-for') !== other) {
      var v = pv(other, colourKeys(other)[0]);
      up.setAttribute('data-for', other);
      up.innerHTML = '<p class="upsell__label">Complete the set</p><div class="upsell__card">' +
        '<a class="upsell__media tile--' + v.tile + '" href="' + v.url + '" tabindex="-1" aria-hidden="true"><img src="' + v.thumb + '" alt="" loading="lazy" decoding="async"></a>' +
        '<div><p class="upsell__name">' + esc(v.name) + '</p><p class="upsell__price">' + money(v.price) + '</p>' +
        '<div class="upsell__sizes" role="group" aria-label="Add the ' + esc(v.name) + ' to your bag"><span>Add</span>' +
        SIZES.map(function (z) { return '<button type="button" data-upsell-add="' + z + '" data-id="' + other + '" aria-label="Add the ' + esc(v.name) + ' in size ' + z + '">' + z + '</button>'; }).join('') +
        '</div></div></div>';
    }
    var eta = $('[data-cart-eta]', cartEl);
    if (!eta) {
      eta = doc.createElement('p'); eta.className = 'drawer__eta'; eta.setAttribute('data-cart-eta', '');
      var fd = $('[data-free-del]', foot); if (fd) fd.insertAdjacentElement('afterend', eta); else foot.insertBefore(eta, foot.firstChild);
    }
    eta.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5h11v10h-11zM13.5 9.5h4l3 3.5v3.5h-7"/><circle cx="6.5" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/></svg>' +
      '<span>Order today, arrives ' + esc(deliveryWindow()) + '</span>';
  }
  if (cartEl) {
    cartEl.addEventListener('click', function (e) {
      var li = e.target.closest('.line-item');
      if (!li) return;
      var id = li.dataset.id, colour = li.dataset.colour, size = li.dataset.size, it = Cart.find(id, colour, size);
      var q = e.target.closest('[data-qty]');
      if (q && it) { Cart.set(id, colour, size, it.qty + parseInt(q.dataset.qty, 10)); var b = $('.line-item[data-id="' + id + '"][data-colour="' + colour + '"][data-size="' + size + '"] [data-qty="' + q.dataset.qty + '"]', cartEl); if (b && !b.disabled) b.focus(); return; }
      if (e.target.closest('[data-remove]')) {
        li.classList.add('is-leaving');
        setTimeout(function () { Cart.remove(id, colour, size); var c = $('[data-cart-close]', cartEl); if (!Cart.count() && c) c.focus(); }, ui ? 300 : 0);
      }
    });
  }

  function prefersReduce() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  // A quick, friendly bounce of the bag icon when something is added.
  function bounceCart() {
    if (prefersReduce()) return;
    var b = $('.header .cart-btn') || $('.cart-btn');
    if (!b) return;
    b.classList.remove('is-bouncing'); void b.offsetWidth; b.classList.add('is-bouncing');
    clearTimeout(b._bt); b._bt = setTimeout(function () { b.classList.remove('is-bouncing'); }, 650);
    var n = $('.cart-btn__count', b);
    if (n) { n.classList.remove('is-pop'); void n.offsetWidth; n.classList.add('is-pop'); setTimeout(function () { n.classList.remove('is-pop'); }, 500); }
  }
  // A copy of the product photo flies from the page into the bag icon.
  function flyToBag(from) {
    var target = $('.header .cart-btn');
    if (!G || !target) { bounceCart(); return; }
    var img = null, best = 0, vw = window.innerWidth, vh = window.innerHeight;
    $$('.pdp__slide img', mainEl).forEach(function (im) {
      var r = im.getBoundingClientRect();
      var vis = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (vis > best) { best = vis; img = im; }
    });
    var a;
    if (img && best > 20000) {
      var ir = img.getBoundingClientRect();
      a = { left: ir.left, top: ir.top, width: ir.width, height: ir.height };
    } else {
      img = $('.pdp__slide img', mainEl);
      var fr = (from || target).getBoundingClientRect();
      a = { left: fr.left + fr.width / 2 - 48, top: fr.top - 132, width: 96, height: 120 };
    }
    if (!img) { bounceCart(); return; }
    var slide = img.closest('.media');
    var c = doc.createElement('img');
    c.src = img.currentSrc || img.src; c.alt = ''; c.setAttribute('aria-hidden', 'true'); c.className = 'fly';
    c.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;background:' + (slide ? getComputedStyle(slide).backgroundColor : '#fff');
    doc.body.appendChild(c);
    var b = target.getBoundingClientRect();
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    var tl = G.timeline({ onComplete: function () { c.remove(); bounceCart(); } });
    tl.to(c, { scale: 0.92, duration: 0.18, ease: 'power2.out' }, 0)
      .to(c, { x: dx, duration: 0.85, ease: 'power2.inOut' }, 0.12)
      .to(c, { y: dy, duration: 0.85, ease: 'power3.in' }, 0.12)
      .to(c, { scale: 24 / a.width, duration: 0.85, ease: 'power2.out' }, 0.12)
      .to(c, { opacity: 0, duration: 0.18, ease: 'none' }, 0.82);
  }

  /* ------------------------------------------------------------------ overlays */
  var layers = [];
  var lastFocus = null;
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';
  function openLayer(el, opts) {
    if (layers.indexOf(el) > -1) return;
    lastFocus = doc.activeElement;
    layers.push(el);
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    if (opts && opts.scrim) $('.scrim').classList.add('is-open');
    lockScroll(true);
    updateChrome();
    setTimeout(function () { var f = (opts && opts.focus) || $(FOCUSABLE, el); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(el, why) {
    var i = layers.indexOf(el);
    if (i < 0) return;
    layers.splice(i, 1);
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (!layers.some(function (l) { return l === cartEl; })) $('.scrim').classList.remove('is-open');
    lockScroll(false);
    updateChrome();
    if (lastFocus && lastFocus.focus && doc.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    if (el._onClose) { var after = el._onClose; el._onClose = null; after(why); }
  }
  function closeAll() { layers.slice().reverse().forEach(function (l) { l === menuEl ? toggleMenu(false) : closeLayer(l, 'all'); }); }
  doc.addEventListener('keydown', function (e) {
    var top = layers[layers.length - 1];
    if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); top === menuEl ? toggleMenu(false) : closeLayer(top); return; }
    if (e.key === 'Tab') {
      var scope = top === menuEl ? [$('#header')].concat([menuEl]) : [top];
      var f = [];
      scope.forEach(function (s) { f = f.concat($$(FOCUSABLE, s).filter(function (x) { return x.offsetParent !== null || x === doc.activeElement; })); });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && doc.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  // menu
  var menuEl = $('#menu');
  var menuBtn = $('.menu-toggle');
  function toggleMenu(open) {
    if (!menuEl) return;
    if (open === undefined) open = !menuEl.classList.contains('is-open');
    if (open) {
      root.classList.add('menu-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', 'Close menu');
      openLayer(menuEl, { focus: $('a', menuEl) });
    } else {
      root.classList.remove('menu-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Open menu');
      closeLayer(menuEl);
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { toggleMenu(); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && menuEl && menuEl.classList.contains('is-open')) toggleMenu(false); });

  // cart drawer
  $$('[data-cart-open]').forEach(function (b) { b.addEventListener('click', function () { if (menuEl && menuEl.classList.contains('is-open')) toggleMenu(false); openLayer(cartEl, { scrim: true }); }); });
  $$('[data-cart-close]').forEach(function (b) { b.addEventListener('click', function () { closeLayer(cartEl); }); });
  $('.scrim').addEventListener('click', function () { closeLayer(cartEl); });

  // size guide modal
  var sizeModal = $('#size-modal');
  function openSizeGuide(productId) {
    if (!sizeModal) return;
    selectSizeTab(productId === 'tshirt' ? 'tshirt' : 'hoodie');
    openLayer(sizeModal);
  }
  function selectSizeTab(id) {
    $$('[role="tab"]', sizeModal).forEach(function (t) {
      var on = t.dataset.tab === id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  if (sizeModal) {
    $$('[data-modal-close]', sizeModal).forEach(function (b) { b.addEventListener('click', function () { closeLayer(sizeModal); }); });
    $$('[role="tab"]', sizeModal).forEach(function (t) {
      t.addEventListener('click', function () { selectSizeTab(t.dataset.tab); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var tabs = $$('[role="tab"]', sizeModal), i = tabs.indexOf(t), n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        selectSizeTab(n.dataset.tab); n.focus();
      });
    });
    $$('a', sizeModal).forEach(function (a) { a.addEventListener('click', function () { closeLayer(sizeModal); }); });
  }

  /* ------------------------------------------------------------------ style quiz
     Four questions picked at random from the list below. Each answer is a trait;
     the products whose traits match the most answers are recommended.
     To add a product to the quiz, give it the same traits in QUIZ_TRAITS. */
  var QUIZ_QUESTIONS = [
    { key: 'sleeves', q: 'Long sleeves or short sleeves?', a: [['long', 'Long sleeves', 'Covered arms, whatever the weather'], ['short', 'Short sleeves', 'Light and easy']] },
    { key: 'fabric', q: 'Heavy fabric or light fabric?', a: [['heavy', 'Heavy fabric', 'Thick, soft and warm'], ['light', 'Light fabric', 'Breathable on hot days']] },
    { key: 'colour', q: 'Black or white?', a: [['black', 'Black', 'Bold, with a white print'], ['white', 'White', 'Clean, with a black print']] },
    { key: 'season', q: 'When will you wear it most?', a: [['cool', 'Cool evenings', 'Autumn and winter nights'], ['warm', 'Warm days', 'Spring and summer']] },
    { key: 'hood', q: 'Hood or no hood?', a: [['yes', 'With a hood', 'For wind, rain or quiet days'], ['no', 'No hood', 'A clean neckline']] },
    { key: 'pocket', q: 'Front pocket or clean front?', a: [['yes', 'Front pocket', 'Somewhere for your hands and phone'], ['no', 'Clean front', 'Nothing but the print']] },
    { key: 'place', q: 'Pick your weekend.', a: [['mountain', 'A winter night in Faraya', 'Cold air, warm layers'], ['coast', 'A summer day in Batroun', 'Sun, sea and a light tee']] },
    { key: 'feel', q: 'How do you like it to feel?', a: [['cosy', 'Soft and cosy', 'Something to live in'], ['light', 'Light and simple', 'Throw it on and go']] }
  ];
  var QUIZ_TRAITS = {
    hoodie: { sleeves: 'long', fabric: 'heavy', colour: 'black', season: 'cool', hood: 'yes', pocket: 'yes', place: 'mountain', feel: 'cosy' },
    tshirt: { sleeves: 'short', fabric: 'light', colour: 'white', season: 'warm', hood: 'no', pocket: 'no', place: 'coast', feel: 'light' }
  };
  var quizEl = $('#quiz'), quizBody = quizEl ? $('[data-quiz-body]', quizEl) : null, quiz = null, lastQuizSet = '';
  function shuffle(list) {
    var a = list.slice();
    for (var n = a.length - 1; n > 0; n--) { var j = Math.floor(Math.random() * (n + 1)); var t = a[n]; a[n] = a[j]; a[j] = t; }
    return a;
  }
  function newQuiz() {
    var set, sig;
    do { set = shuffle(QUIZ_QUESTIONS).slice(0, 4); sig = set.map(function (q) { return q.key; }).sort().join(); }
    while (sig === lastQuizSet && QUIZ_QUESTIONS.length > 4);
    lastQuizSet = sig;
    quiz = { qs: set.map(function (q) { return { key: q.key, q: q.q, a: shuffle(q.a) }; }), step: 0, answers: [] };
  }
  function showQuizView(html, back) {
    quizBody.innerHTML = html;
    var view = quizBody.firstElementChild;
    if (back) view.classList.add('is-back');
    requestAnimationFrame(function () { requestAnimationFrame(function () { view.classList.add('is-in'); }); });
    var h = $('h2', view); if (h) h.focus({ preventScroll: true });
  }
  function renderQuizStep(back) {
    var q = quiz.qs[quiz.step], n = quiz.qs.length;
    var picked = quiz.answers[quiz.step];
    showQuizView(
      '<div class="quiz__step">' +
        '<div class="quiz__progress"><span>Question ' + (quiz.step + 1) + ' of ' + n + '</span><span class="quiz__bar" aria-hidden="true"><i style="transform:scaleX(' + ((quiz.step + 1) / n) + ')"></i></span></div>' +
        '<h2 class="quiz__q" tabindex="-1">' + esc(q.q) + '</h2>' +
        '<div class="quiz__opts">' + q.a.map(function (o, k) {
          return '<button class="quiz__opt' + (picked && picked.value === o[0] ? ' is-picked' : '') + '" type="button" data-answer="' + k + '"><span class="quiz__opt-title">' + esc(o[1]) + '</span><span class="quiz__opt-text">' + esc(o[2]) + '</span></button>';
        }).join('') + '</div>' +
        (quiz.step > 0 ? '<button class="quiz__back text-link small" type="button" data-quiz-back>Back</button>' : '') +
      '</div>', back);
  }
  function quizCard(p) {
    return '<a class="quiz__card" href="' + p.url + (p.colourKey !== colourKeys(p.id)[0] ? '?colour=' + p.colourKey : '') + '">' +
      '<span class="quiz__card-media tile--' + p.tile + '"><img src="' + p.thumb600 + '" alt="' + esc(p.name) + ' in ' + p.colour.toLowerCase() + '" width="600" height="750" decoding="async"></span>' +
      '<span class="quiz__card-info"><span class="quiz__card-name">' + esc(p.name) + '</span><span class="quiz__card-sub">' + esc(p.type) + '</span><span class="quiz__card-price">' + money(p.price) + '.00</span><span class="quiz__card-colours"><span class="card__dot card__dot--' + p.colourKey + '" aria-hidden="true"></span><span class="card__colours-n">' + p.colourCount + (p.colourCount === 1 ? ' Color' : ' Colors') + '<span class="sr-only">: ' + esc(p.colour) + '</span></span></span><span class="quiz__card-cta">View ' + esc(p.name.replace('+961 ', 'the ').toLowerCase().replace('the ', 'the ')) + ' →</span></span>' +
    '</a>';
  }
  function renderQuizResult() {
    var scores = Object.keys(QUIZ_TRAITS).filter(function (id) { return PRODUCTS[id]; }).map(function (id) {
      var traits = QUIZ_TRAITS[id];
      var matched = quiz.answers.filter(function (a) { var t = traits[a.key]; return Array.isArray(t) ? t.indexOf(a.value) > -1 : t === a.value; });
      return { id: id, score: matched.length, matched: matched };
    }).sort(function (x, y) { return y.score - x.score; });
    var best = scores[0].score;
    var colourAnswer = quiz.answers.filter(function (a) { return a.key === 'colour'; })[0];
    var pickedColour = colourAnswer ? colourAnswer.value : null;
    var winners = scores.filter(function (s) { return s.score === best; });
    var tie = winners.length > 1;
    var title = tie ? 'You are a 50/50.' : 'Your match: ' + PRODUCTS[winners[0].id].name + (colourKeys(winners[0].id).length > 1 && pickedColour ? ' in ' + pv(winners[0].id, pickedColour).colour.toLowerCase() : '') + '.';
    var text = tie
      ? 'Your answers fit both pieces equally. Start with either, or wear one of each.'
      : 'It matches ' + best + ' of your ' + quiz.answers.length + ' answers: ' + winners[0].matched.map(function (a) { return a.label.charAt(0).toLowerCase() + a.label.slice(1); }).join(', ') + '.';
    showQuizView(
      '<div class="quiz__result">' +
        '<p class="quiz__progress"><span>Your result</span></p>' +
        '<h2 class="quiz__q" tabindex="-1">' + esc(title) + '</h2>' +
        '<p class="small muted">' + esc(text) + '</p>' +
        '<div class="quiz__cards' + (tie ? ' is-pair' : '') + '">' + winners.map(function (w) { return quizCard(pv(w.id, pickedColour)); }).join('') + '</div>' +
        '<button class="quiz__back text-link small" type="button" data-quiz-restart>Take the quiz again (new questions)</button>' +
      '</div>');
  }
  if (quizEl) {
    doc.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open-quiz]');
      if (!t) return;
      newQuiz();
      renderQuizStep();
      openLayer(quizEl, { focus: $('.quiz__q', quizBody) });
    });
    $$('[data-quiz-close]', quizEl).forEach(function (b) { b.addEventListener('click', function () { closeLayer(quizEl); }); });
    quizBody.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-answer]');
      if (opt && quiz && !quiz.busy) {
        var q = quiz.qs[quiz.step], o = q.a[parseInt(opt.getAttribute('data-answer'), 10)];
        quiz.answers[quiz.step] = { key: q.key, value: o[0], label: o[1] };
        $$('.quiz__opt', quizBody).forEach(function (b) { b.classList.toggle('is-picked', b === opt); });
        quiz.busy = true;
        setTimeout(function () {
          quiz.busy = false;
          quiz.step++;
          if (quiz.step < quiz.qs.length) renderQuizStep(); else renderQuizResult();
        }, ui ? 260 : 0);
        return;
      }
      if (e.target.closest('[data-quiz-back]') && quiz && quiz.step > 0) { quiz.step--; renderQuizStep(true); return; }
      if (e.target.closest('[data-quiz-restart]')) { newQuiz(); renderQuizStep(); return; }
      if (e.target.closest('.quiz__card')) closeLayer(quizEl);
    });
  }

  // lightbox
  var lb = $('#lightbox'), lbState = { p: null, i: 0 };
  // Zoom shows the photo already on the page at once, then the sharpest version when it has loaded.
  function lbSet(img, v) {
    img.alt = v.alt;
    img.src = v.src;
    img.setAttribute('data-want', v.src1500);
    var hi = new Image();
    hi.onload = function () { if (img.getAttribute('data-want') === v.src1500) img.src = v.src1500; };
    hi.src = v.src1500;
  }
  function lbShow(i) {
    var v = lbState.p.views;
    lbState.i = (i + v.length) % v.length;
    var img = $('.lightbox__img', lb);
    $('.lightbox__stage', lb).classList.remove('is-zoomed');
    img.style.opacity = '0';
    setTimeout(function () {
      lbSet(img, v[lbState.i]);
      img.style.opacity = '1';
    }, ui ? 150 : 0);
    $('.lightbox__count', lb).textContent = (lbState.i + 1) + ' / ' + v.length;
  }
  function openLightbox(p, i) {
    if (!lb) return;
    lbState.p = p;
    lb.dataset.theme = p.tile;
    var img = $('.lightbox__img', lb);
    lbSet(img, p.views[i]); lbState.i = i;
    $('.lightbox__count', lb).textContent = (i + 1) + ' / ' + p.views.length;
    $('.lightbox__stage', lb).classList.remove('is-zoomed');
    openLayer(lb, { focus: $('[data-lb-close]', lb) });
  }
  if (lb) {
    $('[data-lb-close]', lb).addEventListener('click', function () { closeLayer(lb); });
    $('[data-lb-prev]', lb).addEventListener('click', function () { lbShow(lbState.i - 1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { lbShow(lbState.i + 1); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') lbShow(lbState.i + 1); if (e.key === 'ArrowLeft') lbShow(lbState.i - 1); });
    var stage = $('.lightbox__stage', lb), lbImg = $('.lightbox__img', lb), down = null, moved = false;
    var setOrigin = function (e) {
      var r = lbImg.getBoundingClientRect();
      var x = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100));
      var y = Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100));
      lbImg.style.transformOrigin = x + '% ' + y + '%';
    };
    stage.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; moved = false; });
    stage.addEventListener('pointermove', function (e) {
      if (down && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6) moved = true;
      if (stage.classList.contains('is-zoomed') && (e.pointerType === 'mouse' || down)) setOrigin(e);
    });
    stage.addEventListener('pointerup', function (e) {
      if (!moved) {
        if (!stage.classList.contains('is-zoomed')) setOrigin(e);
        stage.classList.toggle('is-zoomed');
      }
      down = null;
    });
    stage.addEventListener('pointercancel', function () { down = null; });
    // swipe between views when not zoomed
    var sx = null;
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx === null || stage.classList.contains('is-zoomed')) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { moved = true; lbShow(lbState.i + (dx < 0 ? 1 : -1)); }
    });
  }

  /* ------------------------------------------------------------------ header, progress, floating button */
  var header = $('#header'), progressBar = $('.progress span'), fab = $('.fab');
  var themed = [], ticking = false;
  // The top bar keeps one look per page: its colour comes from the section at the very top of the page
  // (worked out when the page opens, not while scrolling), and it never shrinks or changes as you scroll.
  var pageTheme = 'light';
  function collectThemed() {
    themed = $$('main > [data-theme], main > * > [data-theme].section, .footer'); avoidEls = $$('[data-fab-avoid]');
    pageTheme = 'light';
    var probe = header ? header.offsetHeight / 2 : 32;
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect(), top = r.top + (window.scrollY || 0);
      if (top <= probe && top + r.height > probe) pageTheme = themed[i].getAttribute('data-theme') || pageTheme;
    }
  }
  function updateChrome() {
    ticking = false;
    if (header) {
      var theme = root.classList.contains('menu-open') ? 'dark' : pageTheme;
      if (header.getAttribute('data-theme') !== theme) header.setAttribute('data-theme', theme);
    }
    if (fab) checkFab();
  }
  // The WhatsApp button stays put: always shown, except while the menu or bag is open and on checkout
  // (the checkout form has its own WhatsApp option). It does not hide or appear while scrolling.
  var avoidEls = [];
  var FAB_STILL = true;
  function checkFab(vh) {
    if (FAB_STILL) { fab.classList.toggle('is-hidden', layers.length > 0 || mainEl.getAttribute('data-template') === 'checkout'); return; }
    clearTimeout(fabTimer);
    if (layers.length) { fab.classList.add('is-hidden'); return; }
    var now = Date.now();
    if (now - fabLast < 120) { fabTimer = setTimeout(function () { checkFab(window.innerHeight); }, 140); return; }
    fabLast = now;
    {
      var hide = layers.length > 0;
      if (!hide) {
        var fr = fab.getBoundingClientRect();
        var band = fr.top - 16;
        avoidEls.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.height && r.top < vh && r.bottom > band) hide = true;
        });
        // never cover a link, button, field or size table
        if (!hide && doc.elementsFromPoint) {
          var pts = [[fr.left - 4, fr.top + 4], [fr.left - 4, fr.bottom - 4], [fr.left + fr.width / 2, fr.top - 4], [fr.left + fr.width / 2, fr.top + fr.height / 2], [fr.right - 4, fr.bottom - 4]];
          for (var k = 0; k < pts.length && !hide; k++) {
            var stack = doc.elementsFromPoint(pts[k][0], pts[k][1]);
            for (var s = 0; s < stack.length; s++) {
              var el2 = stack[s];
              if (el2 === fab || fab.contains(el2) || el2.closest('.cursor')) continue;
              if (el2.closest('a, button, input, textarea, select, label, [role="tab"], .size-table')) hide = true;
              break;
            }
          }
        }
      }
      fab.classList.toggle('is-hidden', hide);
    }
  }
  var fabLast = 0, fabTimer = null;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(updateChrome); } }
  // nothing on the page reacts to scrolling; only a change of window size rechecks the top bar
  window.addEventListener('resize', function () { collectThemed(); onScroll(); });

  // the WhatsApp icon in the top bar starts a message about the product you are looking at
  function setFabMessage(route) {
    var p = route === 'hoodie' ? pv('hoodie') : route === 't-shirt' ? pv('tshirt') : null;
    var href = waLink(p ? 'Hi +961, I have a question about the ' + p.waName + '.' : 'Hi +961, I have a question.');
    $$('[data-wa-quick]').forEach(function (a) { a.href = href; });
  }

  /* ------------------------------------------------------------------ custom cursor (switched off: the normal mouse pointer is used) */
  var CUSTOM_CURSOR = false;
  var cursor = $('.cursor'), cursorLabel = $('.cursor__label');
  if (CUSTOM_CURSOR && cursor && G && finePointer) {
    root.classList.add('has-cursor');
    var xTo = G.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
    var yTo = G.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
    var cx = 0, cy = 0, cPending = false;
    var checkUnder = function () {
      cPending = false;
      var el = doc.elementFromPoint(cx, cy);
      if (!el) return;
      var t = el.closest('[data-theme]:not(.header):not(.cursor)');
      var hdr = el.closest('.header');
      var theme = hdr ? hdr.getAttribute('data-theme') : (t ? t.getAttribute('data-theme') : 'light');
      if (el.closest('.tile--dark')) theme = 'dark';
      else if (el.closest('.tile--light')) theme = 'light';
      cursor.setAttribute('data-on', theme);
      var text = el.closest('input:not([type="radio"]), textarea');
      cursor.classList.toggle('is-text', !!text);
      cursor.classList.toggle('is-hover', !text && !!el.closest('a, button, label, [role="tab"], .lightbox__stage'));
      var lab = text ? null : el.closest('[data-cursor]');
      var word = lab ? lab.getAttribute('data-cursor') : '';
      if (word && cursorLabel && cursorLabel.textContent !== word) cursorLabel.textContent = word;
      cursor.classList.toggle('has-label', !!word);
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      cx = e.clientX; cy = e.clientY;
      xTo(cx); yTo(cy);
      cursor.classList.add('is-visible');
      if (!cPending) { cPending = true; requestAnimationFrame(checkUnder); }
    }, { passive: true });
    window.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });
    doc.addEventListener('mouseleave', function () { cursor.classList.remove('is-visible'); });
    if (lenis) lenis.on('scroll', function () { if (!cPending) { cPending = true; requestAnimationFrame(checkUnder); } });
  }

  /* ------------------------------------------------------------------ magnetic logo (switched off: nothing follows the mouse) */
  if (false && G && finePointer && !lite) {
    var MAG = '.logo, .footer__logo';  // buttons do not move
    var magEl = null;
    var magnet = function (el) {
      if (!el._mag) {
        var o = { x: 0, y: 0 };
        var apply = function () { el.style.translate = o.x.toFixed(2) + 'px ' + o.y.toFixed(2) + 'px'; };
        el._mag = { x: G.quickTo(o, 'x', { duration: 0.6, ease: 'power3', onUpdate: apply }), y: G.quickTo(o, 'y', { duration: 0.6, ease: 'power3', onUpdate: apply }) };
      }
      return el._mag;
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var el = e.target && e.target.closest ? e.target.closest(MAG) : null;
      if (el && (el.disabled || el.closest('form, .drawer, .modal, .lightbox'))) el = null;
      if (magEl && magEl !== el) { var m0 = magnet(magEl); m0.x(0); m0.y(0); }
      magEl = el;
      if (!el) return;
      var r = el.getBoundingClientRect(), isBtn = el.classList.contains('btn');
      var k = isBtn ? 0.2 : 0.32, max = isBtn ? 8 : 6, m = magnet(el);
      m.x(Math.max(-max, Math.min(max, (e.clientX - r.left - r.width / 2) * k)));
      m.y(Math.max(-max, Math.min(max, (e.clientY - r.top - r.height / 2) * k)));
    }, { passive: true });
    doc.addEventListener('mouseleave', function () { if (magEl) { var m1 = magnet(magEl); m1.x(0); m1.y(0); magEl = null; } });
  }

  /* ------------------------------------------------------------------ text splitting */
  function splitLines(el) {
    if (!el) return [];
    if (el.dataset.splitDone) return $$('.split-line__in', el);
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ').map(function (w) { return '<span class="split-w" style="display:inline-block">' + esc(w) + '</span>'; }).join(' ');
    var lines = [], lastTop = null;
    $$('.split-w', el).forEach(function (s) {
      var t = s.offsetTop;
      if (lastTop === null || Math.abs(t - lastTop) > 4) { lines.push([]); lastTop = t; }
      lines[lines.length - 1].push(s.textContent);
    });
    el.innerHTML = lines.map(function (l) {
      return '<span class="split-line" aria-hidden="true"><span class="split-line__in">' + l.map(esc).join(' ') + '</span></span>';
    }).join('');
    el.dataset.splitDone = '1';
    return $$('.split-line__in', el);
  }
  function splitChars(el) {
    if (!el) return [];
    if (el.dataset.splitDone) return $$('.split-char__in', el);
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = Array.prototype.map.call(text, function (c) {
      return '<span class="split-char" aria-hidden="true"><span class="split-char__in">' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span></span>';
    }).join('');
    el.dataset.splitDone = '1';
    return $$('.split-char__in', el);
  }

  /* ------------------------------------------------------------------ page features */
  var mainEl = $('main');
  var pageAC = null;
  var firstLoad = true;

  function introDelay() { return firstLoad && root.classList.contains('has-intro') ? 1.15 : 0.1; }

  function maskTween(m, opts) {
    var inn = $('.mask__in', m), img = $('.mask__img', m);
    if (!inn || !img) return null;
    var tl = G.timeline(opts || {});
    tl.fromTo(inn, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: EASE_IO }, 0)
      .fromTo(img, { yPercent: -100, scale: 1.15 }, { yPercent: 0, scale: 1, duration: 0.8, ease: EASE_IO }, 0);
    return tl;
  }

  // Moving band of text. It drifts on its own, runs faster while the page scrolls,
  // follows the scroll direction, and stops working while it is off screen.
  function initTicker(track) {
    var set = track.firstElementChild;
    if (!set || !G) return;
    var w = 0, x = 0, dir = 1, speed = 0, lastSY = window.scrollY, visible = true;
    function fill() {
      w = set.offsetWidth;
      if (!w) return;
      var need = Math.ceil((window.innerWidth + w) / w);
      while (track.children.length < need + 1) { var c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); }
    }
    fill();
    var base = Math.max(36, Math.min(80, window.innerWidth * 0.05));
    function tick(time, dt) {
      if (!visible || !w) return;
      var sy = window.scrollY, dy = sy - lastSY; lastSY = sy;
      if (dy > 0.5) dir = 1; else if (dy < -0.5) dir = -1;
      speed += (Math.min(80, Math.abs(dy)) - speed) * 0.12;
      x -= dir * base * (1 + speed * 0.22) * Math.min(dt || 16, 50) / 1000;
      if (x <= -w) x += w; else if (x > 0) x -= w;
      var skew = lite ? 0 : Math.max(-5, Math.min(5, dir * speed * 0.18));
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)' + (Math.abs(skew) > 0.05 ? ' skewX(' + skew.toFixed(2) + 'deg)' : '');
    }
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }) : null;
    if (io) io.observe(track);
    var rt = null;
    function onResize() { clearTimeout(rt); rt = setTimeout(function () { fill(); base = Math.max(36, Math.min(80, window.innerWidth * 0.05)); }, 200); }
    window.addEventListener('resize', onResize);
    G.ticker.add(tick);
    pageCleanups.push(function () { G.ticker.remove(tick); if (io) io.disconnect(); window.removeEventListener('resize', onResize); });
  }

  // The large +961 in the footer rises in once, the first time it comes into view.
  function initFooterMotion() {
    var logo = $('.footer__logo');
    if (!logo || !G || !ST || logo.dataset.splitDone) return;
    logo.innerHTML = Array.prototype.map.call(logo.textContent.trim(), function (c) {
      return '<span class="split-char" aria-hidden="true"><span class="split-char__in">' + esc(c) + '</span></span>';
    }).join('');
    logo.dataset.splitDone = '1';
    var chars = $$('.split-char__in', logo);
    G.set(chars, { yPercent: 110 });
    ST.create({ id: 'keep-footer', trigger: logo, start: 'top 96%', once: true, onEnter: function () {
      G.to(chars, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07 });
    } });
  }

  // Quick, light reveals: below-the-fold content fades up gently as it scrolls into view.
  // Only runs when the heavy motion engine is off, and never when the viewer asks for reduced motion.
  function initLightReveals() {
    if (G || prefersReduce() || !('IntersectionObserver' in window)) return;
    var els = $$('[data-reveal], [data-reveal-item]', mainEl).filter(function (el) {
      return !el.__lr && !el.closest('.hero');
    });
    if (!els.length) return;
    var io = new IntersectionObserver(function (ents) {
      var k = 0;
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        t.style.transitionDelay = Math.min(k++, 4) * 80 + 'ms';   // a row of cards: one after another
        t.classList.add('lr--in'); io.unobserve(t);
        setTimeout(function () { t.style.transitionDelay = ''; }, 1000);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) {
      el.__lr = 1;
      // Anything already on screen shows at once — no fade, no delay to the first view.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;
      el.classList.add('lr');
      io.observe(el);
    });
    pageCleanups.push(function () { io.disconnect(); });
  }

  // Hand-drawn marks below the first screen draw themselves (left to right) when they come into view.
  function initPens() {
    if (!ui || !('IntersectionObserver' in window)) return;
    var pens = $$('.pen', mainEl).filter(function (p) { return !p.__pen && !p.closest('.hero') && p.getBoundingClientRect().top > window.innerHeight * 0.95; });
    if (!pens.length) return;
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('pen-draw'); e.target.classList.remove('pen-wait'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    pens.forEach(function (p) { p.__pen = 1; p.classList.add('pen-wait'); io.observe(p); });
    pageCleanups.push(function () { io.disconnect(); });
  }

  // Buttons: a quick ripple spreads from where the finger or mouse presses.
  if (ui) doc.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    var b = e.target && e.target.closest ? e.target.closest('.btn, .card-btn, .xpay') : null;
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    var r = b.getBoundingClientRect(), d = doc.createElement('span');
    d.className = 'rpl'; d.setAttribute('aria-hidden', 'true');
    d.style.cssText = '--rx:' + (e.clientX - r.left).toFixed(1) + 'px;--ry:' + (e.clientY - r.top).toFixed(1) + 'px;--rs:' + (Math.max(r.width, r.height) * 2.2).toFixed(1) + 'px';
    b.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.remove(); }, 650);
  }, { passive: true });

  function initMotion(sig) {
    $$('[data-ticker]', mainEl).forEach(initTicker);
    if (!G || !ST) return;
    var scope = mainEl;
    var hero = $('.hero', scope);

    // headlines, line by line
    $$('[data-split]', scope).forEach(function (el) {
      if (hero && hero.contains(el)) return;
      var lines = splitLines(el);
      G.from(lines, { yPercent: 105, duration: 0.8, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    // letter by letter
    $$('[data-split-chars]', scope).forEach(function (el) {
      var chars = splitChars(el);
      G.from(chars, { yPercent: 110, duration: 0.8, ease: EASE, stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    // fade up
    $$('[data-reveal]', scope).forEach(function (el) {
      if (hero && hero.contains(el)) return;
      G.from(el, { y: 32, opacity: 0, duration: 0.8, ease: EASE, scrollTrigger: { trigger: el, start: 'top 92%' } });
    });
    // staggered groups
    $$('[data-reveal-group]', scope).forEach(function (g) {
      var items = $$('[data-reveal-item]', g);
      if (!items.length) return;
      G.from(items, { y: 40, opacity: 0, duration: 0.8, ease: EASE, stagger: 0.1, scrollTrigger: { trigger: g, start: 'top 90%' } });
    });
    // image wipes
    $$('[data-mask]', scope).forEach(function (m) {
      if (hero && hero.contains(m)) return;
      maskTween(m, { scrollTrigger: { trigger: m, start: 'top 92%' } });
    });

    // hero: the photo opens with a slow wipe and zoom, the headline rises line by line
    if (hero) {
      var lines = splitLines($('.hero__title', hero));
      var frame = $('[data-hero-media]', hero), heroImg = $('.hero__img', hero);
      var tl = G.timeline({ delay: introDelay() });
      if (frame) {
        tl.fromTo($('.mask__in', frame), { yPercent: 100 }, { yPercent: 0, duration: 1.15, ease: 'power4.inOut' }, 0)
          .fromTo($('.mask__img', frame), { yPercent: -100, scale: 1.3 }, { yPercent: 0, scale: 1, duration: 1.15, ease: 'power4.inOut' }, 0);
      }
      tl.from(lines, { yPercent: 105, duration: 1, ease: 'expo.out', stagger: 0.09 }, 0.2);
      tl.from($$('[data-hero-fade]', hero), { y: 24, opacity: 0, duration: 0.8, ease: EASE, stagger: 0.08 }, 0.45);
      tl.from($$('.hero__foot > *', hero), { opacity: 0, duration: 0.8, ease: EASE, stagger: 0.1 }, 0.8);
      if (heroImg) G.fromTo(heroImg, { yPercent: -3, scale: 1.1 }, { yPercent: 4, scale: 1.14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      // computer: the photo follows the mouse a little, and the text drifts up as you scroll away
      if (heroImg && finePointer && !lite) {
        var hx = G.quickTo(heroImg, 'x', { duration: 1.2, ease: 'power3' }), hy = G.quickTo(heroImg, 'y', { duration: 1.2, ease: 'power3' });
        hero.addEventListener('pointermove', function (e) {
          if (e.pointerType !== 'mouse') return;
          var r = hero.getBoundingClientRect();
          hx(((e.clientX - r.left) / r.width - 0.5) * -18);
          hy(((e.clientY - r.top) / r.height - 0.5) * -8);
        }, sig);
        hero.addEventListener('pointerleave', function () { hx(0); hy(0); }, sig);
      }
      var heroText = $('.hero__text', hero);
      if (heroText && !lite && window.matchMedia('(min-width: 1024px)').matches) {
        G.fromTo(heroText, { yPercent: 0, opacity: 1 }, { yPercent: -10, opacity: 0.3, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      }
    }

    // photos drift slowly inside their frames
    if (!lite) {
      $$('[data-depth]', scope).forEach(function (img) {
        G.fromTo(img, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: img.closest('.media') || img, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }

    // giant +961 statement: the four characters start apart and line up as the section reaches the middle of the screen
    $$('[data-statement]', scope).forEach(function (el) {
      var sec = el.closest('section');
      G.fromTo(el, { xPercent: -14, scale: 0.86 }, { xPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
      if (lite) return;
      if (!el.dataset.chars) {
        el.innerHTML = Array.prototype.map.call(el.textContent.trim(), function (c) { return '<span class="st-ch">' + esc(c) + '</span>'; }).join('');
        el.dataset.chars = '1';
      }
      var offs = [-30, 22, -14, 28];
      $$('.st-ch', el).forEach(function (c, n) {
        var o = offs[n % offs.length];
        G.fromTo(c, { yPercent: o }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'center center', scrub: 0.8 } });
      });
    });
    // parallax helpers
    $$('[data-parallax]', scope).forEach(function (el) {
      var amt = parseFloat(el.getAttribute('data-parallax')) || 10;
      G.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // horizontal drift (about page cities)
    $$('[data-drift]', scope).forEach(function (el) {
      G.fromTo(el, { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // about hero type
    $$('[data-rise]', scope).forEach(function (el) {
      G.fromTo(el, { yPercent: 0 }, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: true } });
    });
  }

  function initAccordions(sig) {
    var t = null;
    $$('.acc__btn', mainEl).forEach(function (b) {
      b.addEventListener('click', function () {
        var acc = b.closest('.acc');
        var open = !acc.classList.contains('is-open');
        acc.classList.toggle('is-open', open);
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        clearTimeout(t);
        t = setTimeout(function () { if (ST) ST.refresh(); if (lenis) lenis.resize(); }, 560);
      }, sig);
    });
  }

  // tabs inside a page (the size chart on the home page)
  function initTabs(sig) {
    $$('[data-tabs]', mainEl).forEach(function (box) {
      var tabs = $$('[role="tab"]', box), t0 = 0;
      function select(t, focus) {
        tabs.forEach(function (x) {
          var on = x === t, panel = document.getElementById(x.getAttribute('aria-controls'));
          x.setAttribute('aria-selected', on ? 'true' : 'false');
          x.tabIndex = on ? 0 : -1;
          if (panel) panel.hidden = !on;
        });
        if (focus) t.focus();
        clearTimeout(t0);
        t0 = setTimeout(function () { if (ST) ST.refresh(); if (lenis) lenis.resize(); }, 60);
      }
      tabs.forEach(function (t, n) {
        t.addEventListener('click', function () { select(t); }, sig);
        t.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          select(tabs[(n + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
        }, sig);
      });
    });
  }

  function initSizeGuideLinks(sig) {
    $$('[data-open-size]', mainEl).forEach(function (b) {
      b.addEventListener('click', function () { openSizeGuide(b.getAttribute('data-open-size')); }, sig);
    });
  }

  function morph(btn) {
    btn.classList.add('is-done');
    setTimeout(function () { btn.classList.remove('is-done'); }, 1800);
  }

  function initProduct(sig) {
    var box = $('[data-product]', mainEl);
    if (!box) return;
    var id = box.getAttribute('data-product');
    var asked = null;
    try { asked = new URLSearchParams(location.search).get('colour'); } catch (e) { asked = null; }
    var colourRadios = $$('input[name="colour"]', box);
    var colour = validColour(id, asked || (colourRadios.filter(function (r) { return r.checked; })[0] || {}).value);
    var p = pv(id, colour);
    var opts = $('.sizes__opts', box), err = $('.sizes__error', box);
    var radios = $$('input[name="size"]', box);
    var buy = $('[data-buy-now]', box), wa = $('[data-wa-product]', box), add = $('[data-add]', box);
    var size = null;
    radios.forEach(function (r) { if (r.checked) size = r.value; });
    function sync() { wa.href = waLink("Hi +961, I'd like to order the " + p.waName + (size ? ', size ' + size : '') + ' (' + money(p.price) + ').'); }

    // switching colour swaps the photos, the text and what goes in the bag
    function showColour(key, animate) {
      colour = validColour(id, key);
      p = pv(id, colour);
      colourRadios.forEach(function (r) { r.checked = r.value === colour; });
      $$('[data-colour-name]', box).forEach(function (el) { el.textContent = p.colour; });
      $$('[data-stock-colour]', box).forEach(function (el) { el.hidden = el.getAttribute('data-stock-colour') !== colour; });
      var desc = $('[data-desc]', box); if (desc) desc.textContent = p.desc;
      var print = $('[data-print]', box); if (print) print.textContent = p.print;
      $$('.pdp__slide', box).forEach(function (slide, n) {
        var img = $('img', slide), v = p.views[n];
        slide.classList.remove('tile--light', 'tile--dark');
        slide.classList.add('tile--' + p.tile);
        var swap = function () {
          img.src = v.src;
          img.srcset = v.set;
          img.alt = v.alt;
          img.style.opacity = '';
        };
        if (animate && ui) { img.style.opacity = '0'; setTimeout(swap, 180); } else swap();
      });
      sync();
    }
    colourRadios.forEach(function (r) {
      r.addEventListener('change', function () {
        showColour(r.value, true);
        try { history.replaceState(history.state, '', location.pathname + (colour === colourKeys(id)[0] ? '' : '?colour=' + colour)); } catch (e) { /* ignore */ }
      }, sig);
    });
    if (colourRadios.length) showColour(colour, false);

    function hideErr() { err.classList.remove('is-visible'); setTimeout(function () { if (!err.classList.contains('is-visible')) err.hidden = true; }, 300); }
    radios.forEach(function (r) { r.addEventListener('change', function () { size = r.value; hideErr(); sync(); }, sig); });
    function need() {
      if (size) return true;
      err.hidden = false;
      requestAnimationFrame(function () { err.classList.add('is-visible'); });
      opts.classList.remove('is-shaking'); void opts.offsetWidth; opts.classList.add('is-shaking');
      var r = opts.getBoundingClientRect();
      if (r.top < headerOffset() + 16 || r.bottom > window.innerHeight - 120) scrollToEl(opts, false, 96);
      setTimeout(function () { if (radios[0]) radios[0].focus({ preventScroll: true }); }, 10);
      return false;
    }
    opts.addEventListener('animationend', function () { opts.classList.remove('is-shaking'); }, sig);
    wa.addEventListener('click', function (e) { if (!need()) e.preventDefault(); }, sig);
    buy.addEventListener('click', function () {
      if (!need()) return;
      Cart.ensure(id, colour, size);
      go(parseHref('checkout.html'));
    }, sig);
    // Credit card under Buy now: the same as Buy now, with Credit card already chosen at the checkout
    var payCard = $('[data-buy-card]', box);
    if (payCard) payCard.hidden = !CONFIG.cardPayments || !CONFIG.cardBox;
    if (payCard) payCard.addEventListener('click', function () {
      if (!need()) return;
      Cart.ensure(id, colour, size);
      store.set('961-pay', 'card', true);
      go(parseHref('checkout.html'));
    }, sig);
    // OMT Pay under Buy now: the same as Buy now, then the OMT Pay page at the checkout (as from Express checkout)
    var payOmt = $('[data-buy-omt]', box);
    if (payOmt) payOmt.addEventListener('click', function () {
      if (!need()) return;
      Cart.ensure(id, colour, size);
      store.set('961-pay', 'omt', true);
      go(parseHref('checkout.html'));
    }, sig);
    // Whish Money under Buy now: the same as Buy now, with Whish Money already chosen at the checkout
    var payWhish = $('[data-buy-whish]', box);
    if (payWhish) payWhish.addEventListener('click', function () {
      if (!need()) return;
      Cart.ensure(id, colour, size);
      store.set('961-pay', 'whish', true);
      go(parseHref('checkout.html'));
    }, sig);
    add.addEventListener('click', function () {
      if (!need()) return;
      Cart.add(id, colour, size, 1);
      if (reduce) bounceCart(); else flyToBag(add);
      var label = $('.buy__add-label', add), ico = $('.buy__add-icon', add);
      add.classList.remove('is-added'); void add.offsetWidth; add.classList.add('is-added');
      ico.innerHTML = ICON.check;
      label.textContent = 'Added to bag: ' + p.colour.toLowerCase() + ', size ' + size;
      clearTimeout(add._t);
      add._t = setTimeout(function () { label.textContent = 'Add to bag and keep shopping'; ico.innerHTML = ICON.plus; add.classList.remove('is-added'); }, 2200);
    }, sig);
    sync();

    // mobile gallery position
    var slides = $('.pdp__slides', box), dots = $$('.pdp__dots span', box), count = $('[data-slide-count]', box);
    if (slides) {
      slides.addEventListener('scroll', function () {
        var i = Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth));
        dots.forEach(function (d, j) { d.classList.toggle('is-active', i === j); });
        if (count) count.textContent = (i + 1) + ' / ' + p.views.length;
      }, { passive: true, signal: sig.signal });
    }
    $$('[data-zoom]', box).forEach(function (b) {
      b.addEventListener('click', function () { openLightbox(p, parseInt(b.getAttribute('data-zoom'), 10) || 0); }, sig);
    });
  }

  /* checkout */
  /* ------------------------------------------------------------------ star rating after an order */
  // The thank-you screen shows first. A moment later the stars show.
  // Whatever the customer does, the callback runs exactly once: { stars: 1-5 } after Submit,
  // { stars: 0 } after Not now or Escape, { stars: 0, left: true } if they leave the page first.
  // The order email waits for that answer, so each order sends ONE email with the stars as its last line.
  var RATE_DELAY = typeof window.__961RateDelay === 'number' ? window.__961RateDelay : 2000;   // the number is only set by the site's own checks
  var rateEl = $('#rate'), rateCb = null, rateValue = 0, rateWait = null;
  var RATE_WORDS = ['', 'not good', 'could be better', 'okay', 'good', 'great'];
  function ratePaint(n) { $$('.rate__star', rateEl).forEach(function (s, k) { s.classList.toggle('is-on', k < n); }); }
  function rateSet(n) {
    rateValue = n;
    ratePaint(n);
    $('[data-rate-word]', rateEl).textContent = n ? n + (n > 1 ? ' stars, ' : ' star, ') + RATE_WORDS[n] : '';
    $('[data-rate-submit]', rateEl).disabled = !n;
  }
  function rateFinish(res) { var cb = rateCb; rateCb = null; if (cb) cb(res); }
  function askRating(cb) {
    if (!rateEl) { cb({ stars: 0 }); return; }
    rateCb = cb;
    $$('[data-rate-input]', rateEl).forEach(function (r) { r.checked = false; });
    [['[data-rate-skip]', 'Not now'], ['[data-rate-submit]', 'Submit']].forEach(function (b) {
      var btn = $(b[0], rateEl); btn.disabled = false; btn.classList.remove('is-loading'); $('.btn__label', btn).textContent = b[1];
    });
    rateSet(0);
    rateEl._onClose = function (why) { rateFinish({ stars: 0, left: why === 'all' }); };
    openLayer(rateEl, { focus: $('#rate-title', rateEl) });
  }
  // the rating is on its way: lock both buttons and show which one was pressed
  function rateBusy(which) {
    if (!rateEl) return;
    var s = $('[data-rate-submit]', rateEl), k = $('[data-rate-skip]', rateEl), b = which === 'submit' ? s : k;
    s.disabled = true; k.disabled = true;
    b.classList.add('is-loading'); $('.btn__label', b).textContent = 'Sending';
  }
  function rateClose() { if (!rateEl) return; rateEl._onClose = null; closeLayer(rateEl); }
  // wait a moment on the thank-you screen before the stars show; onLeave runs if they leave before that
  function rateSoon(start, onLeave) {
    rateLeft(true);
    rateWait = { onLeave: onLeave, timer: setTimeout(function () { rateWait = null; start(); }, RATE_DELAY) };
  }
  function rateLeft(quiet) {
    var w = rateWait; rateWait = null;
    if (!w) return;
    clearTimeout(w.timer);
    if (!quiet) w.onLeave();
  }
  if (rateEl) {
    rateEl.addEventListener('change', function (e) { var r = e.target.closest('[data-rate-input]'); if (r && rateCb) rateSet(+r.value); });
    // with a mouse, the stars fill up to the one under the pointer
    rateEl.addEventListener('mouseover', function (e) {
      var s = e.target.closest('.rate__star');
      if (s && rateCb && window.matchMedia && matchMedia('(hover: hover)').matches) ratePaint(+$('input', s).value);
    });
    $('.rate__stars', rateEl).addEventListener('mouseleave', function () { ratePaint(rateValue); });
    $('[data-rate-skip]', rateEl).addEventListener('click', function () { rateFinish({ stars: 0 }); });
    $('[data-rate-submit]', rateEl).addEventListener('click', function () { if (rateValue) rateFinish({ stars: rateValue }); });
  }
  // closing the tab or switching apps before answering: tell the shop the rating was skipped
  function rateLeaving() {
    if (rateCb) rateFinish({ stars: 0, left: true });
    else rateLeft();
  }
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') rateLeaving(); });
  window.addEventListener('pagehide', rateLeaving);
  function ratingText(r) {
    if (r.stars) return r.stars + ' out of 5 stars ' + '\u2605\u2605\u2605\u2605\u2605'.slice(0, r.stars) + '\u2606\u2606\u2606\u2606\u2606'.slice(0, 5 - r.stars);
    if (r.timeout) return 'Skipped (no answer within 3 minutes)';
    return r.left ? 'Skipped (left the page before rating)' : 'Skipped';
  }

  var ORDER_ENDPOINT = 'https://api.web3forms.com/submit';
  var stripeLoad = null;
  // Stripe's own script, for its secure card fields (pk is the public "publishable" key)
  function loadStripe(pk) {
    if (stripeLoad) return stripeLoad;
    stripeLoad = new Promise(function (res, rej) {
      var make = function () { try { res(window.Stripe(pk, { developerTools: { assistant: { enabled: false } } })); } catch (e) { stripeLoad = null; rej(e); } };
      if (window.Stripe) { make(); return; }
      var s = doc.createElement('script');
      s.src = 'https://js.stripe.com/endive/stripe.js';
      s.async = true;
      s.onload = function () { if (window.Stripe) make(); else { stripeLoad = null; rej(new Error('Stripe unavailable')); } };
      s.onerror = function () { stripeLoad = null; rej(new Error('Stripe failed to load')); };
      doc.head.appendChild(s);
    });
    return stripeLoad;
  }

  // the Netlify payment functions (CONFIG.stripeApi)
  function stripeApi(path) { return CONFIG.stripeApi.replace(/\/+$/, '') + path; }
  function fetchJson(url, opts, ms) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, ms || 15000);
    opts = opts || {};
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        clearTimeout(timer);
        if (!r.ok) { var e = new Error(j.error || 'HTTP ' + r.status); e.status = r.status; throw e; }
        return j;
      });
    }, function (err) { clearTimeout(timer); throw err; });
  }
  // asks Netlify once per visit whether card payments are ready; null = not ready (use the payment links)
  var stripeCfgLoad = null;
  function stripeConfig() {
    if (!CONFIG.stripeApi || EMBEDDED || !window.fetch) return Promise.resolve(null);
    if (stripeCfgLoad) return stripeCfgLoad;
    stripeCfgLoad = fetchJson(stripeApi('/api/stripe-config'), { headers: { Accept: 'application/json' }, cache: 'no-store' }, 8000)
      .then(function (j) { return j && j.ready && /^pk_(test|live)_[A-Za-z0-9]+$/.test(j.publishableKey || '') ? j : null; }, function () { return null; })
      .then(function (j) { if (!j) stripeCfgLoad = null; return j; });   // ask again next time
    return stripeCfgLoad;
  }


  function initCheckout(sig) {
    var co = $('[data-checkout]', mainEl);
    if (!co) return;
    var form = $('#checkout-form', co), empty = $('[data-co-empty]', co), layout = $('[data-co-layout]', co);
    var linesEl = $('[data-summary-lines]', co);
    var submitBtn = $('[data-place-order]', co), note = $('[data-submit-note]', co);
    var cardForm = $('[data-card-form]', co), cardRedirect = $('[data-card-redirect]', co), cardErr = $('[data-card-error]', co);
    var notice = $('[data-send-notice]', co), waAlt = $('[data-wa-order]', co);
    var dest = 'lebanon', sending = false, lastOrder = null, whishExpress = false;
    // the free-delivery discount code the customer applied (kept for this visit, in this tab)
    function codeKey(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40); }
    var appliedCode = (function () { try { var c = sessionStorage.getItem('961-code'); return CONFIG.freeDeliveryCodes.indexOf(c) > -1 ? c : ''; } catch (e) { return ''; } })();
    var cardInput = $('#pay-card', co), quoteInput = $('#pay-quote', co), appleInput = $('#pay-apple', co), whishInput = $('#pay-whish', co), omtInput = $('#pay-omt', co);
    // Whish Money and OMT Pay work the same way: the customer places the order, we send our number for that app to
    // their phone, and they send the money themselves. Nothing is taken automatically. Both use the same page.
    var WALLETS = {
      whish: { name: 'Whish Money', short: 'Whish', app: 'Whish app', account: 'Whish account', number: 'Whish number', logo: 'assets/img/whish-icon.png' },
      omt: { name: 'OMT Pay', short: 'OMT Pay', app: 'OMT Pay app', account: 'OMT Pay account', number: 'OMT Pay number', logo: 'assets/img/omt-icon.png' }
    };
    function isWallet(v) { return v === 'whish' || v === 'omt'; }
    var walletName = 'whish';                     // the app the wallet page is showing
    function W(v) { return WALLETS[v] || WALLETS[walletName]; }
    function walletPageOpen() { return layout.classList.contains('co--whish'); }
    // Apple Pay works on this device: Safari on a Mac that can pay with Apple Pay
    var applePay = (function () { try { return !!(window.ApplePaySession && window.ApplePaySession.canMakePayments()); } catch (e) { return false; } })();
    // an iPhone or iPad (any browser there can use Apple Pay)
    var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    // Apple Pay right on this device (Face ID or Touch ID): an iPhone, an iPad, or Safari on a Mac with Apple Pay
    var appleHere = applePay || iOS;
    // the Apple Pay choice shows on iPhones, iPads and computers (Chrome, Edge and Firefox there show Apple's own
    // code to scan with an iPhone); not on Android and other phones, and not in Safari on a Mac that can't use Apple Pay
    var otherMobile = !iOS && /Android|Mobi|Tablet|Silk|Kindle/i.test(navigator.userAgent);
    var safariNoPay = !iOS && !!window.ApplePaySession && !applePay;
    // the rounded box around each set of choices: mark its first and last visible row
    function boxEdges() {
      $$('.choices', co).forEach(function (g) {
        var rows = $$('.choice', g), shown = rows.filter(function (c) { return !c.hidden; });
        rows.forEach(function (c) { c.classList.remove('is-first', 'is-last'); });
        if (shown.length) { shown[0].classList.add('is-first'); shown[shown.length - 1].classList.add('is-last'); }
      });
    }
    // How the Credit card choice works:
    //   'inline': the card form inside the Credit card row (Stripe's secure fields; needs CONFIG.stripeApi)
    //   'link':   the customer pays on a Stripe payment link (test mode), then comes back here
    //   'off':    no card payments
    // Apple Pay (an iPhone, iPad or Safari on a Mac): once Netlify answers, Pay now opens the shop's own Apple Pay
    // page for this exact bag. Without Netlify: the payment links.
    var linksOn = (CARD_TEST || CONFIG.stripeTestLinksPublic) && !EMBEDDED && !!CONFIG.stripeTestLinks;
    // Cards / Apple Pay show for all customers only when cardPayments is on. With ?cardtest they also appear
    // as a PRIVATE PREVIEW (Stripe test mode, no real money) so the owner can try Apple Pay on their own phone
    // without exposing a non-charging button to real customers.
    var cardsOn = CONFIG.cardPayments || CARD_TEST;
    var cardMode = !cardsOn ? 'off' : CONFIG.stripeApi && !EMBEDDED ? 'inline' : linksOn ? 'link' : 'off';   // 'inline' until Netlify says otherwise
    var stripeCfg = null, liveKey = false, appleExpressOk = false;
    function appleSession() { return cardMode === 'inline' && !!stripeCfg; }
    function showPaymentChoices() {
      var abroad = dest !== 'lebanon';
      $('#pay-cod', co).closest('.choice').hidden = abroad;
      var noLink = linksOn && Cart.count() > 0 && !cardLinkFor(Cart.items);
      // Credit card on Stripe's own secure fields (every card brand Stripe takes for this account).
      if (cardInput) cardInput.closest('.choice').hidden = !CONFIG.cardBox || abroad || cardMode === 'off' || (cardMode === 'link' && noLink);
      // OMT Pay: a box of its own in Lebanon (and in Express checkout everywhere)
      if (omtInput) omtInput.closest('.choice').hidden = abroad || !CONFIG.walletPayments;
      // Apple Pay: the Express checkout button at the top and a box here. Both show once Netlify is ready, on devices
      // that can use Apple Pay (iPhone, iPad, Safari on a Mac with Apple Pay, and computers, where Apple shows a code to
      // scan with an iPhone; not Android). Shown to customers at the owner's request (27 Dec 2026) while Stripe is still
      // in TEST mode: a test-mode Apple Pay payment takes no money, the thank-you screen says so, and the order email is
      // marked "Stripe TEST". Live keys make it real.
      appleExpressOk = appleSession() && !otherMobile && !safariNoPay;
      if (appleInput) appleInput.closest('.choice').hidden = abroad || !appleExpressOk;
      // Whish Money is in Express checkout only (its box never shows; it is chosen while the Whish page is open)
      if (whishInput) whishInput.closest('.choice').hidden = true;
      cardForm.hidden = cardMode !== 'inline';
      cardRedirect.hidden = cardMode === 'inline';
      var unavail = $('[data-card-unavail]', co);
      if (unavail) {
        unavail.hidden = !CONFIG.cardBox || abroad || !(cardMode === 'link' && noLink);
        unavail.textContent = 'Card payment isn’t' + ' available for this exact bag yet. Please choose cash on delivery, or order on WhatsApp.';
      }
      quoteInput.closest('.choice').hidden = !abroad;
      var current = form.querySelector('input[name="payment"]:checked');
      // Whish Money and OMT Pay are offered in Lebanon and abroad on their own page, so they stay chosen while it is open
      if (!current || (current.closest('.choice').hidden && !(isWallet(current.value) && walletPageOpen()))) (abroad ? quoteInput : $('#pay-cod', co)).checked = true;
      // the payment boxes sit side by side: up to three in a row (four make two rows of two)
      var tiles = $('[data-pay-choices]', co), shownTiles = $$('.choice', tiles).filter(function (c) { return !c.hidden; }).length;
      tiles.style.setProperty('--tiles', shownTiles === 4 ? 2 : Math.max(1, Math.min(3, shownTiles)));
      boxEdges();
      showExpress();
    }

    // which shipping method is picked (Lebanon only); 'standard' by default
    var shipBlock = $('[data-ship]', co);
    function shipMethod() { var r = $('input[name="shipping"]:checked', co); return r ? r.value : 'standard'; }
    function standardFee() { return deliveryFee(Cart.subtotal()); }   // $4, or Free over the threshold
    // the delivery fee before any code, and the fee the customer pays (free with a free-delivery code)
    function feeBeforeCode() {
      if (dest !== 'lebanon') return null;
      return shipMethod() === 'express' ? CONFIG.deliveryExpress : standardFee();
    }
    function fee() {
      if (dest !== 'lebanon') return null;
      if (appliedCode) return 0;
      return shipMethod() === 'express' ? CONFIG.deliveryExpress : standardFee();
    }
    function render() {
      if (!doc.contains(layout)) return;
      var n = Cart.count();
      empty.hidden = n > 0; layout.hidden = n === 0;
      if (!n) return;
      linesEl.innerHTML = Cart.items.map(function (i) {
        var p = pv(i.id, i.colour);
        // like the example the owner sent (28 Dec 2026): picture with the quantity on a badge, the name, "size / colour", the price
        return '<li class="sline"><div class="sline__media"><img src="' + p.thumb + '" alt="' + esc(p.name) + ' in ' + p.colour.toLowerCase() + '" width="600" height="750" loading="lazy" decoding="async"><span class="sline__qty"><span class="sr-only">Quantity </span>' + i.qty + '</span></div>' +
          '<p class="sline__name">' + esc(p.name) + '</p><p class="sline__price">' + cents(p.price * i.qty) + '</p>' +
          '<p class="sline__meta">' + i.size + ' / ' + p.colour + '</p></li>';
      }).join('');
      var f = fee();
      $('[data-co-subtotal]', co).textContent = cents(Cart.subtotal());
      var delEl = $('[data-co-delivery]', co), was = feeBeforeCode(), saved = appliedCode && was ? was : 0;
      delEl.textContent = f === null ? 'Quoted after you order' : f === 0 ? 'Free' : cents(f);
      if (saved) { var s = doc.createElement('s'); s.className = 'stot__was'; s.textContent = cents(was); delEl.insertBefore(s, delEl.firstChild); }
      delEl.classList.toggle('is-muted', f === null);
      // the applied code, and what it saves
      var tags = $('[data-disc-tags]', co), savings = $('[data-co-savings]', co);
      if (tags) {
        tags.hidden = !appliedCode;
        tags.innerHTML = appliedCode ? '<span class="disc__tag"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8.6 1.5h5.1c.45 0 .8.35.8.8v5.1c0 .21-.08.42-.23.57l-6.4 6.4a.8.8 0 0 1-1.13 0L1.63 9.26a.8.8 0 0 1 0-1.13l6.4-6.4c.15-.15.36-.23.57-.23z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="11.2" cy="4.8" r="1.1" fill="currentColor"/></svg>' +
          '<span class="disc__tag-code">' + esc(appliedCode) + '</span><button class="disc__tag-x" type="button" aria-label="Remove discount code ' + esc(appliedCode) + '" data-disc-remove><svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></span>' +
          (f === null ? '<span class="disc__tag-note">Free delivery with this code is for Lebanon only.</span>' : '') : '';
      }
      if (savings) { savings.hidden = !saved; $('[data-co-savings-amt]', savings).textContent = cents(saved); }
      // the (?) next to Shipping: the delivery prices and when it arrives
      var tip = $('[data-ship-tip]', co);
      if (tip) tip.textContent = f === null
        ? 'Outside Lebanon, we confirm the shipping cost with you before you pay.'
        : appliedCode ? 'Your code ' + appliedCode + ' gives you free delivery, standard or express. Estimated delivery: ' + deliveryWindow() + '.'
        : 'Delivery in Lebanon and Syria is ' + money(CONFIG.deliveryLebanon) + ' (express ' + money(CONFIG.deliveryExpress) + '), and standard delivery is free on orders over ' + money(CONFIG.freeDeliveryOver) + '. ' + freeDeliveryLine(Cart.subtotal()) + ' Estimated delivery: ' + deliveryWindow() + '.';
      var freeTag = $('[data-co-free-tag]', co);
      if (freeTag) freeTag.hidden = f === null;  // free delivery is for Lebanon only
      var freeNote = $('[data-co-free-note]', co);
      if (freeNote) { freeNote.hidden = f !== CONFIG.deliveryLebanon; freeNote.textContent = freeDeliveryLine(Cart.subtotal()); }
      $('[data-co-total]', co).textContent = cents(Cart.subtotal() + (f || 0));
      $('[data-co-total-note]', co).hidden = f !== null;
      var eta = $('[data-co-eta]', co);
      if (eta) { eta.hidden = f === null; eta.textContent = 'Estimated delivery: ' + deliveryWindow() + '.'; }
      // the two shipping cards: standard shows $4 (or Free over the threshold), express shows the flat fee
      var stdP = $('[data-ship-std-price]', co), expP = $('[data-ship-exp-price]', co);
      if (stdP) stdP.textContent = appliedCode ? 'Free' : feeText(standardFee());
      if (expP) expP.textContent = appliedCode ? 'Free' : money(CONFIG.deliveryExpress);
      var stdD = $('[data-ship-std-dates]', co), expD = $('[data-ship-exp-dates]', co);
      if (stdD) stdD.textContent = standardWindow();
      if (expD) expD.textContent = expressWindow();
      syncWhish();
      $$('[data-co-count]', co).forEach(function (el) { el.textContent = n + (n === 1 ? ' item' : ' items'); });
    }
    render();
    // Discount code box, like the example the owner sent (28 Dec 2026). The codes in CONFIG.freeDeliveryCodes give
    // free delivery in Lebanon; anything else gets "Enter a valid discount code". The card and Apple Pay amount is
    // worked out on Netlify from the same list, so a code is always added in both places.
    var discIn = $('[data-disc-input]', co), discBtn = $('[data-disc-apply]', co), discMsg = $('[data-disc-msg]', co), discField = $('[data-disc-field]', co);
    if (discIn && discBtn) {
      var discReset = function () { discMsg.hidden = true; discMsg.textContent = ''; discField.classList.remove('is-error'); discIn.removeAttribute('aria-invalid'); };
      var codeChanged = function () { render(); showPaymentChoices(); updateSubmit(); };
      var discApply = function () {
        if (!discIn.value.trim()) return;
        var k = codeKey(discIn.value);
        if (CONFIG.freeDeliveryCodes.indexOf(k) < 0) {
          discMsg.textContent = 'Enter a valid discount code'; discMsg.hidden = false;
          discField.classList.add('is-error'); discIn.setAttribute('aria-invalid', 'true');
          return;
        }
        appliedCode = k;
        try { sessionStorage.setItem('961-code', k); } catch (e) {}
        discIn.value = ''; discBtn.disabled = true; discReset();
        codeChanged();
      };
      co.addEventListener('click', function (e) {
        if (!e.target.closest('[data-disc-remove]')) return;
        appliedCode = '';
        try { sessionStorage.removeItem('961-code'); } catch (e2) {}
        codeChanged();
        discIn.focus();
      }, sig);
      discIn.addEventListener('input', function () { discBtn.disabled = !discIn.value.trim(); discReset(); }, sig);
      discIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); discApply(); } }, sig);
      discBtn.addEventListener('click', discApply, sig);
    }
    var shipHelp = $('[data-ship-help]', co), shipTip = $('[data-ship-tip]', co);
    if (shipHelp && shipTip) {
      var tipShow = function (on) { shipTip.hidden = !on; shipHelp.setAttribute('aria-expanded', on ? 'true' : 'false'); };
      shipHelp.addEventListener('click', function (e) { e.stopPropagation(); tipShow(shipTip.hidden); }, sig);
      doc.addEventListener('click', function (e) { if (!shipTip.hidden && !shipTip.contains(e.target)) tipShow(false); }, sig);
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !shipTip.hidden) { tipShow(false); shipHelp.focus(); } }, sig);
    }
    doc.addEventListener('961:cart', function () {
      render();
      if (Cart.count()) { showPaymentChoices(); updateSubmit(); }
    }, sig);

    function field(name) { return form.elements[name]; }
    function payment() { var r = form.querySelector('input[name="payment"]:checked'); return r ? r.value : null; }
    function payLabel() { var r = form.querySelector('input[name="payment"]:checked'); return r ? r.getAttribute('data-label') : ''; }
    function paysByCard() { return (payment() === 'card' || payment() === 'applepay') && dest === 'lebanon'; }
    function viaApple(o) { return o.payment === 'applepay'; }
    function inlineCard() { return cardMode === 'inline' && payment() === 'card' && dest === 'lebanon'; }

    // the button and the line under it follow the payment method (the chosen row already explains the rest)
    // Apple Pay with Netlify ready: Pay now opens the Apple Pay page
    function appleChosen() { return cardMode === 'inline' && payment() === 'applepay' && dest === 'lebanon'; }
    function submitLabel() { return inlineCard() || appleChosen() ? 'Pay now' : paysByCard() ? 'Continue to payment' : isWallet(payment()) && !walletPageOpen() ? 'Continue to ' + W(payment()).name : 'Place order'; }
    function updateSubmit() {
      if (!sending) $('.btn__label', submitBtn).textContent = submitLabel();
      note.textContent = isWallet(payment()) ? 'Nothing is taken from your ' + W(payment()).account + ' now. You send the money yourself after you order.' : dest !== 'lebanon' ? '' : inlineCard() || appleChosen() ? 'Your order is confirmed as soon as the payment goes through.' : payment() === 'cod' ? 'We call you to arrange delivery.' : '';
      notice.hidden = true;
      cardError('');
      if (inlineCard()) mountCard();
    }

    // destination
    // the Country/Region list: Lebanon and Syria, treated exactly the same (any other country would be quoted)
    var countrySel = field('country');
    showPaymentChoices();
    function onCountry() {
      var next = CONFIG.deliveryCountries.indexOf(countrySel.value) > -1 ? 'lebanon' : 'international';   // 'lebanon': delivered by us, cash on delivery
      if (next === dest) { syncWhish(); return; }
      dest = next;
      if (shipBlock) shipBlock.hidden = dest !== 'lebanon';   // the shipping method is for Lebanon; abroad is quoted
      showPaymentChoices();
      render();
      updateSubmit();
    }
    countrySel.addEventListener('change', onCountry, sig);
    if (countrySel.value !== 'Lebanon') countrySel.value = 'Lebanon';   // every visit starts on Lebanon
    if (shipBlock) shipBlock.hidden = dest !== 'lebanon';
    $$('input[name="shipping"]', co).forEach(function (r) {
      r.addEventListener('change', function () { render(); updateSubmit(); }, sig);
    });
    // "Use shipping address as billing address": untick it to type a different billing address
    var billingFields = $('[data-billing-fields]', co), billSame = $('#bill-same', co);
    billSame.addEventListener('change', function () {
      billingFields.hidden = billSame.checked;
      ['billCountry', 'billAddress', 'billCity'].forEach(function (n) { setCfieldError(n, ''); });
      if (!billingFields.hidden) setTimeout(function () { field('billAddress').focus({ preventScroll: true }); }, 50);
      if (ST) ST.refresh();
    }, sig);
    $$('input[name="payment"]', co).forEach(function (r) {
      r.addEventListener('change', function () {
        $('[data-pay-error]', co).hidden = true;
        updateSubmit();
      }, sig);
    });

    // validation
    function setInvalid(input, bad) {
      var f = input.closest('.field'), cf = input.closest('.cfield');
      if (f) f.classList.toggle('is-invalid', bad);
      if (cf) {
        cf.classList.toggle('is-invalid', bad);
        var em = $('[data-cfield-err]', cf);
        if (em) em.textContent = bad ? (em.getAttribute('data-msg') || '') : '';
      }
      input.setAttribute('aria-invalid', bad ? 'true' : 'false');
    }
    // whatsapp: true when the order goes by WhatsApp instead (no card details needed then)
    function detailChecks() {
      var checks = [
        ['email', function (v) { return !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }],
        ['firstName', function (v) { return v.trim().length >= 1; }],
        ['lastName', function (v) { return v.trim().length >= 1; }],
        ['address', function (v) { return v.trim().length >= 3; }],
        ['city', function (v) { return v.trim().length >= 2; }],
        ['phone', function (v) { return v.replace(/\D/g, '').length >= 7; }]
      ];
      if (dest !== 'lebanon') checks.push(['country', function (v) { return v.trim().length >= 2; }]);
      if (isWallet(payment()) && !whishExpress) {   // express skips the Whish / OMT Pay account fields
        checks.push(['whishName', function (v) { return v.trim().length >= 2; }]);
        checks.push(['whishPhone', function (v) { return v.replace(/\D/g, '').length >= 7; }]);
      }
      return checks;
    }
    function validate(whatsapp) {
      var bad = [];
      detailChecks().forEach(function (c) {
        var el = field(c[0]); var ok = c[1](el.value);
        setInvalid(el, !ok); if (!ok) bad.push(el);
      });
      var pay = form.querySelector('input[name="payment"]:checked');
      $('[data-pay-error]', co).hidden = !!pay;
      if (!pay) bad.push($('input[name="payment"]:not(:disabled)', co));
      if (!whatsapp && inlineCard()) bad = bad.concat(validateCard());
      return bad;
    }
    function check(whatsapp) {
      var bad = validate(whatsapp);
      if (!bad.length) return true;
      var first = bad[0];
      scrollToEl(first.closest('.field') || first.closest('.cfield') || first.closest('fieldset') || first, false, 48);
      setTimeout(function () {
        var t = first.getAttribute('data-cfield');
        if (t && cardEls && cardEls[t]) cardEls[t].focus();      // one of Stripe's card fields
        else first.focus({ preventScroll: true });
      }, reduce ? 0 : 500);
      return false;
    }
    ['firstName', 'lastName', 'phone', 'email', 'city', 'address', 'whishName', 'whishPhone'].forEach(function (n) {
      var el = field(n);
      if (el) el.addEventListener('input', function () { var w = el.closest('.field') || el.closest('.cfield'); if (w && w.classList.contains('is-invalid')) validate(); }, sig);
    });
    // the (?) next to Email and Phone
    $$('[data-field-help]', co).forEach(function (b) {
      var tip = doc.getElementById(b.getAttribute('aria-controls'));
      if (tip) b.addEventListener('click', function () { tip.hidden = !tip.hidden; b.setAttribute('aria-expanded', tip.hidden ? 'false' : 'true'); }, sig);
    });
    // the name and address as one line each, the way the order email and WhatsApp message show them
    function fullName() { return (field('firstName').value.trim() + ' ' + field('lastName').value.trim()).trim(); }
    function fullAddress() {
      return [field('address').value, field('address2').value].map(function (v) { return v.trim().replace(/\s*\n\s*/g, ', '); }).filter(Boolean).join(', ');
    }
    // Whish Money: the name and number start as the customer's own details until they type different ones
    ['whishName', 'whishPhone'].forEach(function (n) {
      var el = field(n);
      if (el) el.addEventListener('input', function () { el.setAttribute('data-typed', ''); }, sig);
    });
    form.addEventListener('input', syncWhish, sig);
    syncWhish();
    function syncWhish() {
      var wn = field('whishName'), wp = field('whishPhone'), panel = $('[data-whish-panel]', co);
      if (!wn || !wp || !panel) return;
      if (!wn.hasAttribute('data-typed')) wn.value = fullName();
      if (!wp.hasAttribute('data-typed')) wp.value = field('phone').value.trim();
      var abroad = dest !== 'lebanon', f = fee();
      $('[data-whish-country]', panel).textContent = abroad ? (field('country').value.trim() || 'Add the country above') : (field('country').value.trim() || 'Lebanon');
      var addr = [fullAddress(), field('city').value.trim(), field('postcode').value.trim()].filter(Boolean).join(', ');
      $('[data-whish-address]', panel).textContent = addr || 'Add your address above';
      $('[data-whish-items]', panel).textContent = Cart.items.map(function (i) {
        var p = pv(i.id, i.colour);
        return i.qty + ' \u00d7 ' + p.name + ', ' + p.colour + ', size ' + i.size;
      }).join('; ');
      $('[data-whish-total]', panel).textContent = abroad ? money(Cart.subtotal()) + ' + shipping' : money(Cart.subtotal() + (f || 0));
      $('[data-whish-step2]', panel).textContent = abroad ? 'We send you the shipping cost and our ' + W().number + '.' : 'We send our ' + W().number + ' to your phone.';
    }
    // progress bar at the top: Bag (done), Details, Delivery, Payment. A step is done once its details are filled in.

    /* ---------------- the card form inside the Credit card row ----------------
       Card number, expiry and security code are Stripe's own secure fields (each one a small
       Stripe frame), so the card details go straight from the customer to Stripe: this website
       never sees them. Name on card and the billing address are ordinary text boxes. */
    var CARD_FIELDS = ['cardNumber', 'cardExpiry', 'cardCvc'];
    var CARD_EMPTY = { cardNumber: 'Enter a card number', cardExpiry: 'Enter a valid expiration date', cardCvc: 'Enter the CVV or security code on your card' };
    var cardEls = null, cardMounting = null, stripeObj = null, cardReady = false;
    var cardState = {};
    CARD_FIELDS.forEach(function (t) { cardState[t] = { empty: true, complete: false, error: null }; });
    function cfield(t) { return $('[data-cfield="' + t + '"]', co); }
    function setCfieldError(t, msg) {
      var w = cfield(t);
      if (!w) return;
      w.classList.toggle('is-invalid', !!msg);
      var e = $('[data-cfield-err]', w);
      if (e) e.textContent = msg || '';
      var input = $('input', w);
      if (input && input.classList.contains('cfield__input')) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function cardError(msg) { cardErr.textContent = msg || ''; cardErr.hidden = !msg; }
    // the words inside each box: the long ones if they fit, shorter ones on narrow phones
    function cardWords(t) {
      var opts = { cardNumber: ['Card number'], cardExpiry: ['Expiration date (MM / YY)', 'Expiry date (MM / YY)', 'MM / YY'], cardCvc: ['Security code', 'CVC'] }[t];
      var el = $('[data-card-el="' + t + '"]', co), room = el ? el.clientWidth : 0;
      if (!room) return opts[0];
      var ctx = null;
      try { ctx = doc.createElement('canvas').getContext('2d'); ctx.font = '400 16px Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif'; } catch (e) { ctx = null; }
      for (var k = 0; k < opts.length; k++) if (!ctx || ctx.measureText(opts[k]).width <= room - 2) return opts[k];
      return opts[opts.length - 1];
    }
    function mountCard() {
      if (cardMode !== 'inline' || !stripeCfg) return null;
      if (cardMounting) return cardMounting;
      cardMounting = loadStripe(stripeCfg.publishableKey).then(function (stripe) {
        stripeObj = stripe;
        var font = new URL('assets/fonts/inter-latin-400-normal.woff2', location.href).href;
        var elements = stripe.elements({ fonts: [{ family: 'Inter', src: 'url(' + font + ')', weight: '400', style: 'normal' }], locale: 'en' });
        var style = {
          base: { color: '#F5F1E9', fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif', fontSize: '16px', fontWeight: '400', lineHeight: '20px', '::placeholder': { color: '#8F8983' } },
          invalid: { color: '#FF5C5C' }
        };
        cardEls = {};
        var waiting = CARD_FIELDS.length;
        return new Promise(function (done, fail) {
          var timer = setTimeout(function () { fail(new Error('Stripe fields did not load')); }, 20000);
          // the card being typed: Stripe says its brand from the first digits; only that logo shows (Visa, Mastercard,
          // Amex and "+4" while the box is empty or the brand is not known yet)
          var brandBox = $('[data-card-brands]', co), brandSay = $('[data-card-brand-say]', co), lastBrand = null;
          var BRAND_NAMES = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', discover: 'Discover', jcb: 'JCB', unionpay: 'UnionPay', diners: 'Diners Club' };
          var showCardBrand = function (brand) {
            var known = BRAND_NAMES[brand] ? brand : '';
            if (!brandBox || known === lastBrand) return;
            lastBrand = known;
            $$('[data-brand]', brandBox).forEach(function (logo) {
              var b = logo.getAttribute('data-brand');
              logo.classList.toggle('is-off', known ? b !== known : (b !== 'visa' && b !== 'mastercard' && b !== 'amex'));
            });
            var moreBox = $('[data-brand-more]', brandBox);
            if (moreBox) { moreBox.hidden = !!known; $('button', moreBox).setAttribute('aria-expanded', 'false'); }
            brandBox.classList.toggle('is-detected', !!known);
            cfield('cardNumber').classList.toggle('has-brand', !!known);
            if (brandSay) brandSay.textContent = known ? BRAND_NAMES[known] + ' card' : '';
          };
          CARD_FIELDS.forEach(function (t) {
            var words = cardWords(t), box = $('[data-card-el="' + t + '"]', co), w = cfield(t);
            box.setAttribute('data-ph', words);
            $('.cfield__label', w).textContent = words;
            var opts = { style: style, placeholder: words };
            if (t === 'cardNumber') { opts.showIcon = false; opts.disableLink = true; }
            var el = elements.create(t, opts);
            el.on('change', function (e) {
              cardState[t] = { empty: !!e.empty, complete: !!e.complete, error: e.error || null };
              if (t === 'cardNumber') showCardBrand(e.empty ? '' : e.brand);
              w.classList.toggle('has-value', !e.empty);
              // Stripe says what is wrong (for example on leaving a half-typed number); typing clears it
              if (e.error) setCfieldError(t, e.error.message);
              else if (w.classList.contains('is-invalid')) setCfieldError(t, '');
              cardError('');
            });
            el.on('focus', function () { w.classList.add('is-focus'); });
            el.on('blur', function () { w.classList.remove('is-focus'); });
            el.on('ready', function () { if (--waiting === 0) { clearTimeout(timer); cardReady = true; done(); } });
            el.on('loaderror', function () { clearTimeout(timer); fail(new Error('Stripe field failed to load')); });
            el.mount(box);
            cardEls[t] = el;
            // a tap anywhere in the box (outside Stripe's frame) puts the cursor in the field
            $('.cfield__box', w).addEventListener('click', function (ev) { if (!ev.target.closest('button')) el.focus(); }, sig);
          });
        });
      }).catch(function () {
        // Stripe's fields could not load (no internet, or blocked): use the payment links if there are any
        cardMounting = null;
        if (cardEls) { CARD_FIELDS.forEach(function (t) { try { cardEls[t].destroy(); } catch (e) { /* gone */ } }); }
        cardEls = null; cardReady = false;
        if (!doc.contains(form)) return;
        cardMode = linksOn ? 'link' : 'off';
        showPaymentChoices(); updateSubmit();
        if (cardMode === 'off') { var u = $('[data-card-unavail]', co); u.textContent = 'The card form could not load. Check your internet and reload the page, or choose cash on delivery.'; u.hidden = false; }
      });
      return cardMounting;
    }
    function lockCard(on) {
      if (!cardEls) return;
      CARD_FIELDS.forEach(function (t) { try { cardEls[t].update({ disabled: on }); } catch (e) { /* ignore */ } });
    }
    function validateCard() {
      var bad = [];
      if (!cardReady) {
        cardError('The card form is still loading. Try again in a moment.');
        bad.push(cfield('cardNumber'));
        return bad;
      }
      CARD_FIELDS.forEach(function (t) {
        var st = cardState[t];
        var msg = st.error ? st.error.message : st.empty ? CARD_EMPTY[t] : !st.complete ? CARD_EMPTY[t] : '';
        setCfieldError(t, msg);
        if (msg) bad.push(cfield(t));
      });
      var nm = field('cardName');
      var nameOk = nm.value.trim().length >= 2;
      setCfieldError('cardName', nameOk ? '' : 'Enter your name exactly as it’s written on your card');
      if (!nameOk) bad.push(nm);
      if (!billSame.checked) {
        [['billCountry', 'Enter a country'], ['billAddress', 'Enter an address'], ['billCity', 'Enter a city']].forEach(function (c) {
          var el = field(c[0]), ok = el.value.trim().length >= 2;
          setCfieldError(c[0], ok ? '' : c[1]);
          if (!ok) bad.push(el);
        });
      }
      return bad;
    }
    // Name on card and the billing boxes: the clear (x) button, and errors that go away once fixed
    var cardName = field('cardName'), clearBtn = $('[data-clear]', co), nameTyped = false;
    function syncClear() { clearBtn.hidden = !cardName.value; }
    cardName.addEventListener('input', function () {
      nameTyped = true; syncClear();
      if (cfield('cardName').classList.contains('is-invalid') && cardName.value.trim().length >= 2) setCfieldError('cardName', '');
    }, sig);
    clearBtn.addEventListener('click', function () { cardName.value = ''; nameTyped = true; syncClear(); cardName.focus(); }, sig);
    // the name on the card starts as the customer's full name, until they type their own
    ['firstName', 'lastName'].forEach(function (n) {
      field(n).addEventListener('input', function () { if (!nameTyped) { cardName.value = fullName(); syncClear(); } }, sig);
    });
    ['billCountry', 'billAddress', 'billCity'].forEach(function (n) {
      field(n).addEventListener('input', function () { if (field(n).value.trim().length >= 2) setCfieldError(n, ''); }, sig);
    });
    // the (?) next to Security code
    var cvcHelp = $('[data-cvc-help]', co), cvcTip = $('[data-cvc-tip]', co);
    cvcHelp.addEventListener('click', function () {
      cvcTip.hidden = !cvcTip.hidden;
      cvcHelp.setAttribute('aria-expanded', cvcTip.hidden ? 'false' : 'true');
    }, sig);

    // the order
    function orderRef() { return '961-' + Date.now().toString(36).slice(-5).toUpperCase(); }
    var checkoutRef = orderRef();
    // only the card form asks for a billing address
    function billingText() {
      if (!inlineCard() || billSame.checked) return 'Same as shipping address';
      var parts = ['billAddress', 'billCity', 'billCountry'].map(function (n) { return field(n).value.trim().replace(/\s*\n\s*/g, ', '); }).filter(Boolean);
      return parts.length ? parts.join(', ') : 'Different address (not filled in)';
    }
    function collect() {
      var f = fee();
      return {
        ref: checkoutRef,
        name: fullName(),
        phone: field('phone').value.trim(),
        email: field('email').value.trim(),
        news: field('news').checked,
        intl: dest !== 'lebanon',
        dest: field('country').value.trim() || 'Lebanon',
        city: field('city').value.trim(),
        postcode: field('postcode').value.trim(),
        address: fullAddress(),
        notes: '',
        billing: billingText(),
        payment: payment(), payLabel: payLabel(),
        whishName: isWallet(payment()) ? field('whishName').value.trim() : '',
        whishPhone: isWallet(payment()) ? field('whishPhone').value.trim() : '',
        placed: placedAt(),
        ship: dest === 'lebanon' ? shipMethod() : '',
        shipLabel: dest === 'lebanon' ? (shipMethod() === 'express' ? 'Express' : 'Standard') : '',
        items: Cart.items.map(function (i) { return { id: i.id, colour: i.colour, size: i.size, qty: i.qty }; }),
        code: appliedCode,
        subtotal: Cart.subtotal(), fee: f, total: Cart.subtotal() + (f || 0)
      };
    }
    // e.g. "23 Dec 2026, 14:05 (Beirut time)"
    function placedAt() {
      var d = new Date();
      try { return d.toLocaleString('en-GB', { timeZone: 'Asia/Beirut', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) + ' (Beirut time)'; } catch (e) { return d.toString(); }
    }
    function itemLines(o) {
      return o.items.map(function (i) { var p = pv(i.id, i.colour); return p.waName + ', size ' + i.size + ', quantity ' + i.qty + ': ' + money(p.price * i.qty); });
    }
    function totalText(o) { return money(o.total) + (o.fee === null ? ' + shipping' : ''); }
    function waMessage(o) {
      var out = [
        "Hi +961, I'd like to place an order.", '',
        'Order: ' + o.ref,
        itemLines(o).map(function (l) { return '- ' + l; }).join('\n'),
        'Subtotal: ' + money(o.subtotal),
        'Delivery: ' + (o.fee === null ? 'to be confirmed' : (o.shipLabel ? o.shipLabel + ' ' : '') + feeText(o.fee) + (o.code && o.fee === 0 ? ' (code ' + o.code + ')' : '')),
        'Total: ' + totalText(o), '',
        'Name: ' + o.name,
        'Phone: ' + o.phone,
        'Delivering to: ' + o.dest,
        (o.intl ? 'City: ' : 'City / area: ') + o.city + (o.postcode ? ', postcode ' + o.postcode : ''),
        'Address: ' + o.address,
        'Payment: ' + o.payLabel
      ];
      if (isWallet(o.payment)) out.push(W(o.payment).short + ' number: ' + o.whishPhone + (o.whishName ? ' (' + o.whishName + ')' : ''));
      if (o.email) out.push('Email: ' + o.email);
      if (o.notes) out.push('Notes: ' + o.notes);
      if (o.billing && o.billing !== 'Same as shipping address') out.push('Billing address: ' + o.billing);
      return out.join('\n');
    }
    function statusFor(o) {
      if (isWallet(o.payment)) return W(o.payment).name;             // the status line says Pending verification
      if (o.intl) return 'Nothing charged yet. Send the shipping quote and how to pay';
      // Google Pay express checkout (the button above the form)
      if (o.express) return 'Google Pay express checkout (Stripe' + (testPay(o) ? ' TEST' : '') + '), ' + (o.cardPaid ? 'PAID ' + money(o.total) + ' on Stripe' : 'check this payment in your Stripe dashboard before you ship') + '. Find it in Stripe' + (testPay(o) ? ' (sandbox)' : '') + ' under order ' + o.ref + (o.paymentId ? ', payment ' + o.paymentId : '');
      if (o.payment === 'cod') return 'Cash on delivery, collect ' + money(o.total);
      // paid in the card form inside the checkout
      if (o.payment === 'card' && o.inline) return 'Card (Stripe' + (testPay(o) ? ' TEST' : '') + '), ' + (o.cardPaid ? 'PAID ' + money(o.total) + ' on Stripe' : 'check this payment in your Stripe dashboard before you ship') + '. Find it in Stripe' + (testPay(o) ? ' (sandbox)' : '') + ' under order ' + o.ref + (o.paymentId ? ', payment ' + o.paymentId : '');
      // Apple Pay on Stripe's page for this bag (on this device, or on the iPhone that scanned the code)
      if (viaApple(o) && o.applePage) return (o.paidWith === 'card' ? 'Card' : o.expressApple ? 'Apple Pay express checkout' : 'Apple Pay') + ' (Stripe' + (testPay(o) ? ' TEST' : '') + '), ' + (o.cardPaid ? 'PAID ' + money(o.total) + ' on Stripe' : 'check this payment in your Stripe dashboard before you ship') + (o.tab ? ', paid on the +961 Apple Pay page' + (o.paidWith === 'card' ? ' (by card, no Apple Pay in that browser)' : '') : o.onPhone ? ', paid on their ' + (o.paidWith === 'card' ? 'phone (by card, no Apple Pay there)' : 'iPhone') + ' after scanning the code' : '') + '. Find it in Stripe' + (testPay(o) ? ' (sandbox)' : '') + ' under order ' + o.ref + (o.sessionId ? ', session ' + o.sessionId : '');
      if ((o.payment === 'card' || viaApple(o)) && o.cardLink) return (viaApple(o) ? 'Apple Pay' : 'Card') + ' (Stripe' + (testPay(o) ? ' TEST' : '') + '), PAID ' + money(o.total) + ' on Stripe. Find it in Stripe' + (testPay(o) ? ' (sandbox)' : '') + ' under order ' + o.ref + (o.sessionId ? ', session ' + o.sessionId : '');
      if (o.payment === 'card' || viaApple(o)) return (viaApple(o) ? 'Apple Pay' : 'Card') + (o.cardPaid ? ' (Stripe), PAID ' + money(o.total) : ' (Stripe), check this payment in your Stripe dashboard before you ship') + (o.sessionId ? '. Stripe session ' + o.sessionId : '');
      return o.payLabel;
    }
    // rating: the text for the last line ("Star rating")
    function orderData(o, status, subject, rating) {
      var bot = form.elements.botcheck;
      if (bot && bot.checked) return null;                        // spam bots tick the hidden box
      // The email lists the order in the same order as the checkout form, with the star rating last
      var body = {
        access_key: CONFIG.web3formsKey,
        subject: subject || 'New +961 order ' + o.ref + ': ' + totalText(o) + ', ' + o.payLabel,
        from_name: '+961 Website',
        botcheck: false,
        'Order number': o.ref,
        'Order summary': o.items.map(function (i) {
          var p = pv(i.id, i.colour);
          return i.qty + ' x ' + p.name + ' (' + p.colour + ', size ' + i.size + '): ' + money(p.price * i.qty);
        }).join(' | '),
        'Subtotal': money(o.subtotal),
        'Shipping method': o.shipLabel ? o.shipLabel + ' (arrives ' + deliveryWindow() + ')' : 'To be arranged (outside Lebanon)',
        'Delivery fee': o.fee === null ? 'To be quoted (outside Lebanon)' : o.fee === 0 ? (o.code ? 'Free (discount code ' + o.code + ')' : 'Free (order over ' + money(CONFIG.freeDeliveryOver) + ')') : money(o.fee),
        'Discount code': o.code ? o.code + (o.intl ? ' (free delivery is for Lebanon and Syria only, so it does not apply here)' : ' (free delivery)') : 'None',
        'Total': totalText(o),
        'Full name': o.name,
        'Phone number': o.phone,
        'Email': o.email || 'Not given',
        'Email me with news and offers': o.news ? 'Yes' : 'No',
        'Delivery': o.intl ? 'Outside Lebanon: ' + o.dest : o.dest || 'Lebanon',
        'City / area': o.city,
        'Postcode': o.postcode || 'Not given',
        'Full address': o.address,
        'Order notes': o.notes || 'None',
        'Payment': status
      };
      if (isWallet(o.payment)) {
        body['Payment status'] = 'Pending verification';
        body[W(o.payment).name + ' phone number'] = o.whishPhone;
        body['Name on ' + W(o.payment).account] = o.whishName;
        body['Country'] = o.dest;
        body['Order date and time'] = o.placed;
      }
      body['Billing address'] = o.billing;
      if (o.email) body.replyto = o.email;                       // press Reply to answer the customer
      body['Home headline'] = headlineSeen();
      body['Star rating'] = rating || 'Skipped';                  // always the last line
      // Sent as a plain form, so browsers send it straight away without an extra check
      var data = new FormData();
      Object.keys(body).forEach(function (k) { data.append(k, body[k] === false ? '' : String(body[k])); });
      return data;
    }
    function postForm(data) {
      if (!data) return Promise.resolve();
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      return fetch(ORDER_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        keepalive: true,                                          // closing the page right after does not stop it
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !(j.success === true || j.success === 'true')) {
            throw new Error(j.message || 'HTTP ' + r.status);
          }
        });
      }).then(function () { clearTimeout(timer); }, function (err) { clearTimeout(timer); throw err; });
    }
    // the page is closing: hand the email to the browser, which finishes sending it after the page is gone
    function beaconForm(data) {
      var ok = false;
      if (!data) return;
      try { ok = !!(navigator.sendBeacon && navigator.sendBeacon(ORDER_ENDPOINT, data)); } catch (e) { ok = false; }
      if (!ok) { try { fetch(ORDER_ENDPOINT, { method: 'POST', body: data, keepalive: true, mode: 'no-cors' }); } catch (e) { /* nothing more to try */ } }
    }
    // ONE email per order. The thank-you screen shows first, the stars a moment later, and the order
    // email goes out once the customer presses Submit or Not now, with the stars as its last line.
    // Leaving the page (or no answer for 3 minutes) sends it straight away, marked Skipped.
    var RATE_GIVEUP = 180000;
    function mailAfterRating(o, kind, mail) {
      var base = mail.subject || 'New +961 order ' + o.ref + ': ' + totalText(o) + ', ' + o.payLabel;
      var sent = false, giveUp = null;
      var dataFor = function (r) {
        return orderData(o, mail.status, base + (r.stars ? ', rated ' + r.stars + ' out of 5 stars' : ', rating skipped'), ratingText(r));
      };
      // runs once per order, however the customer finishes; resolves true once the email is on its way
      var deliver = function (r, leaving) {
        if (sent) return Promise.resolve(true);
        sent = true;
        clearTimeout(giveUp);
        if (EMBEDDED) return Promise.resolve(true);               // preview: nothing is sent
        var data = dataFor(r);
        if (leaving) { beaconForm(data); return Promise.resolve(true); }
        return postForm(data).then(function () { return true; }, function (err) {
          if (window.console) console.warn('Order email failed:', err && err.message);
          sendProblem(o, kind, data);
          return false;
        });
      };
      var answer = function (r) {
        if (r.left) { deliver(r, true); rateClose(); return; }
        rateBusy(r.stars ? 'submit' : 'skip');
        deliver(r).then(function (ok) {
          rateClose();
          if (!doc.contains(co)) return;
          if (!ok) { var h = $('[data-confirm-title]', co); if (h) h.focus({ preventScroll: true }); return; }
          var note = $('[data-confirm-rated]', co);
          if (note && r.stars) { note.textContent = 'thank you for the ' + r.stars + (r.stars > 1 ? ' stars' : ' star'); note.hidden = false; }
        });
      };
      // already on another page (they moved on while the payment was being checked): send it now
      if (!doc.contains(co)) { deliver({ stars: 0, left: true }); return; }
      rateSoon(function () {
        if (!doc.contains(co)) { deliver({ stars: 0, left: true }, true); return; }
        askRating(answer);
      }, function () { deliver({ stars: 0, left: true }, true); });
      giveUp = setTimeout(function () {
        if (sent) return;
        if (rateCb === answer) rateFinish({ stars: 0, timeout: true });
        else { rateLeft(true); deliver({ stars: 0, timeout: true }); }
      }, RATE_GIVEUP);
      // leaving this page (Continue shopping, the menu, Back) before answering counts as skipped
      pageCleanups.push(function () {
        if (rateCb === answer) rateFinish({ stars: 0, left: true });
        else if (!sent) { rateLeft(true); deliver({ stars: 0, left: true }, true); }
      });
    }
    // the order email did not go through: say so on the thank-you screen, with Try again and WhatsApp
    function sendProblem(o, kind, data) {
      if (!doc.contains(co)) { beaconForm(data); return; }        // already on another page: one last try
      var c = $('.confirm', co);
      if (!c) return;
      var card = kind === 'card' || kind === 'cardlink';
      var title = $('[data-confirm-title]', c), text = $('[data-confirm-text]', c);
      var was = [title.textContent, text.textContent];
      var wb = $('[data-confirm-wa]', c), retry = $('[data-confirm-retry]', c), shop = $('[data-confirm-shop]', c), txn = $('[data-confirm-txn]', c);
      var mark = $('.confirm__mark', c);
      if (!card && mark) mark.style.display = 'none';            // no tick while the order has not arrived
      title.textContent = card ? 'Your payment went through.' : 'Your order has not reached us yet.';
      text.textContent = card
        ? 'But your order details did not reach us. Check your internet, then tap Try again, or send your order on WhatsApp.'
        : 'Check your internet, then tap Try again, or send your order on WhatsApp instead.';
      txn.hidden = true;
      wb.href = waLink(waMessage(o) + (card ? '\nPaid by ' + (o.express ? 'Google Pay' : viaApple(o) ? 'Apple Pay' : 'card') + ' on Stripe' + (o.sessionId || o.paymentId ? ' (' + (o.sessionId || o.paymentId) + ')' : '') + '.' : ''));
      $('.btn__label', wb).lastChild.textContent = 'Send my order on WhatsApp';
      wb.hidden = false;
      shop.classList.add('btn--outline');
      retry.hidden = false;
      var label = $('.btn__label', retry);
      retry.onclick = function () {
        if (retry.disabled) return;
        retry.disabled = true; retry.classList.add('is-loading'); label.textContent = 'Sending';
        postForm(data).then(function () {
          title.textContent = was[0]; text.textContent = was[1];
          if (mark) mark.style.display = '';
          retry.hidden = true; wb.hidden = true; shop.classList.remove('btn--outline');
          txn.hidden = true;
          title.focus({ preventScroll: true });
        }, function () {
          retry.disabled = false; retry.classList.remove('is-loading'); label.textContent = 'Try again';
          txn.textContent = 'Still not sent. Check your internet and try again, or send your order on WhatsApp.';
          txn.hidden = false;
        });
      };
    }

    function setSending(on, label) {
      sending = on;
      submitBtn.disabled = on;
      submitBtn.classList.toggle('is-loading', on);
      $('.btn__label', submitBtn).textContent = on ? (label || 'Placing order') : submitLabel();
    }
    function showNotice(text, o) {
      lastOrder = o;
      notice.innerHTML = '<p>' + esc(text) + '</p><a class="btn btn--wa btn--sm" href="' + esc(waLink(waMessage(o))) + '" target="_blank" rel="noopener" data-notice-wa><span class="btn__label">' + ICON.wa + 'Send on WhatsApp</span></a>';
      notice.hidden = false;
      scrollToEl(notice, false, 96);
    }
    notice.addEventListener('click', function (e) {
      if (e.target.closest('[data-notice-wa]') && lastOrder) { var o = lastOrder; setTimeout(function () { showConfirmation(o, 'whatsapp'); }, 60); }
    }, sig);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      // Whish Money always goes through its own page: if it is chosen but that page is not open yet, open it instead of submitting here.
      if (isWallet(payment()) && !walletPageOpen()) { goWallet(payment(), false); return; }
      notice.hidden = true;
      cardError('');
      if (!check()) return;
      var o = collect();
      if (paysByCard()) { if (o.payment === 'applepay' && cardMode === 'inline') payAppleWhenReady(o); else if (inlineCard()) payInline(o); else startCardLink(o); return; }
      var kind = isWallet(o.payment) ? 'whish' : o.intl ? 'intl' : o.payment;   // 'whish': Whish Money or OMT Pay
      clearPending();
      if (!EMBEDDED && !CONFIG.web3formsKey) { showNotice('Online orders are not switched on yet. Send this order on WhatsApp and we will confirm it there.', o); return; }
      showConfirmation(o, kind, { preview: EMBEDDED, mail: { status: statusFor(o), subject: kind === 'whish' ? 'New +961 order ' + o.ref + ': ' + totalText(o) + ', ' + W(o.payment).name + ' (pending verification)' : '' } });
    }, sig);

    // WhatsApp stays available as a second option
    waAlt.addEventListener('click', function (e) {
      if (sending || !check(true)) { e.preventDefault(); return; }
      var o = collect();
      waAlt.href = waLink(waMessage(o));
      setTimeout(function () { showConfirmation(o, 'whatsapp'); }, 60);
    }, sig);

    function lockForm(on) {
      $$('fieldset', form).forEach(function (f) { f.disabled = on; });
      form.classList.toggle('is-locked', on);
      if (expressApple) expressApple.disabled = on;
      if (expressWhish) expressWhish.disabled = on;
      if (expressOmt) expressOmt.disabled = on;
      lockCard(on);
    }

    // card payment on a Stripe payment link: the order email goes first (marked NOT PAID YET),
    // then the customer pays on Stripe, which sends them back here to finish
    // a Stripe test payment has a session number starting cs_test_; without one, go by the saved order or this visit
    function testPay(o) { return o.inline ? !!o.test : o.sessionId ? /^cs_test_/.test(o.sessionId) : !!(o.test || CARD_TEST); }
    function cardCounts(items) {
      var h = 0, t = 0;
      items.forEach(function (i) { if (i.id === 'hoodie') h += i.qty; else if (i.id === 'tshirt') t += i.qty; });
      return h + ',' + t;
    }
    function cardLinkFor(items) {
      var sub = 0;
      items.forEach(function (i) { sub += pv(i.id, i.colour).price * i.qty; });
      var links = freeDelivery(sub) || appliedCode ? CONFIG.stripeTestLinksFreeDelivery : CONFIG.stripeTestLinks;
      return (links && links[cardCounts(items)]) || '';
    }
    function startCardLink(o) {
      var link = cardLinkFor(o.items);
      if (!link) { showNotice('Card payment is not available for this order. Choose cash on delivery, or send this order on WhatsApp.', o); return; }
      o.cardLink = true;
      o.test = CARD_TEST;
      o.savedAt = Date.now();
      var url = link + '?client_reference_id=' + encodeURIComponent(o.ref) + (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email) ? '&prefilled_email=' + encodeURIComponent(o.email) : '');
      // the order waits in this browser; the email goes out only after Stripe sends the customer back paid
      var saved = JSON.stringify(o);
      try { sessionStorage.setItem(PENDING, saved); } catch (e) { /* ignore */ }
      try { localStorage.setItem(PENDING, saved); } catch (e) { /* ignore */ }
      setSending(true, 'Opening checkout');
      location.href = url;
    }

    var PENDING = '961-card-pending';
    function clearPending() {
      try { sessionStorage.removeItem(PENDING); } catch (e) { /* ignore */ }
      try { localStorage.removeItem(PENDING); } catch (e) { /* ignore */ }
    }
    // pressing Back on the Stripe page can bring this page back exactly as it was: unlock the button
    window.addEventListener('pageshow', function (e) { if (e.persisted && sending) { setSending(false); lockForm(false); } }, sig);

    function readPending() {
      var read = function (name) { try { return JSON.parse(window[name].getItem(PENDING) || 'null'); } catch (e) { return null; } };
      return read('sessionStorage') || read('localStorage');
    }
    // back from Stripe's page without paying: put back the details the customer typed
    function refill(o) {
      var nm = (o.name || '').trim().split(/\s+/), first = nm.shift() || '';
      [['firstName', first], ['lastName', nm.join(' ')], ['phone', o.phone], ['email', o.email], ['city', o.city], ['postcode', o.postcode], ['address', o.address]].forEach(function (f) {
        var el = field(f[0]);
        if (el && !el.value && f[1]) el.value = f[1];
      });
    }
    function savePending(o) {
      var saved = JSON.stringify(o);
      try { sessionStorage.setItem(PENDING, saved); } catch (e) { /* ignore */ }
      try { localStorage.setItem(PENDING, saved); } catch (e) { /* ignore */ }
    }

    // Pay now with the card form: the server works out the price and opens a payment with Stripe,
    // then Stripe takes the card (and shows the bank's check, like a code by text, if the bank asks for one).
    // The order email goes out only after Stripe says the money arrived.
    var intent = null;   // the open Stripe payment for this bag, reused if the customer tries again
    function bagKey(o) { return o.ref + '|' + o.total + '|' + (o.ship || '') + '|' + (o.code || '') + '|' + JSON.stringify(o.items); }
    function billingDetails(o) {
      var d = { name: field('cardName').value.trim() || o.name, phone: o.phone || undefined, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email) ? o.email : undefined };
      if (billSame.checked) { d.address = { line1: o.address.slice(0, 200), city: o.city.slice(0, 200), country: 'LB' }; if (o.postcode) d.address.postal_code = o.postcode.slice(0, 20); }
      else {
        var country = field('billCountry').value.trim();
        d.address = { line1: field('billAddress').value.trim().slice(0, 200), city: field('billCity').value.trim().slice(0, 200) };
        if (/leban|^lb$|لبنان/i.test(country)) d.address.country = 'LB';
        else if (country) d.address.line2 = country.slice(0, 200);
      }
      return d;
    }
    function payInline(o) {
      if (!stripeObj || !cardReady) { cardError('The card form is still loading. Try again in a moment.'); return; }
      o.inline = true;
      o.test = !!(stripeCfg && stripeCfg.test);
      setSending(true, 'Processing');
      lockForm(true);
      var key = bagKey(o);
      var open = intent && intent.key === key ? Promise.resolve(intent) : fetchJson(stripeApi('/api/create-payment'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: o.items, ship: o.ship, code: o.code || '', order: { ref: o.ref, name: o.name, phone: o.phone, email: o.email, city: o.city, address: o.address, notes: o.notes } })
      }, 20000).then(function (j) {
        if (!j.clientSecret || !/^pi_/.test(j.id || '')) throw new Error('No payment');
        // the server's price must match the bag on screen
        if (j.amount !== Math.round(o.total * 100)) { var err = new Error('price'); err.price = true; throw err; }
        intent = { key: key, id: j.id, secret: j.clientSecret };
        return intent;
      });
      open.then(function (pi) {
        o.paymentId = pi.id;
        o.savedAt = Date.now();
        savePending(o);   // if the page closes during the bank's check, the order is not lost
        return stripeObj.confirmCardPayment(pi.secret, { payment_method: { card: cardEls.cardNumber, billing_details: billingDetails(o) } }).then(function (res) {
          if (res.error) {
            var pis = res.error.payment_intent && res.error.payment_intent.status;
            if (pis === 'succeeded') return paidInline(o);
            if (pis && pis !== 'requires_payment_method') intent = null;   // start a fresh payment next time
            clearPending();
            // Stripe's own message about test mode ("Your request was in test mode, but used a non test card...") is
            // never shown to customers (the owner asked, 28 Dec 2026): a plain message takes its place.
            var testCard = res.error.decline_code === 'test_mode_live_card' || /test mode|stripe\.com\/docs\/testing/i.test(res.error.message || '');
            failInline(testCard
              ? 'This card can\u2019t be used right now. Your card was not charged. Please choose cash on delivery, or pay with OMT Pay or Whish Money.'
              : res.error.type === 'card_error' || res.error.type === 'validation_error'
              ? (res.error.message || 'Your card was declined.') + ' Your card was not charged.'
              : 'The payment did not go through and your card was not charged. Try again, or choose another payment method.', res.error);
            return;
          }
          var st = res.paymentIntent && res.paymentIntent.status;
          if (st === 'succeeded' || st === 'processing') return paidInline(o);
          intent = null;
          clearPending();
          failInline('The payment did not go through and your card was not charged. Try again, or choose another payment method.');
        });
      }, function (err) {
        failInline(err && err.price
          ? 'The prices on this page are out of date. Reload the page, then try again. Your card was not charged.'
          : 'The card payment could not start. Check your internet and try again, or choose another payment method. Your card was not charged.');
      }).catch(function () {
        failInline('Something went wrong. Your card was not charged. Try again, or choose another payment method.');
      });
    }
    function failInline(msg, err) {
      setSending(false);
      lockForm(false);
      var t = err && err.type === 'validation_error' && { incomplete_number: 'cardNumber', invalid_number: 'cardNumber', incomplete_expiry: 'cardExpiry', invalid_expiry_year_past: 'cardExpiry', invalid_expiry_month_past: 'cardExpiry', incomplete_cvc: 'cardCvc', invalid_cvc: 'cardCvc' }[err.code];
      if (t) { setCfieldError(t, err.message); cardEls[t].focus(); return; }
      if (err && err.type === 'card_error' && /cvc/i.test(err.code || '')) setCfieldError('cardCvc', err.message);
      if (err && err.type === 'card_error' && /expir/i.test(err.code || '')) setCfieldError('cardExpiry', err.message);
      if (err && err.type === 'card_error' && /number/i.test(err.code || '')) setCfieldError('cardNumber', err.message);
      cardError(msg);
      scrollToEl(cardErr, false, 120);
    }
    // ask Stripe (through Netlify) whether the money really arrived, then say thank you and email the order
    function checkPaid(o) {
      return fetchJson(stripeApi('/api/payment-status?id=' + encodeURIComponent(o.paymentId)), { headers: { Accept: 'application/json' }, cache: 'no-store' }, 15000)
        .then(function (j) { return j.status === 'succeeded' && j.amount === Math.round(o.total * 100) && (!j.order || j.order === o.ref); }, function () { return null; });   // null: no answer
    }
    function paidInline(o) {
      intent = null;
      return checkPaid(o).then(function (paid) {
        o.cardPaid = paid;
        clearPending();
        setSending(false);
        var mail = { status: statusFor(o), subject: 'New +961 order ' + o.ref + ': ' + money(o.total) + ', ' + (paid ? 'paid by card' : 'card payment to check') + (testPay(o) ? ' (Stripe test)' : '') };
        if (!CONFIG.web3formsKey) { o.mailFailed = true; showConfirmation(o, 'card'); return; }
        showConfirmation(o, 'card', { mail: mail });
      });
    }


    // Apple Pay: Pay now opens the shop's own Apple Pay page (made on Netlify for this exact bag, the same page the
    // scan code used to open) in a new tab, never Stripe's checkout page. The customer taps the Apple Pay button there
    // and confirms (Face ID or Touch ID; on a computer in Chrome, Edge or Firefox, Apple's own code scanned with an
    // iPhone). This page asks every 2.5 seconds whether the money has arrived, then says thank you and emails the order.
    var appleOpen = null;   // the open Apple Pay page for this bag, reused if the customer tries again
    var apWait = $('[data-apple-wait]', co), apTab = null, apOrder = null, apTimer = null, apToken = 0, apLook = null;
    var AP_TAB = 'plus961-applepay';
    function payApple(o) {
      o.test = !!(stripeCfg && stripeCfg.test);
      // the new tab opens right away, while the press still counts (browsers block tabs opened later)
      var tab = null;
      try { tab = window.open('', AP_TAB); } catch (e) { tab = null; }
      if (tab) {
        try { tab.document.write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>+961 Apple Pay</title><p style="font:17px -apple-system,BlinkMacSystemFont,system-ui,sans-serif;text-align:center;color:#555;margin:40vh 16px 0">Opening Apple Pay…</p>'); tab.document.close(); } catch (e) { /* an earlier Apple Pay tab: it is sent to the new page below */ }
      }
      setSending(true, 'Opening Apple Pay');
      lockForm(true);
      var token = ++apToken;
      var key = bagKey(o);
      var open = appleReady(key) ? Promise.resolve(appleOpen) : newApplePage(o, key);
      open.then(function (a) {
        if (token !== apToken) return;
        o.applePage = true;
        o.onPhone = true;   // the payment is made on the Apple Pay page, which can also give the details
        o.tab = true;
        o.sessionId = a.id;
        o.savedAt = Date.now();
        savePending(o);   // if this page closes before the payment is seen, the order is finished on the next visit
        var moved = false;
        if (tab && !tab.closed) { try { tab.location.replace(a.url); moved = true; } catch (e) { moved = false; } }
        if (!moved) { location.href = a.url; return; }   // no new tab allowed: this tab goes to the Apple Pay page
        apTab = tab;
        appleWaiting(o, a);
      }, function (err) {
        if (token !== apToken) return;
        try { if (tab) tab.close(); } catch (e) { /* ignore */ }
        setSending(false);
        lockForm(false);
        showNotice(err && err.price
          ? 'The prices on this page are out of date. Reload the page, then try again. Nothing was charged.'
          : 'Apple Pay could not start. Check your internet and try again, or choose another way to pay. Nothing was charged.', o);
      });
    }
    // the Apple Pay page for this bag (made on the server, which works out the price); only ever the shop's own page
    function newApplePage(o, key) {
      return fetchJson(stripeApi('/api/create-applepay'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: o.items, ship: o.ship, code: o.code || '', order: { ref: o.ref, name: o.name, phone: o.phone, email: o.email, city: o.city, address: o.address, notes: o.notes }, back: location.origin + location.pathname, on: 'phone' })
      }, 20000).then(function (j) {
        var own = stripeApi('/api/applepay-open/') + j.id;
        if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(j.id || '') || j.url !== own) throw new Error('No payment');
        // the server's price must match the bag on screen
        if (j.amount !== Math.round(o.total * 100)) { var err = new Error('price'); err.price = true; throw err; }
        appleOpen = { key: key, id: j.id, url: own, at: Date.now() };
        return appleOpen;
      });
    }
    function appleReady(key) { return !!appleOpen && appleOpen.key === key && Date.now() - appleOpen.at < 45 * 60e3; }
    // waiting for the payment in the other tab
    function appleWaiting(o, a) {
      apOrder = o;
      setSending(true, 'Waiting for your payment');
      $('[data-apple-reopen]', apWait).href = a.url;
      apWait.hidden = false;
      if (o.expressApple) scrollToEl(apWait, false, 120);
      var token = ++apToken, started = Date.now(), busy = false;
      apLook = function () {
        if (token !== apToken || busy) return;
        busy = true;
        clearTimeout(apTimer);
        appleState(o).then(function (r) {
          busy = false;
          if (token !== apToken) return;
          if (r === 'paid' || r === 'check') { appleEnd(o, r); return; }
          if (r === 'expired' || Date.now() - started > 60 * 60e3) { appleEnd(o, 'expired'); return; }
          apTimer = setTimeout(apLook, 2500);
        });
      };
      apTimer = setTimeout(apLook, 2500);
    }
    // back on this tab: look at once
    function appleLookNow() { if (apOrder && apLook && !doc.hidden) apLook(); }
    window.addEventListener('focus', appleLookNow, sig);
    doc.addEventListener('visibilitychange', appleLookNow, sig);
    // the wait is over: paid ('paid' or 'check'), 'expired', or 'cancel'
    function appleEnd(o, why) {
      apToken++;
      clearTimeout(apTimer);
      apOrder = null;
      apLook = null;
      apWait.hidden = true;
      if (why !== 'cancel') { try { if (apTab) apTab.close(); } catch (e) { /* ignore */ } apTab = null; }
      if (why === 'paid' || why === 'check') { finishApple(o, why === 'paid'); return; }
      if (why === 'expired') { appleOpen = null; clearPending(); }
      setSending(false);
      lockForm(false);
      showNotice(why === 'expired'
        ? 'The Apple Pay page has expired. Nothing was charged. Press Pay now to try again, or choose another way to pay.'
        : 'Apple Pay was cancelled. Nothing was charged. You can try again or choose another way to pay.', o);
    }
    apWait.addEventListener('click', function (e) {
      var reopen = e.target.closest('[data-apple-reopen]'), cancel = e.target.closest('[data-apple-cancel]');
      if (reopen && apOrder) {
        // the same Apple Pay page again (in its tab, or this tab if no new tab is allowed)
        e.preventDefault();
        var t = null;
        try { t = window.open(reopen.href, AP_TAB); } catch (err) { t = null; }
        if (t) apTab = t; else location.href = reopen.href;
      }
      if (cancel && apOrder) {
        // one last look, in case they paid just now
        e.preventDefault();
        var o = apOrder;
        apToken++;
        clearTimeout(apTimer);
        setSending(true, 'Checking payment');
        appleState(o).then(function (r) {
          if (r === 'paid' || r === 'check') { appleEnd(o, r); return; }
          try { if (apTab) apTab.close(); } catch (err) { /* ignore */ }
          apTab = null;
          appleEnd(o, 'cancel');   // the saved order stays: if they pay on that page after all, it is finished on the next visit
        });
      }
    }, sig);
    // Pay now pressed before Netlify has answered (a quick customer): wait for it, then go on
    function payAppleWhenReady(o) {
      if (appleSession()) { payApple(o); return; }
      setSending(true, 'Opening Apple Pay');
      stripeConfig().then(function () {
        // the card-form setup above has used Netlify's answer by now
        setSending(false);
        if (!doc.contains(form)) return;
        if (appleSession()) payApple(o);
        else if (cardMode === 'link' && applePay && cardLinkFor(o.items)) startCardLink(o);
        else showNotice('Apple Pay is not available right now. Choose another way to pay, or send this order on WhatsApp.', o);
      });
    }
    // asks Stripe (through Netlify) how the payment on Stripe's page stands:
    // 'paid', 'check' (done, but not confirmed as paid), 'open', 'expired', or null (no answer)
    function sessionStatus(id) {
      return fetchJson(stripeApi('/api/checkout-status?session_id=' + encodeURIComponent(id)), { headers: { Accept: 'application/json' }, cache: 'no-store' }, 10000)
        .then(function (j) { return j; }, function () { return null; });
    }
    function appleState(o) {
      return sessionStatus(o.sessionId).then(function (j) {
        if (!j) return null;
        if (j.status === 'complete' && j.details) o.stripeDetails = j.details;
        if (j.status === 'complete' && j.paidWith) o.paidWith = j.paidWith;
        if (j.status === 'complete') return j.paymentStatus === 'paid' && j.amount === Math.round(o.total * 100) && (!j.order || j.order === o.ref) ? 'paid' : 'check';
        return j.status === 'expired' ? 'expired' : 'open';
      });
    }
    // paid by scanning the code: the name, phone number and delivery address come from Stripe's page (Apple Pay
    // on the iPhone); anything missing there comes from the form
    function fromStripe(o) {
      var d = o.stripeDetails || {}, now = doc.contains(form) ? collect() : {};
      var addr = [d.line1, d.line2].filter(Boolean).join(', ');
      o.name = d.name || o.name || now.name || '';
      o.phone = d.phone || o.phone || now.phone || '';
      o.email = d.email || o.email || now.email || '';
      o.city = d.city || d.state || o.city || now.city || '';
      o.address = addr || o.address || now.address || '';
      o.notes = o.notes || now.notes || '';
    }
    function finishApple(o, paid) {
      if (o.tab && !o.expressApple) { if (!o.email && o.stripeDetails && o.stripeDetails.email) o.email = o.stripeDetails.email; }   // the details typed here come first
      else if (o.onPhone) fromStripe(o);   // express checkout: from Apple Pay
      appleOpen = null;
      o.cardPaid = !!paid;
      clearPending();
      setSending(false);
      var mail = { status: statusFor(o), subject: 'New +961 order ' + o.ref + ': ' + money(o.total) + ', ' + (paid ? 'paid by ' + (o.paidWith === 'card' ? 'card' : 'Apple Pay') : 'Apple Pay payment to check') + (testPay(o) ? ' (Stripe test)' : '') };
      if (!CONFIG.web3formsKey) { o.mailFailed = true; showConfirmation(o, 'card'); return; }
      showConfirmation(o, 'card', { mail: mail });
    }

    // opts.mail: { status, subject } for orders whose email goes out after the stars
    function showConfirmation(o, kind, opts) {
      if (!doc.contains(co)) { if (opts && opts.mail) mailAfterRating(o, kind, opts.mail); Cart.clear(); return; }
      var node = $('#confirm-template', co).content.cloneNode(true);
      var first = (o.name || '').split(/\s+/)[0];
      var copy = {
        cod: ['Thank you, ' + first + '.', 'We have your order. We will call you on ' + o.phone + ' to arrange delivery, and you pay ' + money(o.total) + ' in cash when it arrives.'],
        card: ['Thank you, ' + first + '.', 'Your ' + (testPay(o) ? 'test ' : '') + (o.express ? 'Google Pay' : viaApple(o) && o.paidWith !== 'card' ? 'Apple Pay' : 'card') + ' payment of ' + money(o.total) + ' went through and your order is confirmed.' + (testPay(o) ? ' No real money was taken.' : '') + ' We will call you on ' + o.phone + ' to arrange delivery.'],
        intl: ['Thank you, ' + first + '.', 'We have your order. Nothing has been charged. We will contact you on ' + o.phone + ' with the shipping cost to ' + o.dest + ' and how to pay.'],
        cardlink: ['Thank you, ' + first + '.', 'Your ' + (testPay(o) ? 'test ' : '') + (viaApple(o) ? 'Apple Pay' : 'card') + ' payment of ' + money(o.total) + ' went through on Stripe and your order is confirmed.' + (testPay(o) ? ' No real money was taken.' : '') + ' We will call you on ' + o.phone + ' to arrange delivery.'],
        cardlinkUnknown: ['Thank you.', 'Your ' + (testPay(o) ? 'test ' : '') + (viaApple(o) ? 'Apple Pay' : 'card') + ' payment went through on Stripe.' + (testPay(o) ? ' No real money was taken.' : '') + ' We will contact you to arrange delivery. If you do not hear from us within a day, message us on WhatsApp.'],
        // on the iPhone that scanned the code on a computer
        applephone: ['Payment done.', 'Your ' + (testPay(o) ? 'test ' : '') + 'Apple Pay payment went through.' + (testPay(o) ? ' No real money was taken.' : '') + ' Your order confirmation is on the computer where you ordered. You can close this page.'],
        applephoneBack: ['Payment cancelled.', 'Nothing was charged. Go back to your computer to try again or to choose another way to pay.'],
        whish: ['Thank you, ' + first + '.', 'We have your order. Your ' + W(o.payment).name + ' payment is pending. ' + (o.intl ? 'We will send the shipping cost to ' + o.dest + ' and our ' + W(o.payment).number + ' to ' + o.phone + '. Open your ' + W(o.payment).app + ', send the total' : 'We will send our ' + W(o.payment).number + ' to ' + o.phone + ' on WhatsApp or by text message. Open your ' + W(o.payment).app + ', send ' + money(o.total)) + ' to that number and write ' + o.ref + ' in the note. Your order is confirmed as soon as the money arrives.'],
        whatsapp: ['Thank you, ' + first + '.', 'Your order is ready in WhatsApp. Press send to confirm it, and we will reply with your delivery details.']
      }[kind] || ['Thank you, ' + first + '.', 'We have your order.'];
      $('[data-confirm-title]', node).textContent = copy[0];
      $('[data-confirm-text]', node).textContent = copy[1];
      $('[data-confirm-ref]', node).textContent = o.ref || '';
      if (!o.ref) $('[data-confirm-ref]', node).parentNode.hidden = true;
      $('[data-confirm-help]', node).href = waLink(o.ref ? 'Hi +961, I have a question about order ' + o.ref + '.' : 'Hi +961, I paid by card on your website and have a question about my order.');
      if ((kind === 'card' || kind === 'cardlink') && o.mailFailed) {
        var t = $('[data-confirm-txn]', node);
        t.textContent = kind === 'cardlink'
          ? 'Your payment went through, but your order details did not reach us. Tap the button below to send them on WhatsApp.'
          : 'Keep your order number. If you do not hear from us within a day, message us on WhatsApp.';
        t.hidden = false;
        if (kind === 'cardlink') {
          var wb = $('[data-confirm-wa]', node);
          wb.href = waLink(waMessage(o) + '\nPaid by ' + (o.express ? 'Google Pay' : viaApple(o) ? 'Apple Pay' : 'card') + ' on Stripe' + (o.sessionId || o.paymentId ? ' (' + (o.sessionId || o.paymentId) + ')' : '') + '.');
          $('.btn__label', wb).lastChild.textContent = 'Send my order on WhatsApp';
          wb.hidden = false;
          $('[data-confirm-shop]', node).classList.add('btn--outline');
        }
      }
      if (kind === 'whish') {
        var wt = $('[data-confirm-txn]', node);
        wt.textContent = 'We will never ask for your ' + W(o.payment).short + ' password, PIN or code. Only you can send the money, from your own ' + W(o.payment).app + '.';
        wt.hidden = false;
      }
      if (kind === 'whatsapp') {
        var waBtn = $('[data-confirm-wa]', node);
        waBtn.href = waLink(waMessage(o));
        waBtn.hidden = false;
        $('[data-confirm-shop]', node).classList.add('btn--outline');
      }
      if (opts && opts.preview) $('[data-confirm-preview]', node).hidden = false;
      if (kind === 'applephoneBack') $('.confirm__mark', node).style.display = 'none';
      var swap = function () {
        if (cardEls) { CARD_FIELDS.forEach(function (t) { try { cardEls[t].destroy(); } catch (e) { /* already gone */ } }); cardEls = null; cardReady = false; }
        co.innerHTML = '';
        co.appendChild(node);
        if (!(opts && opts.keepBag)) Cart.clear();   // the iPhone that scanned the code keeps its own bag
        collectThemed();
        scrollToY(0, true);
        var c = $('.confirm', co);
        requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('is-in'); }); });
        var h = $('h1', c); if (h) h.focus({ preventScroll: true });
        if (ST) ST.refresh();
        onScroll();
        if (opts && opts.mail) mailAfterRating(o, kind, opts.mail);
      };
      if (G) G.to(co, { opacity: 0, y: -16, duration: 0.35, ease: 'power2.in', onComplete: function () { swap(); G.set(co, { clearProps: 'all' }); } });
      else swap();
    }
    updateSubmit();

    // "+4" in the card number box: the other cards accepted (Discover, Diners Club, JCB, UnionPay)
    var brandMore = $('[data-brand-more] button', co);
    if (brandMore) {
      brandMore.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); brandMore.setAttribute('aria-expanded', brandMore.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); }, sig);
      doc.addEventListener('click', function (e) { if (!e.target.closest('[data-brand-more]')) brandMore.setAttribute('aria-expanded', 'false'); }, sig);
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') brandMore.setAttribute('aria-expanded', 'false'); }, sig);
    }

    // the card form: ask Netlify whether card payments are ready, then show Stripe's fields
    if (cardMode === 'inline') {
      stripeConfig().then(function (cfg) {
        if (!doc.contains(form)) return;        // the thank-you screen is already showing
        if (cfg) { stripeCfg = cfg; liveKey = !cfg.test; }
        else cardMode = linksOn ? 'link' : 'off';
        showPaymentChoices();
        updateSubmit();                         // also puts Stripe's fields in place when Credit card is chosen
        if (cfg) loadStripe(cfg.publishableKey).catch(function () { /* tried again when Credit card is chosen */ });
      });
    }

    // Express checkout box above the form: Whish Money and Apple Pay, side by side. Nothing has to be filled in first:
    // Whish opens its own page (with the details and delivery on it); Apple Pay opens the +961 Apple Pay page, and
    // Apple Pay gives the name, phone number and delivery address (in Lebanon).
    var express = $('[data-express]', co), expressApple = $('[data-express-apple]', co), expressWhish = $('[data-express-whish]', co), expressOmt = $('[data-express-omt]', co);
    function payAvail(input) { return !!input && !input.closest('.choice').hidden; }
    function showExpress() {
      if (expressApple) expressApple.hidden = !appleExpressOk;
      if (expressWhish) expressWhish.hidden = !CONFIG.walletPayments;
      if (expressOmt) expressOmt.hidden = !CONFIG.walletPayments;
      if (express) express.hidden = !((CONFIG.walletPayments && (expressWhish || expressOmt)) || appleExpressOk);
    }
    function chooseCard() {
      if (!payAvail(cardInput)) return false;
      cardInput.checked = true;
      $('[data-pay-error]', co).hidden = true;
      updateSubmit();
      return true;
    }
    // the wallet page's words and logo, for Whish Money or OMT Pay
    function brandWalletPage(v) {
      var w = WALLETS[v], page = $('[data-whish-page]', co);
      if (!w || !page) return;
      page.setAttribute('aria-label', 'Pay with ' + w.name);
      page.classList.toggle('is-omt', v === 'omt');
      var t = {
        sub: 'Send the payment yourself from your ' + w.app + ' after you order.',
        nameLabel: 'Full name on your ' + w.account, nameErr: 'Enter the name on your ' + w.account + '.',
        phoneLabel: w.name + ' phone number', phoneHint: 'The number your ' + w.account + ' uses.', phoneErr: 'Enter the phone number of your ' + w.account + '.',
        step3: 'Send the amount from your ' + w.app + ', with your order number in the note.',
        place: 'Place ' + w.short + ' order',
        note: 'Nothing is taken from your ' + w.account + ' now. You send the money yourself after you order.'
      };
      $$('[data-w]', page).forEach(function (el) { var k = el.getAttribute('data-w'); if (t[k]) el.textContent = t[k]; });
      var h = $('[data-whish-title]', page); if (h) h.textContent = 'Pay with ' + w.name;
      var logo = $('[data-w-logo]', page); if (logo) logo.src = w.logo;
    }
    function chooseWallet(v) {
      var input = v === 'omt' ? omtInput : whishInput;
      if (!input) return false;                   // Whish has no box of its own: it is always there through Express checkout
      walletName = v;
      input.checked = true;
      $('[data-pay-error]', co).hidden = true;
      brandWalletPage(v);
      updateSubmit();
      syncWhish();
      return true;
    }
    function chooseWhish() { return chooseWallet('whish'); }
    // Whish Money has its own page inside checkout. The customer fills their details and
    // delivery on the main page; Continue checks those, then shows the Whish-only screen.
    function detailsReady() {
      var names = ['email', 'firstName', 'lastName', 'address', 'city', 'phone'];
      if (dest !== 'lebanon') names.push('country');
      var bad = [];
      detailChecks().forEach(function (c) {
        if (names.indexOf(c[0]) < 0) return;      // only the delivery details, not the Whish fields (those live on the Whish page)
        var el = field(c[0]); var ok = c[1](el.value);
        setInvalid(el, !ok); if (!ok) bad.push(el);
      });
      return bad;
    }
    // In express mode the Your details + Delivery sections move onto the Whish page itself,
    // so the express button opens straight to one self-contained Whish page (no need to fill
    // the main form first). They move back when the page closes or the regular path is used.
    var stepDetails = $('[data-step-details]', co), stepDelivery = $('[data-step-delivery]', co),
        stepPayment = $('[data-step-payment]', co), whishSlot = $('[data-whish-details-slot]', co);
    function moveDetailsToWhish() {
      if (whishSlot && stepDetails && stepDelivery) { whishSlot.appendChild(stepDetails); whishSlot.appendChild(stepDelivery); }
    }
    function restoreDetails() {
      if (stepPayment && stepDetails && stepDelivery && stepPayment.parentNode) {
        stepPayment.parentNode.insertBefore(stepDetails, stepPayment);
        stepPayment.parentNode.insertBefore(stepDelivery, stepPayment);
      }
    }
    function openWhishPage(express) {
      whishExpress = !!express;                   // express: don't ask for the Whish account name/number (matched by order number)
      layout.classList.toggle('co--whish-express', whishExpress);
      if (whishExpress) moveDetailsToWhish(); else restoreDetails();
      syncWhish();
      layout.classList.add('co--whish');
      scrollToY(0, true);
      var h = $('[data-whish-title]', co);
      if (h) setTimeout(function () { h.focus({ preventScroll: true }); }, 60);
    }
    function closeWhishPage() {
      restoreDetails();
      layout.classList.remove('co--whish', 'co--whish-express');
      // back on the checkout: Whish is not one of the boxes, so the usual choice is picked again (OMT Pay keeps its box)
      var cur = form.querySelector('input[name="payment"]:checked');
      if (cur && isWallet(cur.value) && cur.closest('.choice').hidden) (dest !== 'lebanon' ? quoteInput : $('#pay-cod', co)).checked = true;
      updateSubmit();
      scrollToEl(express && !express.hidden ? express : $('[data-pay-choices]', co), false, 48);
    }
    function goWhish(express) { goWallet('whish', express); }
    function goWallet(v, express) {
      if (!CONFIG.walletPayments) return;         // Cash on delivery only for now
      if (!chooseWallet(v)) return;               // mark Whish Money or OMT Pay as the payment method
      if (!express) {                             // the regular path fills details first; express collects them on the Whish page
        var bad = detailsReady();
        if (bad.length) {                         // details still missing: stay here and point at the first gap
          scrollToEl(bad[0].closest('.field') || bad[0], false, 48);
          setTimeout(function () { bad[0].focus({ preventScroll: true }); }, reduce ? 0 : 500);
          return;
        }
      }
      openWhishPage(express);
    }
    var whishContinue = $('[data-whish-continue]', co), whishBack = $('[data-whish-back]', co), whishPlace = $('[data-whish-place]', co);
    if (whishContinue) whishContinue.addEventListener('click', function () { goWhish(false); }, sig);
    if (whishBack) whishBack.addEventListener('click', closeWhishPage, sig);
    if (whishPlace) whishPlace.addEventListener('click', function () {
      if (!chooseWallet(walletName)) return;
      if (form.requestSubmit) form.requestSubmit(); else submitBtn.click();
    }, sig);
    // the Apple Pay order: the bag and delivery in Lebanon (standard, or express if picked below). Anything typed in
    // the form goes with it; the rest comes from Apple Pay once the customer has paid.
    function expressAppleOrder() {
      var o = collect(), ship = shipMethod();
      o.payment = 'applepay'; o.payLabel = 'Apple Pay (express checkout)'; o.expressApple = true;
      o.intl = false; o.dest = 'Lebanon';
      o.ship = ship; o.shipLabel = ship === 'express' ? 'Express' : 'Standard';
      o.fee = appliedCode ? 0 : ship === 'express' ? CONFIG.deliveryExpress : standardFee();
      o.total = o.subtotal + o.fee;
      o.whishName = ''; o.whishPhone = ''; o.billing = 'Same as shipping address';
      return o;
    }
    if (expressWhish) expressWhish.addEventListener('click', function () { if (!sending) goWhish(true); }, sig);
    if (expressOmt) expressOmt.addEventListener('click', function () { if (!sending) goWallet('omt', true); }, sig);
    if (expressApple) expressApple.addEventListener('click', function () {
      if (sending || !appleExpressOk || !Cart.count()) return;
      notice.hidden = true;
      cardError('');
      payAppleWhenReady(expressAppleOrder());
    }, sig);
    showExpress();
    // coming from a product page's express button: that method is already chosen at the checkout
    var payPref = store.get('961-pay', true);
    if (payPref === 'card') { store.del('961-pay', true); chooseCard(); }
    else if (payPref === 'whish') { store.del('961-pay', true); goWhish(true); }   // the Whish page, as from Express checkout
    else if (payPref === 'omt') { store.del('961-pay', true); goWallet('omt', true); }   // the OMT Pay page, as from Express checkout

    // back from Stripe after paying on a payment link: confirm, then (after the stars) email the order marked paid
    var back = null;
    try { back = new URLSearchParams(location.search); } catch (e) { back = null; }
    // a card form payment cut short (the page closed during the bank's check): if the money arrived, finish the order
    if (CONFIG.stripeApi && !EMBEDDED && !(back && (back.get('card') === 'paid' || back.get('applepay')))) {
      var cut = null;
      try { cut = JSON.parse(sessionStorage.getItem(PENDING) || localStorage.getItem(PENDING) || 'null'); } catch (e) { cut = null; }
      if (cut && cut.inline && cut.fromProduct && cut.paidHere && /^pi_[A-Za-z0-9]+$/.test(cut.paymentId || '') && cut.ref && cut.items && Date.now() - (cut.savedAt || 0) < 864e5) {
        // paid with Google Pay on a product page a moment ago: thank you and the order email; the bag stays as it was
        clearPending();
        if (!CONFIG.web3formsKey) { cut.mailFailed = true; showConfirmation(cut, 'card', { keepBag: true }); }
        else showConfirmation(cut, 'card', { keepBag: true, mail: { status: statusFor(cut), subject: 'New +961 order ' + cut.ref + ': ' + money(cut.total) + ', ' + (cut.cardPaid ? 'paid by Google Pay' : 'Google Pay payment to check') + (testPay(cut) ? ' (Stripe test)' : '') } });
      } else if (cut && cut.inline && /^pi_[A-Za-z0-9]+$/.test(cut.paymentId || '') && cut.ref && cut.name && cut.items && Date.now() - (cut.savedAt || 0) < 864e5) {
        checkPaid(cut).then(function (paid) {
          if (paid === null) return;            // no answer: try again on the next visit
          clearPending();
          if (!paid || !doc.contains(form) || sending) return;
          cut.cardPaid = true;
          if (!CONFIG.web3formsKey) { cut.mailFailed = true; showConfirmation(cut, 'card'); return; }
          showConfirmation(cut, 'card', { keepBag: !!cut.fromProduct, mail: { status: statusFor(cut), subject: 'New +961 order ' + cut.ref + ': ' + money(cut.total) + ', paid by ' + (cut.express ? 'Google Pay' : 'card') + (testPay(cut) ? ' (Stripe test)' : '') } });
        });
      } else if (cut && cut.applePage && /^cs_(test|live)_[A-Za-z0-9]+$/.test(cut.sessionId || '') && cut.ref && (cut.name || cut.onPhone) && cut.items && Date.now() - (cut.savedAt || 0) < 864e5) {
        // an Apple Pay order whose page closed before the payment was seen (for example the code was left on screen)
        appleState(cut).then(function (r) {
          if (r === null || r === 'open') return;   // no answer, or not paid yet: look again next time
          if (r === 'expired') { clearPending(); return; }
          if (!doc.contains(form) || sending) return;
          finishApple(cut, r === 'paid');
        });
      }
    }
    if (back && back.get('card') === 'paid') {
      var read = function (store) { try { return JSON.parse(store.getItem(PENDING) || 'null'); } catch (e) { return null; } };
      var pending = read(sessionStorage) || read(localStorage);
      clearPending();
      try { history.replaceState(history.state, '', location.pathname); } catch (e) { /* ignore */ }
      // ignore an order saved more than a day ago (an old, unfinished attempt)
      if (pending && !(pending.ref && pending.name && pending.items && Date.now() - (pending.savedAt || 0) < 864e5)) pending = null;
      var sid = back.get('session_id') || '';
      sid = /^cs_(test|live)_[A-Za-z0-9]+$/.test(sid) ? sid : '';
      if (pending) {
        pending.cardLink = true;
        pending.sessionId = sid;
        if (!CONFIG.web3formsKey) { pending.mailFailed = true; showConfirmation(pending, 'cardlink'); }
        else showConfirmation(pending, 'cardlink', { mail: { status: statusFor(pending), subject: 'New +961 order ' + pending.ref + ': ' + money(pending.total) + ', paid by ' + (viaApple(pending) ? 'Apple Pay' : 'card') + (testPay(pending) ? ' (Stripe test)' : '') } });
      } else {
        // paid, but this browser does not have the order (another phone or browser): thank them, do not charge again
        showConfirmation({ ref: '', name: '', phone: '', total: 0, sessionId: sid }, 'cardlinkUnknown');
      }
    }

    // back from Stripe's Apple Pay page
    // a message for the customer, once the payment choices are in place (setting them up clears the message)
    function noticeLater(text, o) {
      (cardMode === 'inline' ? stripeConfig() : Promise.resolve()).then(function () {
        if (!doc.contains(form)) return;
        // Apple Pay chosen again, so Pay now is ready for another try
        if (o && viaApple(o) && dest === 'lebanon' && !appleInput.closest('.choice').hidden) { appleInput.checked = true; updateSubmit(); }
        showNotice(text, o);
      });
    }
    if (back && back.get('applepay')) {
      var apBack = back.get('applepay'), apPhone = back.get('on') === 'phone', apSid = back.get('session_id') || '';
      apSid = /^cs_(test|live)_[A-Za-z0-9]+$/.test(apSid) ? apSid : '';
      try { history.replaceState(history.state, '', location.pathname); } catch (e) { /* ignore */ }
      var apSaved = readPending();
      if (apSaved && !(apSaved.applePage && apSaved.ref && apSaved.name && apSaved.items && Date.now() - (apSaved.savedAt || 0) < 864e5)) apSaved = null;
      if (apBack === 'paid' && apSid && !apPhone && apSaved && apSaved.sessionId === apSid) {
        // paid on Stripe's page on this device: check with Stripe, then thank you and the order email
        setSending(true, 'Checking payment');
        lockForm(true);
        appleState(apSaved).then(function (r) {
          if (!doc.contains(form)) return;
          if (r === 'open' || r === 'expired') {
            setSending(false);
            lockForm(false);
            refill(apSaved);
            noticeLater('We could not confirm your Apple Pay payment. If you paid, message us on WhatsApp with your order number ' + apSaved.ref + '. If not, try again or choose another way to pay.', apSaved);
            return;
          }
          finishApple(apSaved, r === 'paid');   // no answer: Stripe sent them back paid, and the email says to check it in Stripe
        });
      } else if (apBack === 'paid' && apSid) {
        // the iPhone that scanned the code (or a browser without the order): thank them; the order finishes where it was placed
        sessionStatus(apSid).then(function (j) {
          if (!doc.contains(co) || (j && j.status !== 'complete')) return;
          showConfirmation({ ref: '', name: '', phone: '', total: 0, payment: 'applepay', sessionId: apSid }, apPhone ? 'applephone' : 'cardlinkUnknown', { keepBag: apPhone });
        });
      } else if (apBack === 'back' && apPhone) {
        showConfirmation({ ref: '', name: '', phone: '', total: 0, payment: 'applepay' }, 'applephoneBack', { keepBag: true });
      } else if (apBack === 'back' && apSaved) {
        refill(apSaved);
        noticeLater('Apple Pay was cancelled. Nothing was charged. You can try again or choose another way to pay.', apSaved);
      }
    }
  }

  /* home: reviews and customer photos appear only once real content is added in content.js */
  function initContent() {
    var data = window.SITE_CONTENT || {};
    var rv = $('[data-reviews]', mainEl);
    if (rv && Array.isArray(data.reviews) && data.reviews.length) {
      $('.reviews__list', rv).innerHTML = data.reviews.map(function (r) {
        return '<figure class="review"><blockquote class="review__text">' + esc(r.text || '') + '</blockquote><figcaption class="small muted">' + esc(r.name || '') + (r.place ? ', ' + esc(r.place) : '') + '</figcaption></figure>';
      }).join('');
      rv.hidden = false;
    }
    var gl = $('[data-gallery]', mainEl);
    if (gl && Array.isArray(data.gallery) && data.gallery.length) {
      $('.gallery__grid', gl).innerHTML = data.gallery.map(function (g) {
        return '<img src="' + esc(g.src) + '" alt="' + esc(g.alt || 'Customer wearing +961') + '" loading="lazy" decoding="async">';
      }).join('');
      gl.hidden = false;
    }
  }

  function initAnchors(sig) {
    $$('a[href^="#"]', mainEl).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = doc.getElementById(a.getAttribute('href').slice(1));
        if (t) { e.preventDefault(); scrollToEl(t); }
      }, sig);
    });
  }


  /* ------------------------------------------------------------------ search on the home page */
  function initSearch(sig) {
    var box = $('[data-search]', mainEl);
    if (!box) return;
    var data;
    try { data = JSON.parse($('[data-search-index]', box).textContent); } catch (e) { return; }
    var input = $('[data-search-input]', box), panel = $('[data-search-panel]', box), clear = $('[data-search-clear]', box), status = $('[data-search-status]', box);
    var STOP = ['the', 'a', 'an', 'i', 'im', 'is', 'are', 'do', 'does', 'you', 'your', 'to', 'for', 'of', 'in', 'on', 'my', 'me', 'and', 'or', 'can', 'want', 'need', 'looking', 'find', 'where', 'what', 'please', 'with', 'it', 'have', 'get', 'any'];
    function norm(s) {
      s = String(s || '').toLowerCase();
      if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return s.replace(/t[\s-]?shirts?/g, 'tshirt').replace(/\btees?\b/g, 'tshirt').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function stem(w) { return w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w; }
    function words(s) { return norm(s).split(' ').filter(Boolean).map(stem); }
    function near(a, b) {  // true when a and b differ by at most one letter (a typo)
      if (Math.abs(a.length - b.length) > 1) return false;
      var i = 0, j = 0, diff = 0;
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { i++; j++; continue; }
        if (++diff > 1) return false;
        if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
      }
      return diff + (a.length - i) + (b.length - j) <= 1;
    }
    var items = data.items.map(function (it, n) {
      return { it: it, n: n, f: [[words(it.t), 3], [words(it.k || ''), 2], [words(it.s || ''), 1]] };
    });
    function tokenScore(tok, entry) {
      var best = 0;
      entry.f.forEach(function (pair) {
        var ws = pair[0], w = pair[1];
        for (var x = 0; x < ws.length; x++) {
          var word = ws[x], s = 0;
          if (word === tok) s = 4;
          else if (tok.length >= 2 && word.indexOf(tok) === 0) s = 3;
          else if (tok.length >= 3 && word.indexOf(tok) > 0) s = 1.5;
          else if (tok.length >= 4 && near(tok, word)) s = 1.2;
          if (s * w > best) best = s * w;
        }
      });
      return best;
    }
    function search(q) {
      var toks = words(q), useful = toks.filter(function (t) { return STOP.indexOf(t) < 0; });
      if (useful.length) toks = useful;
      if (!toks.length) return [];
      var all = [], some = [];
      items.forEach(function (e) {
        var total = 0, hits = 0;
        toks.forEach(function (t) { var s = tokenScore(t, e); total += s; if (s) hits++; });
        if (hits === toks.length) all.push({ e: e, s: total });
        else if (hits) some.push({ e: e, s: total * hits / toks.length });
      });
      var list = all.length ? all : some;
      list.sort(function (a, b) { return b.s - a.s || a.e.n - b.e.n; });
      return list.slice(0, 7).map(function (r) { return r.e.it; });
    }
    function itemHtml(it) {
      var media = it.img
        ? '<span class="sr-item__media tile--' + (it.tile || 'light') + '"><img src="' + esc(it.img) + '" alt="" width="44" height="55" loading="lazy" decoding="async"></span>'
        : '<span class="sr-item__media sr-item__media--icon" aria-hidden="true">' + (it.svg ? it.svg : it.ext ? '&#8599;' : it.quiz ? '?' : '&#8250;') + '</span>';
      var inner = media + '<span class="sr-item__text"><span class="sr-item__title">' + esc(it.t) + '</span><span class="sr-item__sub">' + esc(it.s || '') + '</span></span><span class="sr-item__type">' + esc(it.g || '') + '</span>';
      if (it.quiz) return '<li><button class="sr-item" type="button" data-open-quiz data-search-item>' + inner + '</button></li>';
      return '<li><a class="sr-item" href="' + esc(it.u) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : '') + ' data-search-item>' + inner + '</a></li>';
    }
    function show(html, count) {
      panel.innerHTML = html;
      panel.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      status.textContent = count === null ? '' : count ? count + (count === 1 ? ' result' : ' results') : 'No results';
    }
    function close() { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); }
    function render() {
      var q = input.value.trim();
      clear.hidden = !q;
      if (!q) {
        show('<p class="site-search__label">Popular</p><ul class="site-search__list">' + data.popular.map(function (n) { return itemHtml(data.items[n]); }).join('') + '</ul>', null);
        return;
      }
      var res = search(q);
      if (!res.length) {
        var waItem = data.items.filter(function (it) { return it.ext && /wa\.me/.test(it.u); })[0];
        show('<p class="site-search__empty">No results for “' + esc(q) + '”. Try <button type="button" class="text-link" data-search-try="hoodie">hoodie</button>, <button type="button" class="text-link" data-search-try="t-shirt">t-shirt</button>, <button type="button" class="text-link" data-search-try="size">size</button> or <button type="button" class="text-link" data-search-try="delivery">delivery</button>.</p>' +
          (waItem ? '<ul class="site-search__list">' + itemHtml(waItem) + '</ul>' : ''), 0);
        return;
      }
      show('<ul class="site-search__list">' + res.map(itemHtml).join('') + '</ul>', res.length);
    }
    function results() { return $$('[data-search-item]', panel); }
    input.addEventListener('focus', render, sig);
    input.addEventListener('input', render, sig);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { var r = results(); if (r.length) { e.preventDefault(); r[0].focus(); } }
      else if (e.key === 'Escape') { if (!panel.hidden) { e.preventDefault(); close(); } else if (input.value) { input.value = ''; clear.hidden = true; } }
    }, sig);
    $('[data-search-form]', box).addEventListener('submit', function (e) {
      e.preventDefault();
      if (!input.value.trim()) { input.focus(); return; }
      render();
      var first = results()[0];
      if (first) first.click();
    }, sig);
    panel.addEventListener('keydown', function (e) {
      var r = results(), k = r.indexOf(doc.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (k < r.length - 1) r[k + 1].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (k > 0) r[k - 1].focus(); else input.focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); input.focus(); }
    }, sig);
    panel.addEventListener('click', function (e) {
      var t = e.target.closest('[data-search-try]');
      if (t) { input.value = t.getAttribute('data-search-try'); render(); input.focus(); return; }
      if (e.target.closest('[data-search-item]')) close();
    }, sig);
    clear.addEventListener('click', function () { input.value = ''; render(); input.focus(); }, sig);
    doc.addEventListener('pointerdown', function (e) { if (!panel.hidden && !box.contains(e.target)) close(); }, sig);
    doc.addEventListener('focusin', function (e) { if (!panel.hidden && !box.contains(e.target)) close(); }, sig);
  }

  // Cookie notice: shown once to new visitors, until they tap OK
  // "Delivered in 2 to 4 working days" on the product pages gets the dates under it
  function initEta() {
    $$('[data-eta]', mainEl).forEach(function (el) {
      var s = $('.eta', el);
      if (!s) { s = doc.createElement('span'); s.className = 'eta'; el.appendChild(s); }
      s.textContent = 'Order today, arrives ' + deliveryWindow();
    });
  }

  function initHeadline() {
    var h = $('.hero__title', mainEl);
    if (!h) return;
    var force = /[?&]headline=([ab])\b/i.exec(location.search);
    var v = force ? force[1].toUpperCase() : store.get('961-headline');
    if (v !== 'A' && v !== 'B') v = Math.random() < 0.5 ? 'A' : 'B';
    if (!force) store.set('961-headline', v);
    var pen = $('.pen-under', h);
    if (v === 'B' && pen) { h.textContent = ''; h.appendChild(pen); h.appendChild(doc.createTextNode(' More than a number.')); }
  }

  // FAQ page: type to filter the questions. When only a few match, their answers open.
  function initFaqSearch(sig) {
    var input = $('[data-faq-search]', mainEl);
    if (!input) return;
    var accs = $$('.faq__groups .acc', mainEl), groups = $$('.faq__group', mainEl);
    var nav = $('.faq__nav', mainEl), none = $('[data-faq-none]', mainEl), status = $('[data-faq-status]', mainEl);
    var SKIP = ['the', 'an', 'is', 'are', 'do', 'does', 'you', 'your', 'to', 'for', 'of', 'in', 'on', 'my', 'me', 'and', 'or', 'can', 'how', 'what', 'when', 'where', 'it', 'if', 'we', 'with', 'there'];
    function norm(s) {
      s = String(s || '').toLowerCase();
      if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return s.replace(/t[\s-]?shirts?/g, 'tshirt').replace(/[^a-z0-9]+/g, ' ').trim();
    }
    var texts = accs.map(function (a) { return ' ' + norm(a.textContent) + ' '; });
    function has(t, w) { return t.indexOf(w) >= 0 || (w.length > 3 && /s$/.test(w) && t.indexOf(w.slice(0, -1)) >= 0); }
    function setOpen(a, open) { a.classList.toggle('is-open', open); $('.acc__btn', a).setAttribute('aria-expanded', open ? 'true' : 'false'); }
    var opened = [];
    function run() {
      var words = norm(input.value).split(' ').filter(function (w) { return w.length > 1 && SKIP.indexOf(w) < 0; });
      var hits = accs.map(function (a, i) { return !words.length || words.every(function (w) { return has(texts[i], w); }); });
      if (words.length && hits.indexOf(true) < 0) hits = accs.map(function (a, i) { return words.some(function (w) { return w.length > 2 && has(texts[i], w); }); });
      opened.forEach(function (a) { setOpen(a, false); });
      opened = [];
      var shown = 0;
      accs.forEach(function (a, i) { a.hidden = !hits[i]; if (hits[i]) shown++; });
      groups.forEach(function (g) { g.hidden = !$$('.acc', g).some(function (a) { return !a.hidden; }); });
      if (words.length && shown <= 3) accs.forEach(function (a, i) { if (hits[i] && !a.classList.contains('is-open')) { setOpen(a, true); opened.push(a); } });
      if (nav) nav.hidden = words.length > 0;
      if (none) none.hidden = !words.length || shown > 0;
      if (status) status.textContent = !words.length ? '' : shown ? shown + (shown === 1 ? ' question found' : ' questions found') : 'No answer found';
    }
    input.addEventListener('input', run, sig);
  }

  // Bag reminder: someone who comes back for a new visit with pieces still in the bag sees a small note at the bottom,
  // once per visit. Not on the product pages (their Buy now bar sits there) or the checkout.
  var bagNote = null;
  function closeBagNote() { if (bagNote) { bagNote.remove(); bagNote = null; } }
  function initBagReminder() {
    var first = !store.get('961-visit', true);
    store.set('961-visit', '1', true);
    var n = Cart.count();
    if (!first || !n || EMBEDDED || root.classList.contains('has-cookie')) return;
    if (['index', 'shop', 'about', 'faq', 'size-guide', 'privacy', '404'].indexOf(current) < 0) return;
    bagNote = doc.createElement('div');
    bagNote.className = 'cookie bag-note';
    bagNote.setAttribute('data-theme', 'dark');
    bagNote.setAttribute('role', 'region');
    bagNote.setAttribute('aria-label', 'Bag reminder');
    bagNote.innerHTML = '<p class="cookie__text">You still have ' + n + (n === 1 ? ' item' : ' items') + ' in your bag.</p>' +
      '<a class="btn cookie__ok" href="checkout.html"><span class="btn__label">Checkout</span></a>' +
      '<button class="bag-note__close" type="button" aria-label="Close the reminder"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    $('.bag-note__close', bagNote).addEventListener('click', closeBagNote);
    doc.body.appendChild(bagNote);
  }

  function initCookieNotice() {
    var box = $('[data-cookie]');
    if (!box || store.get('961-cookies')) return;
    box.hidden = false;
    root.classList.add('has-cookie');
    var ok = $('[data-cookie-ok]', box);
    ok.addEventListener('click', function () {
      store.set('961-cookies', '1');
      box.hidden = true;
      root.classList.remove('has-cookie');
    });
  }

  function initPage() {
    pageAC = typeof AbortController !== 'undefined' ? new AbortController() : { signal: undefined, abort: function () {} };
    var sig = { signal: pageAC.signal };
    closeBagNote();
    collectThemed();
    initContent();
    initHeadline();
    initEta();
    initFaqSearch(sig);
    initProduct(sig);
    initQuickAdd(sig);
    initShare(sig);
    initLook(sig);
    initAccordions(sig);
    initSizeGuideLinks(sig);
    initTabs(sig);
    initCheckout(sig);
    initSearch(sig);
    initAnchors(sig);
    initMotion(sig);
    initLightReveals();
    initPens();
    setFabMessage(mainEl.getAttribute('data-route'));
    if (ST) ST.refresh();
    updateChrome();
    firstLoad = false;
  }
  var pageCleanups = [];
  function teardownPage() {
    if (pageAC) pageAC.abort();
    pageCleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { /* already gone */ } });
    if (ST) ST.getAll().forEach(function (t) { if (!(t.vars && t.vars.id === 'keep-footer')) t.kill(); });
    if (G) G.killTweensOf('main *');
  }

  /* ------------------------------------------------------------------ routing and page transitions */
  var templates = {};
  $$('template[data-route]').forEach(function (t) { templates[t.getAttribute('data-route')] = t; });
  var EMBEDDED = Object.keys(templates).length > 0;   // single-file preview build
  var current = mainEl.getAttribute('data-route') || 'index';
  var busy = false, ignoreHash = null;
  var curtain = $('.curtain'), curtainLogo = $('.curtain__logo'), curtainLabel = $('.curtain__label');
  var ROUTE_NAMES = { index: 'Home', shop: 'Shop', hoodie: '+961 Hoodie', 't-shirt': '+961 T-Shirt', checkout: 'Checkout', about: 'About', 'size-guide': 'Size Guide', faq: 'FAQ', '404': 'Page not found' };
  var metaDesc = $('meta[name="description"]');
  var announcer = $('#route-announcer');

  function parseHref(href) {
    var u;
    try { u = new URL(href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    // only pages in the shop's own folder (the exchange page at returns/ is a separate site)
    if (u.pathname.slice(0, u.pathname.lastIndexOf('/')) !== location.pathname.slice(0, location.pathname.lastIndexOf('/'))) return null;
    var file = u.pathname.split('/').pop() || 'index.html';
    var m = /^([a-z0-9-]+)\.html$/.exec(file);
    if (!m || ROUTES.indexOf(m[1]) < 0) return null;
    return { route: m[1], hash: u.hash.slice(1), url: u.href };
  }

  function curtainIn() {
    return new Promise(function (res) {
      if (!G || !curtain) { res(); return; }
      G.set(curtain, { visibility: 'visible' });
      G.fromTo(curtain, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 0.55, ease: EASE_IO, onComplete: res });
      if (curtainLogo) G.fromTo(curtainLogo, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, delay: 0.2, ease: EASE });
      if (curtainLabel) G.fromTo(curtainLabel, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.3, ease: EASE });
    });
  }
  function curtainOut() {
    return new Promise(function (res) {
      if (!G || !curtain) { root.classList.remove('is-entering'); res(); return; }
      G.set(curtain, { visibility: 'visible' });
      G.fromTo(curtain, { y: 0, yPercent: 0 }, {
        yPercent: -100, duration: 0.65, ease: EASE_IO, delay: 0.05,
        onComplete: function () { G.set(curtain, { y: 0, yPercent: 100, visibility: 'hidden' }); root.classList.remove('is-entering'); res(); }
      });
    });
  }

  function getPage(r) {
    if (EMBEDDED) {
      var t = templates[r.route] || templates['404'];
      return Promise.resolve({
        html: t.innerHTML, title: t.getAttribute('data-title'), description: t.getAttribute('data-description'),
        route: t.getAttribute('data-route'), template: t.getAttribute('data-template') || ''
      });
    }
    return fetch(r.url.split('#')[0], { credentials: 'same-origin', cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).then(function (html) {
      var d = new DOMParser().parseFromString(html, 'text/html');
      var m = d.querySelector('main');
      if (!m) throw new Error('No main');
      var md = d.querySelector('meta[name="description"]');
      return { html: m.innerHTML, title: d.title, description: md ? md.content : '', route: m.getAttribute('data-route'), template: m.getAttribute('data-template') || '' };
    });
  }

  function swapMain(page, r) {
    teardownPage();
    mainEl.innerHTML = page.html;
    mainEl.setAttribute('data-route', page.route);
    mainEl.setAttribute('data-template', page.template);
    doc.title = page.title;
    if (metaDesc) metaDesc.setAttribute('content', page.description);
    current = page.route;
    setRouteAttrs();
    window.scrollTo(0, 0);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    initPage();
    if (r && r.hash) {
      var t = doc.getElementById(r.hash);
      if (t) setTimeout(function () { scrollToEl(t, true); }, 30);
    }
    mainEl.focus({ preventScroll: true });
    if (announcer) announcer.textContent = page.title;
  }

  function setRouteAttrs() {
    root.setAttribute('data-page', current);
    syncBack();
    root.setAttribute('data-template', mainEl.getAttribute('data-template') || '');
    $$('[data-nav]').forEach(function (a) {
      var on = a.getAttribute('data-nav') === current || (current === 'hoodie' || current === 't-shirt') && a.getAttribute('data-nav') === 'shop';
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function navigate(r, push) {
    if (busy) return;
    if (curtainLabel) curtainLabel.textContent = ROUTE_NAMES[r.route] || '';
    if (outdated && !EMBEDDED) { store.set('961-reloaded', newest, true); if (push === 'replace') location.replace(r.url); else location.href = r.url; return; }
    busy = true;
    Promise.all([getPage(r), curtainIn()]).then(function (res) {
      swapMain(res[0], r);
      if (push === 'replace' && !EMBEDDED) { try { history.replaceState({ route: r.route, depth: navDepth }, '', r.url); } catch (e) { /* ignore */ } }
      else if (push && !EMBEDDED) { try { history.pushState({ route: r.route, depth: navDepth + 1 }, '', r.url); navDepth += 1; } catch (e) { /* ignore */ } }
      return curtainOut();
    }).then(function () { busy = false; }).catch(function () {
      busy = false;
      if (!EMBEDDED) { store.set('961-nav', '1', true); if (push === 'replace') location.replace(r.url); else location.href = r.url; }
      else curtainOut();
    });
  }

  // Back button: returns to the previous page on this site. With no earlier page here
  // (opened from Instagram, a message or a bookmark), it goes one level up instead:
  // product to Shop, Shop and the other pages to Home.
  var BACK_TO = { shop: 'index.html', hoodie: 'shop.html', 't-shirt': 'shop.html', checkout: 'shop.html', about: 'index.html', 'size-guide': 'index.html', faq: 'index.html', '404': 'index.html' };
  var navDepth = 0;          // pages back inside this site, in the browser history
  var trail = [];            // preview only: pages visited, newest last
  function goBack() {
    closeAll();
    if (EMBEDDED) {
      var prev = trail.pop();
      go(parseHref(prev || BACK_TO[current] || 'index.html'), true);
      return;
    }
    if (navDepth > 0) { try { history.back(); return; } catch (e) { /* fall through */ } }
    // one level up, replacing this step, so pressing Back again keeps moving toward Home
    var up = parseHref(BACK_TO[current] || 'index.html');
    if (up && up.route !== current) navigate(up, 'replace');
  }
  function syncBack() {
    $$('[data-back]').forEach(function (b) {
      b.hidden = current === 'index';
      b.setAttribute('href', BACK_TO[current] || 'index.html');
    });
  }

  function go(r, isBack) {
    if (!r) return;
    closeAll();
    if (EMBEDDED && !isBack && r.route !== current) { trail.push(current === 'index' ? 'index.html' : current + '.html'); if (trail.length > 40) trail.shift(); }
    if (r.route === current) {
      var t = r.hash && doc.getElementById(r.hash);
      if (t) scrollToEl(t); else scrollToY(0);
      return;
    }
    if (EMBEDDED) {
      var key = r.route === 'index' ? 'home' : r.route;
      ignoreHash = key;
      try { location.hash = key; } catch (e) { /* ignore */ }
    }
    navigate(r, true);
  }

  doc.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.hasAttribute('data-back')) { e.preventDefault(); goBack(); return; }
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|sms):/i.test(href)) return;
    var r = parseHref(a.href);
    if (!r) return;
    e.preventDefault();
    go(r);
  });

  if (EMBEDDED) {
    window.addEventListener('hashchange', function () {
      var key = location.hash.slice(1) || 'home';
      if (key === ignoreHash) { ignoreHash = null; return; }
      var route = key === 'home' ? 'index' : key;
      if (ROUTES.indexOf(route) < 0) return;
      if (route !== current) { closeAll(); navigate({ route: route, hash: '', url: route + '.html' }, false); }
    });
  } else {
    var st = history.state;
    if (st && typeof st.depth === 'number') navDepth = st.depth;
    else {
      // arrived from another page of this site with a full page load
      var ref = null;
      try { ref = doc.referrer ? new URL(doc.referrer) : null; } catch (e) { ref = null; }
      navDepth = ref && ref.origin === location.origin && parseHref(ref.href) && history.length > 1 && ref.href !== location.href ? 1 : 0;
    }
    try { history.replaceState({ route: current, depth: navDepth }, ''); } catch (e) { /* ignore */ }
    window.addEventListener('popstate', function (e) {
      navDepth = e.state && typeof e.state.depth === 'number' ? e.state.depth : 0;
      var r = parseHref(location.href);
      if (r && r.route !== current) { closeAll(); navigate(r, false); }
    });
  }
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      root.classList.remove('is-entering');
      if (curtain) { curtain.classList.remove('is-covering'); if (G) G.set(curtain, { y: 0, yPercent: 100, visibility: 'hidden' }); }
      busy = false;
    }
  });

  /* ------------------------------------------------------------------ always the newest version */
  // Browsers keep a saved copy of each page for a while. When a newer version of the site
  // has been published, the page reloads itself once (or, if the visitor is typing at
  // checkout, the next page change loads the new version instead).
  var BUILD = root.getAttribute('data-build');
  var outdated = false, newest = '', lastCheck = 0;
  function typing() {
    return $$('#main input, #main textarea, #main select').some(function (f) {
      return (f.type === 'radio' || f.type === 'checkbox') ? false : !!f.value && f.defaultValue !== f.value;
    });
  }
  function checkVersion() {
    if (EMBEDDED || !BUILD || !window.fetch || Date.now() - lastCheck < 30000) return;
    lastCheck = Date.now();
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (res) { return res.ok ? res.json() : null; }).then(function (j) {
      if (!j || !j.v || j.v === BUILD) return;
      outdated = true; newest = j.v;
      if (store.get('961-reloaded', true) === j.v || typing() || busy) return;
      store.set('961-reloaded', j.v, true);
      location.reload();
    }).catch(function () { /* offline: keep the page as it is */ });
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) { lastCheck = 0; checkVersion(); } });
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'visible') checkVersion(); });

  /* ------------------------------------------------------------------ boot */
  // Announcement bar: short, true shop facts that take turns every few seconds (paused while pointed at or focused,
  // and never moving on its own for people who ask for less motion). It slides away once the page scrolls.
  function initAnnounce() {
    var ann = $('[data-ann]'); if (!ann) return;
    var msgs = $$('.ann__msg', ann), i = 0, timer = 0, paused = false, still = prefersReduce();
    function show(n) {
      var prev = i;
      i = (n + msgs.length) % msgs.length;
      msgs.forEach(function (m, k) {
        m.classList.toggle('is-active', k === i);
        m.classList.toggle('is-out', k === prev && k !== i);
        m.setAttribute('aria-hidden', k === i ? 'false' : 'true');
        var a = m.querySelector('a'); if (a) a.tabIndex = k === i ? 0 : -1;
      });
    }
    function tick() {
      clearTimeout(timer);
      if (still || msgs.length < 2) return;
      timer = setTimeout(function () { if (!paused && !doc.hidden) show(i + 1); tick(); }, 4500);
    }
    var prevBtn = $('[data-ann-prev]', ann), nextBtn = $('[data-ann-next]', ann);
    if (prevBtn) prevBtn.addEventListener('click', function () { show(i - 1); tick(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(i + 1); tick(); });
    ann.addEventListener('mouseenter', function () { paused = true; });
    ann.addEventListener('mouseleave', function () { paused = false; });
    ann.addEventListener('focusin', function () { paused = true; });
    ann.addEventListener('focusout', function () { paused = false; });
    show(0); tick();
    var away = null, raf = 0;
    function check() { raf = 0; var on = (window.scrollY || 0) > 24; if (on !== away) { away = on; root.classList.toggle('ann-away', on); } }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
    check();
  }

  // The +961 email list in the footer: each sign-up is emailed to the shop (the same form service as orders).
  // The footer stays put when pages change, so this is set up once.
  function initNewsletter() {
    var f = $('[data-news]'); if (!f) return;
    var input = f.elements.email, btn = $('.fnews__btn', f), msg = $('[data-news-msg]', f), field = $('.fnews__field', f), busy = false;
    function say(text, kind) { msg.textContent = text; msg.classList.toggle('is-error', kind === 'error'); msg.classList.toggle('is-ok', kind === 'ok'); field.classList.toggle('is-error', kind === 'error'); }
    input.addEventListener('input', function () { if (field.classList.contains('is-error')) say('', ''); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('Enter a valid email address.', 'error'); input.focus(); return; }
      if (f.elements.botcheck && f.elements.botcheck.checked) { say('You are on the list. Thank you.', 'ok'); return; }
      function done() { busy = false; btn.disabled = false; say('You are on the list. Thank you.', 'ok'); input.value = ''; store.set('961-news', '1'); }
      if (EMBEDDED || !CONFIG.web3formsKey) { done(); return; }
      busy = true; btn.disabled = true; say('Adding you…', '');
      var data = new FormData();
      data.append('access_key', CONFIG.web3formsKey);
      data.append('subject', 'New +961 email list sign-up: ' + email);
      data.append('from_name', '+961 Website');
      data.append('Email', email);
      data.append('Signed up on', location.pathname.split('/').pop() || 'index.html');
      data.append('Date', new Date().toLocaleString('en-GB', { timeZone: 'Asia/Beirut' }) + ' (Beirut time)');
      fetch(ORDER_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) throw new Error('send'); }); })
        .then(done)
        .catch(function () { busy = false; btn.disabled = false; say('That did not go through. Please try again in a moment.', 'error'); });
    });
  }

  // Quick add: pick a size, then add the piece to the bag without leaving the page.
  function initQuickAdd(sig) {
    $$('[data-qa]', mainEl).forEach(function (box) {
      var id = box.getAttribute('data-qa'), p = PRODUCTS[id]; if (!p) return;
      var btn = $('[data-qa-add]', box), label = $('.qa__label', box), msg = $('.qa__msg', box), sizes = $('.qa__sizes', box);
      var idle = label.textContent;
      function chosen() { var r = $('input:checked', box); return r ? r.value : ''; }
      $$('input[type=radio]', box).forEach(function (r) { r.addEventListener('change', function () { msg.textContent = ''; msg.classList.remove('is-error'); }, sig); });
      sizes.addEventListener('animationend', function () { sizes.classList.remove('is-shaking'); }, sig);
      btn.addEventListener('click', function () {
        var size = chosen();
        if (!size) {
          msg.textContent = 'Choose a size first.'; msg.classList.add('is-error');
          sizes.classList.remove('is-shaking'); void sizes.offsetWidth; sizes.classList.add('is-shaking');
          var first = $('input', box); if (first) first.focus({ preventScroll: true });
          return;
        }
        Cart.add(id, colourKeys(id)[0], size, 1);
        bounceCart();
        msg.classList.remove('is-error');
        msg.innerHTML = 'Added to your bag, size ' + esc(size) + '. <button type="button">View bag</button>';
        $('button', msg).addEventListener('click', function () { openLayer(cartEl, { scrim: true }); });
        btn.classList.remove('is-added'); void btn.offsetWidth; btn.classList.add('is-added');
        label.textContent = 'Added';
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { label.textContent = idle; btn.classList.remove('is-added'); }, 2200);
      }, sig);
    });
  }

  // Shop the look: the + points on the photo open a small card for each piece and light up its row beside the photo.
  function initLook(sig) {
    var stage = $('[data-look]', mainEl); if (!stage) return;
    var dots = $$('[data-look-dot]', stage);
    function close() {
      dots.forEach(function (d) { d.setAttribute('aria-expanded', 'false'); d.parentNode.classList.remove('is-open'); $('#' + d.getAttribute('aria-controls')).hidden = true; });
      $$('[data-look-item]', mainEl).forEach(function (it) { it.classList.remove('is-active'); });
    }
    dots.forEach(function (d) {
      d.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = d.getAttribute('aria-expanded') === 'true';
        close();
        if (open) return;
        d.setAttribute('aria-expanded', 'true'); d.parentNode.classList.add('is-open');
        $('#' + d.getAttribute('aria-controls')).hidden = false;
        var it = $('[data-look-item="' + d.getAttribute('data-look-dot') + '"]', mainEl); if (it) it.classList.add('is-active');
      }, sig);
    });
    doc.addEventListener('click', function (e) { if (!e.target.closest('.look__pop')) close(); }, sig);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }, sig);
  }

  // Share on product pages: the phone's share sheet, or the link copied where there is none.
  function initShare(sig) {
    $$('[data-share]', mainEl).forEach(function (b) {
      var label = $('.share-btn__label', b);
      function said(t) { label.textContent = t; b.classList.add('is-done'); clearTimeout(b._t); b._t = setTimeout(function () { label.textContent = 'Share'; b.classList.remove('is-done'); }, 2200); }
      b.addEventListener('click', function () {
        var url = location.href.split('#')[0].split('?')[0], title = doc.title;
        if (navigator.share) { navigator.share({ title: title, text: title, url: url }).catch(function () {}); return; }
        function fallback() {
          var t = doc.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
          doc.body.appendChild(t); t.select(); var ok = false; try { ok = doc.execCommand('copy'); } catch (e) { /* ignore */ } t.remove();
          said(ok ? 'Link copied' : 'Copy the link above');
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { said('Link copied'); }, fallback);
        else fallback();
      }, sig);
    });
  }

  function boot() {
    if (cartEl) cartEl.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-upsell-add]'); if (!b) return;
      var id = b.getAttribute('data-id'); if (!PRODUCTS[id]) return;
      Cart.add(id, colourKeys(id)[0], b.getAttribute('data-upsell-add'), 1);
      bounceCart();
    });
    initAnnounce();
    initNewsletter();
    renderCart();
    if (EMBEDDED && location.hash) {
      // The preview always opens on the home page, never on the last page visited.
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    }
    setRouteAttrs();
    initFooterMotion();
    initCookieNotice();
    initPage();
    initBagReminder();
    if (root.classList.contains('has-intro')) store.set('961-intro', '1');
    checkVersion();
    if (root.classList.contains('is-entering')) curtainOut();
    if (location.hash && !EMBEDDED) {
      var target = doc.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { scrollToEl(target, true); }, 60);
    }
  }
  var fontsReady = doc.fonts && doc.fonts.ready ? Promise.race([doc.fonts.ready, new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve();
  fontsReady.then(boot, boot);
})();
