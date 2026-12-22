/* Six looks for the Soussa home screen. Each look is one render function
   that returns the phone's markup from the shared sample catalogue. */
(function () {
  'use strict';

  var D = window.SOUSSA;
  var P = {};
  D.products.forEach(function (p) { P[p.id] = p; });
  var CAT = {};
  D.cats.forEach(function (c) { CAT[c.id] = c; });
  // The catalogue has grown since; the board keeps the eight sections it was drawn with.
  D.cats = ['veg', 'fruit', 'meat', 'chicken', 'dairy', 'bakery', 'pantry', 'nuts'].map(function (id) { return CAT[id]; });

  var lang = 'en';
  try { lang = localStorage.getItem('soussa-looks-lang') || 'en'; } catch (e) { /* private mode */ }
  var counts = {};

  var STR = {
    en: {
      nav: 'Main', deliver: 'Delivery today', slot: '4 – 6 pm', homeAddr: 'Home',
      hello: 'Good morning', cooking: 'What’s cooking today?',
      search: 'Search tomatoes, kafta, bread…', shopOffers: 'See the offers',
      sections: 'Sections', seeAll: 'See all', fresh: 'Fresh today', butcher: 'From the butcher',
      add: 'Add', addBasket: 'Add to basket', home: 'Home', deals: 'Offers', cart: 'Basket',
      me: 'Account', help: 'Help', find: 'Search',
      u_kg: 'per kg', u_kgm: 'per kg', u_bunch: 'bunch', u_piece: 'each', kgShort: 'kg',
      still: 'Offers are still going. Don’t miss out.', sixFor: '6 pieces for 100,000 L.L',
      chocoBox: 'Choco King box', until: 'until Sunday', weekOffers: 'This week’s offers',
      call: 'Call to order', usual: 'My usual basket', usualSub: '12 items, one tap to reorder',
      orderCut: 'Choose the cut', fromMarket: 'Fresh from the market, to your kitchen.',
      langName: 'العربية', langShort: 'ع', switchLang: 'Switch to Arabic', like: 'Save'
    },
    ar: {
      nav: 'الرئيسية', deliver: 'التوصيل اليوم', slot: '4 – 6 مساءً', homeAddr: 'البيت',
      hello: 'صباح الخير', cooking: 'شو طابخين اليوم؟',
      search: 'بحث: بندورة، كفتة، خبز…', shopOffers: 'شوفوا العروضات',
      sections: 'الأقسام', seeAll: 'عرض الكل', fresh: 'طازج اليوم', butcher: 'من الملحمة',
      add: 'إضافة', addBasket: 'إضافة إلى السلّة', home: 'الرئيسية', deals: 'العروضات', cart: 'السلّة',
      me: 'حسابي', help: 'مساعدة', find: 'بحث',
      u_kg: 'الكيلو', u_kgm: 'الكيلو', u_bunch: 'الربطة', u_piece: 'الحبّة', kgShort: 'كلغ',
      still: 'بعدنا مكمّلين بالعروضات. لحقوا حالكن.', sixFor: '6 قطع بس بـ 100,000 ل.ل',
      chocoBox: 'صندوق Choco King', until: 'لغاية الأحد', weekOffers: 'عروضات الأسبوع',
      call: 'اتصال للطلب', usual: 'سلّتي المعتادة', usualSub: '12 غرض، إعادة الطلب بكبسة',
      orderCut: 'اختيار التقطيعة', fromMarket: 'من السوق… لمطبخك.',
      langName: 'English', langShort: 'EN', switchLang: 'التبديل إلى الإنكليزية', like: 'حفظ'
    }
  };
  function t(key) { return STR[lang][key]; }
  function nm(p) { return p[lang]; }
  function unit(p) { return Array.isArray(p.unit) ? p.unit[lang === 'ar' ? 1 : 0] : t('u_' + p.unit); }
  function lbp(usd) { return (Math.round(usd * D.rate / 1000) * 1000).toLocaleString('en-US'); }
  function cur() { return lang === 'ar' ? 'ل.ل' : 'L.L'; }
  function money(usd) { return '<b>' + lbp(usd) + '</b> <i>' + cur() + '</i>'; }
  function off(p) { return Math.round((p.was - p.usd) / p.was * 100); }
  function pic(id, cls) {
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="img/p/' + id + '.webp" alt="" width="440" height="440" loading="lazy">';
  }
  var LOGO = 'img/brand/logo-instagram.jpg';
  function logo(cls) { return '<img class="' + cls + '" src="' + LOGO + '" alt="Soussa Fresh Market" width="150" height="150">'; }

  function svg(d) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var I = {
    home: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>'),
    grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
    tag: svg('<path d="M3.5 12.6V5A1.5 1.5 0 0 1 5 3.5h7.6l7.9 7.9a1.5 1.5 0 0 1 0 2.1l-7 7a1.5 1.5 0 0 1-2.1 0Z"/><circle cx="8" cy="8" r="1.4"/>'),
    basket: svg('<path d="M4 9h16l-1.4 9.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8Z"/><path d="M8.5 9 12 3.5 15.5 9"/>'),
    user: svg('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    phone: svg('<path d="M5 4h3.5l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'),
    heart: svg('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>'),
    pin: svg('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'),
    globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.8 2.5 14.2 0 17M12 3.5c-2.5 2.8-2.5 14.2 0 17"/>'),
    repeat: svg('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/>'),
    chat: svg('<path d="M4.5 19.5 6 15.6A8 8 0 1 1 8.6 18Z"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    cash: svg('<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    knife: svg('<path d="M4.5 19.5 18 6a2.1 2.1 0 0 1 2 3.5L12.5 17h-5Z"/><path d="m4.5 19.5 3-2.5"/>'),
    list: svg('<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1"/><circle cx="4.8" cy="12" r="1"/><circle cx="4.8" cy="17.5" r="1"/>')
  };

  function langBtn(cls) {
    return '<button type="button" class="lang ' + (cls || '') + '" data-toggle-lang aria-label="' + t('switchLang') + '">' + t('langShort') + '</button>';
  }
  function addBtn(p, inner, cls) {
    return '<button type="button" class="add ' + (cls || '') + '" data-add aria-label="' + t('add') + ' ' + nm(p) + '">' + (inner || I.plus) + '</button>';
  }
  function head(title) {
    return '<div class="hd"><h3>' + title + '</h3><button type="button">' + t('seeAll') + '</button></div>';
  }
  var TAB5 = [['home', 'home'], ['sections', 'grid'], ['deals', 'tag'], ['cart', 'basket'], ['me', 'user']];
  function tabs(items, cls) {
    return '<nav class="tab ' + (cls || '') + '" aria-label="' + t('nav') + '">' + items.map(function (it, i) {
      var isCart = it[0] === 'cart';
      return '<button type="button" class="' + (i === 0 ? 'on' : '') + (isCart ? ' is-cart' : '') + '">' +
        '<span class="ic">' + I[it[1]] + (isCart ? '<i class="badge" data-badge hidden>0</i>' : '') + '</span>' +
        '<em>' + t(it[0]) + '</em></button>';
    }).join('') + '</nav>';
  }

  /* ---------- A · Soft and friendly ---------- */
  function lookA() {
    var fresh = ['tomatoes', 'cucumber', 'parsley', 'strawberries', 'pita', 'milk'];
    return '<div class="scr">' +
      '<header class="a-top">' + logo('a-logo') +
        '<div class="a-slot"><small>' + t('deliver') + '</small><b>' + t('slot') + '</b></div>' + langBtn() + '</header>' +
      '<h1 class="a-hello"><small>' + t('hello') + '</small>' + t('cooking') + '</h1>' +
      '<div class="a-search">' + I.search + '<span>' + t('search') + '</span></div>' +
      '<section class="a-offer"><span class="a-tag">Soussa Offer</span>' +
        '<h2>' + nm(P.tomatoes) + '<span class="a-big">' + money(P.tomatoes.usd) + '</span><small>' + unit(P.tomatoes) + ' · ' + t('until') + '</small></h2>' +
        '<button type="button" class="a-cta">' + t('shopOffers') + '</button>' + pic('tomatoes', 'a-offer-img') + '</section>' +
      head(t('sections')) +
      '<div class="a-cats">' + D.cats.map(function (c) {
        return '<button type="button" class="a-cat"><span style="background:' + c.tint + '">' + pic(c.img) + '</span><em>' + c[lang] + '</em></button>';
      }).join('') + '</div>' +
      head(t('fresh')) +
      '<div class="a-rail">' + fresh.map(function (id) {
        var p = P[id];
        return '<article class="a-card"><span class="a-well" style="background:' + CAT[p.cat].tint + '">' + pic(id) +
          (p.was ? '<i class="a-off" dir="ltr">−' + off(p) + '%</i>' : '') + '</span>' +
          '<h4>' + nm(p) + '</h4><small>' + unit(p) + '</small>' +
          '<div class="a-row"><span class="pr">' + money(p.usd) + '</span>' + addBtn(p) + '</div></article>';
      }).join('') + '</div>' +
      '</div>' + tabs(TAB5);
  }

  /* ---------- B · Offers flyer ---------- */
  function lookB() {
    var grid = ['tomatoes', 'chicken-breast', 'kafta', 'orange', 'dates', 'pita'];
    return '<div class="scr">' +
      '<header class="b-top">' + logo('b-logo') + '<div class="b-name"><b>Soussa</b><small>Fresh Market</small></div>' + langBtn() + '</header>' +
      '<p class="b-ticker">' + t('still') + '</p>' +
      '<section class="b-hero"><span class="b-stamp">Soussa Offer</span>' +
        '<p class="b-what">' + t('chocoBox') + '</p>' +
        '<p class="b-big">295,000 <i>' + cur() + '</i></p>' +
        '<p class="b-sub">' + t('sixFor') + '</p></section>' +
      '<div class="b-chips">' + D.cats.map(function (c, i) {
        return '<button type="button" class="' + (i === 0 ? 'on' : '') + '">' + pic(c.img) + '<span>' + c[lang] + '</span></button>';
      }).join('') + '</div>' +
      head(t('weekOffers')) +
      '<div class="b-grid">' + grid.map(function (id) {
        var p = P[id];
        return '<article class="b-card">' + (p.was ? '<i class="b-off" dir="ltr">−' + off(p) + '%</i>' : '') + pic(id) +
          '<h4>' + nm(p) + '</h4><small>' + unit(p) + '</small>' +
          '<p class="b-price">' + (p.was ? '<s>' + lbp(p.was) + '</s>' : '') + '<span>' + money(p.usd) + '</span></p>' +
          addBtn(p, I.plus + '<span>' + t('add') + '</span>', 'b-add') + '</article>';
      }).join('') + '</div>' +
      '</div>' + tabs(TAB5);
  }

  /* ---------- C · Scale label ---------- */
  function lookC() {
    var rows = ['tomatoes', 'cucumber', 'parsley', 'eggs', 'pita', 'olive-oil'];
    var m = P['minced-beef'];
    return '<div class="scr">' +
      '<header class="c-top">' + logo('c-logo') + '<div class="c-name"><b>Soussa</b><span>Fresh Market</span></div>' + langBtn() + '</header>' +
      '<p class="c-strip"><span>' + t('deliver') + '</span><b>16:00 – 18:00</b><span>' + t('homeAddr') + '</span></p>' +
      '<div class="c-search">' + I.search + '<span>' + t('search') + '</span></div>' +
      '<div class="c-cats">' + D.cats.map(function (c) {
        return '<button type="button">' + pic(c.img) + '<em>' + c[lang] + '</em></button>';
      }).join('') + '</div>' +
      '<section class="c-label"><header><span>' + t('butcher') + '</span><span>Soussa Fresh Market</span></header>' +
        '<div class="c-lb">' + pic('minced-beef') + '<div><h4>' + nm(m) + '</h4>' +
          '<p class="c-calc"><span>0.500 ' + t('kgShort') + '</span><span>×</span><span>' + lbp(m.usd) + '</span></p>' +
          '<p class="c-total">' + money(m.usd / 2) + '</p></div></div>' +
        '<div class="c-bars" aria-hidden="true"></div>' +
        '<button type="button" class="c-cta" data-add>' + I.knife + '<span>' + t('orderCut') + '</span></button></section>' +
      head(t('fresh')) +
      '<ul class="c-list">' + rows.map(function (id) {
        var p = P[id];
        return '<li>' + pic(id) + '<div class="c-txt"><h4>' + nm(p) + '</h4><small>' + unit(p) + '</small></div>' +
          '<div class="c-pr"><span>' + money(p.usd) + '</span><small dir="ltr">$' + p.usd.toFixed(2) + '</small></div>' + addBtn(p) + '</li>';
      }).join('') + '</ul>' +
      '</div>' + tabs(TAB5);
  }

  /* ---------- D · Garden ---------- */
  function lookD() {
    var cards = ['strawberries', 'lemon', 'mint', 'figs'];
    return '<div class="scr">' +
      '<header class="d-top"><button type="button" class="d-pin">' + I.pin + '<span>' + t('homeAddr') + ' · ' + t('slot') + '</span></button>' + langBtn() + '</header>' +
      '<h1 class="d-h1">' + t('fromMarket') + '</h1>' +
      '<div class="d-search">' + I.search + '<span>' + t('search') + '</span></div>' +
      '<section class="d-arch"><p class="d-eye">' + t('weekOffers') + '</p>' +
        '<h2>' + nm(P.tomatoes) + '<span>' + money(P.tomatoes.usd) + '</span></h2>' +
        '<button type="button" class="d-cta">' + t('shopOffers') + '</button>' +
        '<div class="d-veg">' + pic('parsley', 'v1') + pic('tomatoes', 'v2') + pic('lemon', 'v3') + '</div></section>' +
      head(t('sections')) +
      '<div class="d-cats">' + D.cats.map(function (c) {
        return '<button type="button" class="d-cat"><span>' + pic(c.img) + '</span><em>' + c[lang] + '</em></button>';
      }).join('') + '</div>' +
      head(t('fresh')) +
      '<div class="d-grid">' + cards.map(function (id) {
        var p = P[id];
        return '<article class="d-card">' + pic(id) + '<h4>' + nm(p) + '</h4><small>' + unit(p) + '</small>' +
          '<div class="d-row"><span class="pr">' + money(p.usd) + '</span>' + addBtn(p) + '</div></article>';
      }).join('') + '</div>' +
      '</div>' + tabs([['home', 'home'], ['sections', 'grid'], ['cart', 'basket'], ['deals', 'tag'], ['me', 'user']], 'd-tab');
  }

  /* ---------- E · Big and simple ---------- */
  function lookE() {
    var rows = ['tomatoes', 'chicken-breast', 'pita', 'eggs'];
    return '<div class="scr">' +
      '<header class="e-top">' + logo('e-logo') + '<b>Soussa<br>Fresh Market</b>' +
        '<button type="button" class="e-lang" data-toggle-lang>' + I.globe + '<span>' + t('langName') + '</span></button></header>' +
      '<div class="e-actions">' +
        '<button type="button" class="e-usual" data-add>' + I.repeat + '<span><b>' + t('usual') + '</b><small>' + t('usualSub') + '</small></span></button>' +
        '<button type="button" class="e-call">' + I.phone + '<span><b>' + t('call') + '</b></span></button></div>' +
      '<h3 class="e-h">' + t('sections') + '</h3>' +
      '<div class="e-cats">' + D.cats.map(function (c) {
        return '<button type="button" style="background:' + c.tint + '">' + pic(c.img) + '<em>' + c[lang] + '</em></button>';
      }).join('') + '</div>' +
      '<h3 class="e-h">' + t('weekOffers') + '</h3>' +
      '<ul class="e-list">' + rows.map(function (id) {
        var p = P[id];
        return '<li>' + pic(id) + '<div class="e-txt"><h4>' + nm(p) + '</h4><small>' + unit(p) + '</small>' +
          '<p class="pr">' + money(p.usd) + '</p></div>' + addBtn(p, I.plus + '<span>' + t('add') + '</span>', 'e-add') + '</li>';
      }).join('') + '</ul>' +
      '</div>' + tabs([['home', 'home'], ['cart', 'basket'], ['help', 'chat']], 'e-tab');
  }

  /* ---------- F · Stories ---------- */
  function lookF() {
    var grid = ['banana', 'milk', 'cucumber', 'rotisserie'];
    var c = P.orange;
    return '<div class="scr">' +
      '<header class="f-top">' + logo('f-logo') + '<b>soussafreshmarket</b>' + langBtn() + '</header>' +
      '<div class="f-stories">' + D.cats.map(function (cat) {
        return '<button type="button"><span style="background:' + cat.tint + '">' + pic(cat.img) + '</span><em>' + cat[lang] + '</em></button>';
      }).join('') + '</div>' +
      '<article class="f-post"><header>' + logo('f-av') + '<div><b>Soussa Fresh Market</b><small>Soussa Offer · ' + t('until') + '</small></div></header>' +
        '<div class="f-media">' + pic('orange', 'f-m1') +
          '<p class="f-cap"><span>' + nm(c) + '</span><span>' + lbp(c.usd) + ' ' + cur() + '</span></p></div>' +
        '<footer><button type="button" class="f-like" data-like aria-label="' + t('like') + '">' + I.heart + '</button>' +
          '<button type="button" class="f-buy" data-add>' + I.basket + '<span>' + t('addBasket') + '</span></button></footer></article>' +
      head(t('fresh')) +
      '<div class="f-grid">' + grid.map(function (id) {
        var p = P[id];
        return '<article class="f-card"><span class="f-well" style="background:' + CAT[p.cat].tint + '">' + pic(id) + addBtn(p) + '</span>' +
          '<h4>' + nm(p) + '</h4><p class="pr">' + money(p.usd) + ' <small>· ' + unit(p) + '</small></p></article>';
      }).join('') + '</div>' +
      '</div>' + tabs([['home', 'home'], ['find', 'search'], ['deals', 'tag'], ['cart', 'basket'], ['me', 'user']], 'f-tab');
  }

  var LOOKS = [
    { id: 'a', name: 'Soft and friendly', who: 'Pastel tiles and round shapes. Calm, familiar, easy on the eye.', render: lookA },
    { id: 'b', name: 'Offers flyer', who: 'Yellow price tags like the shelf signs. The deals come first.', render: lookB },
    { id: 'c', name: 'Scale label', who: 'Fine lines and printed-label prices. Tidy and quick to scan.', render: lookC },
    { id: 'd', name: 'Garden', who: 'Soft green, arches, elegant headings. A boutique grocer feel.', render: lookD },
    { id: 'e', name: 'Big and simple', who: 'The largest text and buttons. Reorder or call in one tap.', render: lookE },
    { id: 'f', name: 'Stories', who: 'Feels like their Instagram: rings, posts and caption stickers.', render: lookF }
  ];

  var wall = document.getElementById('wall');

  function build() {
    wall.innerHTML = LOOKS.map(function (look) {
      return '<figure class="unit" id="look-' + look.id + '"><figcaption><b>' + look.id.toUpperCase() + '</b>' +
        '<span><strong>' + look.name + '</strong><small>' + look.who + '</small></span></figcaption>' +
        '<div class="phone"><div class="screen lk-' + look.id + '" data-look="' + look.id + '"></div></div></figure>';
    }).join('');
    paint();
  }

  function paint() {
    LOOKS.forEach(function (look) {
      var screen = wall.querySelector('[data-look="' + look.id + '"]');
      var scroller = screen.querySelector('.scr');
      var top = scroller ? scroller.scrollTop : 0;
      screen.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      screen.setAttribute('lang', lang);
      screen.innerHTML = look.render();
      screen.querySelector('.scr').scrollTop = top;
      setBadge(screen, counts[look.id] || 0, false);
    });
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
    });
  }

  function setBadge(screen, count, bump) {
    var badge = screen.querySelector('[data-badge]');
    if (!badge) { return; }
    badge.textContent = String(count);
    badge.hidden = count === 0;
    if (bump) {
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
    }
  }

  function setLang(next) {
    lang = next;
    try { localStorage.setItem('soussa-looks-lang', lang); } catch (e) { /* private mode */ }
    paint();
  }

  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-lang],[data-toggle-lang],[data-add],[data-like]');
    if (!target) { return; }
    if (target.hasAttribute('data-lang')) { setLang(target.getAttribute('data-lang')); return; }
    if (target.hasAttribute('data-toggle-lang')) { setLang(lang === 'en' ? 'ar' : 'en'); return; }
    if (target.hasAttribute('data-like')) { target.classList.toggle('on'); return; }
    var screen = target.closest('[data-look]');
    var id = screen.getAttribute('data-look');
    counts[id] = (counts[id] || 0) + 1;
    setBadge(screen, counts[id], true);
  });

  // Served as looks.html (the web, or a local folder), the prototype is the page next to it.
  if (/looks\.html$/.test(location.pathname)) { document.getElementById('protoLink').setAttribute('href', 'index.html'); }

  /* The flow strip under the phones */
  var STEPS = [
    ['globe', 'Language', 'Arabic or English, asked on first open'],
    ['home', 'Home', 'Offers, sections, fresh today'],
    ['grid', 'Section', 'One section, all or only what is on offer'],
    ['knife', 'Product', 'Grams and kilos, the cut, a note to the butcher'],
    ['basket', 'Basket', 'Change amounts, see the estimated total'],
    ['clock', 'Order details', 'Delivery or pick-up, time, name, address'],
    ['chat', 'WhatsApp', 'The order opens as a ready message'],
    ['check', 'Sent', 'What was sent, then back to shopping']
  ];
  var EXTRAS = [
    ['tag', 'Offers tab', 'every Soussa Offer in one place'],
    ['repeat', 'My usual basket', 'last order again in one tap'],
    ['search', 'Search', 'in Arabic or English'],
    ['chat', 'Help', 'WhatsApp or call the market']
  ];
  document.getElementById('steps').innerHTML = STEPS.map(function (s) {
    return '<li><span class="ic">' + I[s[0]] + '</span><b>' + s[1] + '</b><small>' + s[2] + '</small></li>';
  }).join('');
  document.getElementById('extras').innerHTML = EXTRAS.map(function (s) {
    return '<li><span class="ic">' + I[s[0]] + '</span><span><b>' + s[1] + '</b><small>' + s[2] + '</small></span></li>';
  }).join('');

  build();
}());
