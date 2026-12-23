/* Soussa Fresh Market app prototype.
   One small state object, one render per screen, six looks that share the
   same screens. The order leaves the app as a ready WhatsApp message. */
(function () {
  'use strict';

  const D = window.SOUSSA;
  const P = {};
  D.products.forEach((p) => { P[p.id] = p; });
  const CAT = {};
  D.cats.forEach((c) => { CAT[c.id] = c; });
  const KEY = 'soussa-app-v1';
  const WA = 'https://wa.me/?text='; // the market's number goes after wa.me/ once known

  const LOOKS = [
    { id: 'a', name: 'Soft and friendly', tabs: ['home', 'sections', 'offers', 'cart', 'me'],
      fonts: 'family=Nunito:wght@600;700;800;900&family=Tajawal:wght@500;700;800;900' },
    { id: 'b', name: 'Offers flyer', tabs: ['home', 'sections', 'offers', 'cart', 'me'],
      fonts: 'family=Archivo:wght@500;700;900&family=Archivo+Black&family=Lalezar&family=Cairo:wght@500;700;900' },
    { id: 'c', name: 'Scale label', tabs: ['home', 'sections', 'offers', 'cart', 'me'],
      fonts: 'family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600' },
    { id: 'd', name: 'Garden', tabs: ['home', 'sections', 'cart', 'offers', 'me'],
      fonts: 'family=Fraunces:opsz,wght@9..144,500;9..144,600&family=El+Messiri:wght@500;600;700&family=DM+Sans:wght@400;500;700&family=Readex+Pro:wght@400;500;600' },
    { id: 'e', name: 'Big and simple', tabs: ['home', 'offers', 'cart', 'me'],
      fonts: 'family=Lexend:wght@400;600;700&family=Noto+Kufi+Arabic:wght@500;700;800' },
    { id: 'f', name: 'Stories', tabs: ['home', 'search', 'offers', 'cart', 'me'],
      fonts: 'family=Outfit:wght@400;600;800&family=Alexandria:wght@400;600;800' },
    { id: 'g', name: 'The tray', tabs: ['home', 'offers', 'cart', 'search', 'me'],
      fonts: 'family=Rakkas&family=Rubik:wght@400;500;700;900' }
  ];
  const TAB_ICON = { home: 'home', sections: 'grid', offers: 'tag', cart: 'basket', me: 'user', search: 'search' };

  /* ---------- words ---------- */
  const STR = {
    en: {
      nav: 'Main', back: 'Back', close: 'Close', deliver: 'Delivery today', slot: '4 – 6 pm', homeAddr: 'Home',
      hello: 'Welcome', cooking: 'What’s cooking today?', search: 'Search tomatoes, kafta, bread…',
      searchTitle: 'Search', searchNone: 'Nothing found. Try another word.', popular: 'Most ordered',
      shopOffers: 'See the offers', sections: 'Sections', seeAll: 'See all', fresh: 'Fresh today',
      butcher: 'From the butcher', butcherSub: 'Choose the cut and add a note. The butcher prepares it your way.',
      fishSub: 'Choose how to prepare it and add a note. The fish counter does the rest.', noteFish: 'Note for the fish counter', notePhFish: 'For example: no head, for grilling',
      add: 'Add', addBasket: 'Add to basket', update: 'Update the basket', remove: 'Remove', less: 'Less', more: 'More',
      home: 'Home', offers: 'Offers', cart: 'Basket', me: 'Account',
      u_kg: 'per kg', u_kgm: 'per kg', u_bunch: 'bunch', u_piece: 'each', kgShort: 'kg', gShort: 'g',
      still: 'Offers are still going. Don’t miss out.', sixFor: '6 pieces for 100,000 L.L',
      until: 'until Sunday', weekOffers: 'This week’s offers', all: 'All', onOffer: 'On offer',
      call: 'Call to order', usual: 'My usual basket', usualSub: 'Your last order, one tap to reorder',
      usualNone: 'Your last order will appear here, ready to send again.', orderAgain: 'Add all to the basket',
      usualAdded: 'Your usual basket was added', noUsual: 'No past order yet',
      orderCut: 'Choose the cut', fromMarket: 'Fresh from the market, to your kitchen.',
      langName: 'العربية', langShort: 'ع', switchLang: 'Switch to Arabic', like: 'Save',
      basketTitle: 'Basket', emptyBasket: 'The basket is empty',
      emptySub: 'Add what you need, then send the order to the market on WhatsApp.', startShopping: 'Start shopping',
      estTotal: 'Estimated total', estNote: 'Weighed items can vary a little. The market confirms the final total.',
      cont: 'Continue', orderTitle: 'Order details', receive: 'How do you want it?', delivery: 'Delivery',
      pickup: 'Pick up at the market', when: 'When?', asap: 'As soon as possible', t1: 'Today, 4 – 6 pm',
      t2: 'Today, 6 – 8 pm', t3: 'Tomorrow morning', name: 'Name', area: 'Area and address',
      areaPh: 'Street, building, floor', pay: 'Payment', cod: 'Cash on delivery, in L.L or $',
      codPickup: 'Pay at the market, in L.L or $', sendWa: 'Send the order on WhatsApp',
      sentTitle: 'The order is ready in WhatsApp',
      sentSub: 'Press send there. The market replies to confirm the total and the time.',
      openWaAgain: 'Open WhatsApp again', copyMsg: 'Copy the message', copied: 'Copied', copyFail: 'Could not copy. Select the text instead.',
      backHome: 'Back to home', msgNew: 'New order', msgReceive: 'Receive', msgAddress: 'Address', msgNote: 'Note',
      language: 'Language', details: 'Your details', help: 'Help', waMarket: 'WhatsApp the market',
      callMarket: 'Call the market', phoneSoon: 'Number to be added', look: 'Prototype look',
      about: 'This is a prototype with sample products and prices. The basket and your details stay on this device, and no order is sent until you press send in WhatsApp.',
      restart: 'Start again from the welcome screen', howMuch: 'How much?', noteMeat: 'Note for the butcher',
      noteAny: 'Note (optional)', notePh: 'For example: ripe, for salad', notePhMeat: 'For example: no fat, in two bags',
      total: 'Total', added: 'Added to the basket', items: (n) => (n === 1 ? '1 item' : n + ' items'),
      seeAllN: (n) => 'See all ' + n, prevSec: 'Previous section', nextSec: 'Next section',
      helpHi: 'Hello, I have a question about my order.'
    },
    ar: {
      nav: 'الرئيسية', back: 'رجوع', close: 'إغلاق', deliver: 'التوصيل اليوم', slot: '4 – 6 مساءً', homeAddr: 'البيت',
      hello: 'أهلا وسهلا', cooking: 'شو طابخين اليوم؟', search: 'بحث: بندورة، كفتة، خبز…',
      searchTitle: 'بحث', searchNone: 'لا نتائج. جرّبوا كلمة أخرى.', popular: 'الأكثر طلباً',
      shopOffers: 'شوفوا العروضات', sections: 'الأقسام', seeAll: 'عرض الكل', fresh: 'طازج اليوم',
      butcher: 'من الملحمة', butcherSub: 'اختاروا التقطيعة وأضيفوا ملاحظة، والملحّم يحضّرها على ذوقكم.',
      fishSub: 'اختاروا طريقة التحضير وأضيفوا ملاحظة، وقسم السمك يهتمّ بالباقي.', noteFish: 'ملاحظة لقسم السمك', notePhFish: 'مثلاً: بدون رأس، للشوي',
      add: 'إضافة', addBasket: 'إضافة إلى السلّة', update: 'تحديث السلّة', remove: 'حذف', less: 'أقل', more: 'أكثر',
      home: 'الرئيسية', offers: 'العروضات', cart: 'السلّة', me: 'حسابي',
      u_kg: 'الكيلو', u_kgm: 'الكيلو', u_bunch: 'الربطة', u_piece: 'الحبّة', kgShort: 'كلغ', gShort: 'غ',
      still: 'بعدنا مكمّلين بالعروضات. لحقوا حالكن.', sixFor: '6 قطع بس بـ 100,000 ل.ل',
      until: 'لغاية الأحد', weekOffers: 'عروضات الأسبوع', all: 'الكل', onOffer: 'عليها عرض',
      call: 'اتصال للطلب', usual: 'سلّتي المعتادة', usualSub: 'آخر طلب، إعادة الطلب بكبسة',
      usualNone: 'آخر طلب يظهر هنا، جاهزاً للإرسال من جديد.', orderAgain: 'إضافة الكل إلى السلّة',
      usualAdded: 'أُضيفت السلّة المعتادة', noUsual: 'لا يوجد طلب سابق بعد',
      orderCut: 'اختيار التقطيعة', fromMarket: 'من السوق… لمطبخك.',
      langName: 'English', langShort: 'EN', switchLang: 'التبديل إلى الإنكليزية', like: 'حفظ',
      basketTitle: 'السلّة', emptyBasket: 'السلّة فارغة',
      emptySub: 'أضيفوا الأغراض ثم أرسلوا الطلب إلى السوق عبر واتساب.', startShopping: 'بدء التسوّق',
      estTotal: 'المجموع التقريبي', estNote: 'وزن الأغراض الموزونة قد يختلف قليلاً. السوق يؤكّد المجموع النهائي.',
      cont: 'متابعة', orderTitle: 'تفاصيل الطلب', receive: 'طريقة الاستلام', delivery: 'توصيل',
      pickup: 'استلام من السوق', when: 'الوقت', asap: 'بأسرع وقت', t1: 'اليوم، 4 – 6 مساءً',
      t2: 'اليوم، 6 – 8 مساءً', t3: 'غداً صباحاً', name: 'الاسم', area: 'المنطقة والعنوان',
      areaPh: 'الشارع، البناية، الطابق', pay: 'الدفع', cod: 'نقداً عند التوصيل، بالليرة أو بالدولار',
      codPickup: 'الدفع في السوق، بالليرة أو بالدولار', sendWa: 'إرسال الطلب عبر واتساب',
      sentTitle: 'الطلب جاهز على واتساب',
      sentSub: 'اضغطوا إرسال هناك. السوق يردّ لتأكيد المجموع والوقت.',
      openWaAgain: 'فتح واتساب من جديد', copyMsg: 'نسخ الرسالة', copied: 'تم النسخ', copyFail: 'تعذّر النسخ. حدّدوا النص يدوياً.',
      backHome: 'العودة إلى الرئيسية', msgNew: 'طلب جديد', msgReceive: 'الاستلام', msgAddress: 'العنوان', msgNote: 'ملاحظة',
      language: 'اللغة', details: 'البيانات', help: 'مساعدة', waMarket: 'واتساب السوق',
      callMarket: 'اتصال بالسوق', phoneSoon: 'الرقم يُضاف لاحقاً', look: 'شكل النموذج',
      about: 'هذا نموذج تجريبي بمنتجات وأسعار للعرض فقط. السلّة والبيانات تبقى على هذا الجهاز، ولا يُرسل أي طلب قبل الضغط على إرسال في واتساب.',
      restart: 'البدء من جديد من شاشة الترحيب', howMuch: 'الكمية', noteMeat: 'ملاحظة للملحّم',
      noteAny: 'ملاحظة (اختياري)', notePh: 'مثلاً: مستوية، للسلطة', notePhMeat: 'مثلاً: بدون دهن، بكيسين',
      total: 'المجموع', added: 'أُضيف إلى السلّة',
      seeAllN: (n) => 'عرض الكل (' + n + ')', prevSec: 'القسم السابق', nextSec: 'القسم التالي',
      items: (n) => (n === 1 ? 'غرض واحد' : n === 2 ? 'غرضان' : n <= 10 ? n + ' أغراض' : n + ' غرضاً'),
      helpHi: 'مرحبا، عندي سؤال عن طلبي.'
    }
  };
  /* What the butcher can be asked for, per kind of product. */
  const CUTS = {
    mince: [
      { k: 'grind', en: 'Grind', ar: 'الفرم', o: [['fine', 'Fine', 'ناعمة'], ['coarse', 'Coarse', 'خشنة']] },
      { k: 'fat', en: 'Fat', ar: 'الدهن', o: [['lean', 'Lean (habra)', 'هبرة'], ['fat', 'With some fat', 'مع دهن']] }
    ],
    slice: [{ k: 'cut', en: 'Cut', ar: 'التقطيعة', o: [['thin', 'Thin slices', 'شرحات رقيقة'], ['thick', 'Thick slices', 'شرحات سميكة'], ['cubes', 'Cubes', 'مكعبات']] }],
    whole: [{ k: 'cut', en: 'Cut', ar: 'التقطيعة', o: [['piece', 'One piece', 'قطعة واحدة'], ['slices', 'Slices', 'شرحات'], ['cubes', 'Cubes', 'مكعبات']] }],
    fish: [{ k: 'cut', en: 'Preparation', ar: 'التحضير', o: [['clean', 'Cleaned, whole', 'منظّف كامل'], ['fillet', 'Filleted', 'فيليه'], ['steaks', 'Cut in steaks', 'شرحات']] }],
    chicken: [{ k: 'cut', en: 'Cut', ar: 'التقطيعة', o: [['fillet', 'Whole fillets', 'فيليه كامل'], ['taouk', 'Cubes for taouk', 'مكعبات طاووق'], ['strips', 'Strips for shawarma', 'شرائح شاورما'], ['thin', 'Thin escalope', 'اسكالوب رقيق']] }]
  };

  /* ---------- state ---------- */
  function blank() {
    return { lang: null, look: 'a', cart: {}, profile: { name: '', area: '', mode: 'delivery', when: 'asap' }, last: null };
  }
  let S = blank();
  let route = 'welcome';
  let stack = [];
  let anim = 'fade';
  let filter = 'all';
  let query = '';
  let sheet = null; // { kind: 'product' | 'help', id, q, opts, note }
  let lastMsg = '';
  let dialK = 0;      // look G: how far the tray has been turned
  let drag = null;    // look G: a turn of the tray in progress
  let justDragged = false;
  const scrolls = {};

  function cleanCart(cart) {
    const out = {};
    Object.keys(cart || {}).forEach((id) => {
      const line = cart[id];
      if (P[id] && line && line.q > 0) { out[id] = { q: Number(line.q), opts: line.opts || {}, note: String(line.note || '') }; }
    });
    return out;
  }
  function adopt(saved) {
    const base = blank();
    S = Object.assign(base, saved || {});
    S.profile = Object.assign(blank().profile, (saved && saved.profile) || {});
    S.cart = cleanCart(S.cart);
    S.last = S.last ? cleanCart(S.last) : null;
    if (!LOOKS.some((l) => l.id === S.look)) { S.look = 'a'; }
    if (S.lang !== 'ar' && S.lang !== 'en') { S.lang = null; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage may be off */ } }

  /* ---------- small helpers ---------- */
  const lang = () => S.lang || 'en';
  const t = (k) => STR[lang()][k];
  const nm = (p) => p[lang()];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const weighed = (p) => p.unit === 'kg' || p.unit === 'kgm';
  const stepOf = (p) => (p.unit === 'kg' ? 0.5 : p.unit === 'kgm' ? 0.25 : 1);
  const firstOf = (p) => (p.unit === 'kg' ? 1 : p.unit === 'kgm' ? 0.5 : 1);
  const unitLabel = (p) => (Array.isArray(p.unit) ? p.unit[lang() === 'ar' ? 1 : 0] : t('u_' + p.unit));
  const lbp = (usd) => (Math.round(usd * D.rate / 1000) * 1000).toLocaleString('en-US');
  const cur = () => (lang() === 'ar' ? 'ل.ل' : 'L.L');
  const usd = (v) => '$' + v.toFixed(2);
  const off = (p) => Math.round((p.was - p.usd) / p.was * 100);
  const qty = (id) => (S.cart[id] ? S.cart[id].q : 0);
  const cartIds = () => Object.keys(S.cart);
  const cartUsd = () => cartIds().reduce((sum, id) => sum + P[id].usd * S.cart[id].q, 0);

  /* Weights read as plain grams and kilos: 250 g, 500 g, 1 kg, 1.5 kg. */
  function wt(q) {
    if (q < 1) { return Math.round(q * 1000) + ' ' + t('gShort'); }
    return String(Math.round(q * 100) / 100) + ' ' + t('kgShort');
  }
  function qtyShort(p, q) { return weighed(p) ? wt(q) : String(q); }
  function qtyFull(p, q) {
    if (weighed(p)) { return wt(q); }
    if (p.unit === 'bunch') { return q + ' × ' + (lang() === 'ar' ? 'ربطة' : 'bunch'); }
    if (p.unit === 'piece') { return q + ' × ' + (lang() === 'ar' ? 'حبّة' : 'piece'); }
    return q + ' × ' + unitLabel(p);
  }
  function defOpts(p) {
    const opts = {};
    (CUTS[p.cut] || []).forEach((g) => { opts[g.k] = g.o[0][0]; });
    return opts;
  }
  function optsText(p, opts) {
    return (CUTS[p.cut] || []).map((g) => {
      const hit = g.o.find((o) => o[0] === (opts || {})[g.k]) || g.o[0];
      return hit[lang() === 'ar' ? 2 : 1];
    }).join(lang() === 'ar' ? '، ' : ', ');
  }

  function svg(d, extra) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
  }
  const I = {
    home: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>'),
    grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
    tag: svg('<path d="M3.5 12.6V5A1.5 1.5 0 0 1 5 3.5h7.6l7.9 7.9a1.5 1.5 0 0 1 0 2.1l-7 7a1.5 1.5 0 0 1-2.1 0Z"/><circle cx="8" cy="8" r="1.4"/>'),
    basket: svg('<path d="M4 9h16l-1.4 9.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8Z"/><path d="M8.5 9 12 3.5 15.5 9"/>'),
    user: svg('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    trash: svg('<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12h8.4L17 7"/>'),
    back: svg('<path d="m14.5 5-7 7 7 7"/>', ' class="flip"'),
    next: svg('<path d="m9.5 5 7 7-7 7"/>', ' class="flip"'),
    x: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
    phone: svg('<path d="M5 4h3.5l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'),
    heart: svg('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>'),
    pin: svg('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'),
    globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.8 2.5 14.2 0 17M12 3.5c-2.5 2.8-2.5 14.2 0 17"/>'),
    repeat: svg('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/>'),
    chat: svg('<path d="M4.5 19.5 6 15.6A8 8 0 1 1 8.6 18Z"/>'),
    cash: svg('<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    knife: svg('<path d="M4.5 19.5 18 6a2.1 2.1 0 0 1 2 3.5L12.5 17h-5Z"/><path d="m4.5 19.5 3-2.5"/>'),
    copy: svg('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>')
  };

  function pic(id, cls) {
    const p = P[id];
    if (p && p.nopic) { return '<span class="nopic ' + (cls || '') + '">' + I.tag + '</span>'; }
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="img/p/' + id + '.webp" alt="" width="440" height="440" loading="lazy" decoding="async">';
  }
  const logo = (cls) => '<img class="' + cls + '" src="img/brand/logo-instagram.jpg" alt="Soussa Fresh Market" width="150" height="150">';

  /* ---------- shared pieces ---------- */
  function ctl(p) {
    const q = qty(p.id);
    if (!q) {
      return '<button type="button" class="add" data-add="' + p.id + '" aria-label="' + t('add') + ' ' + esc(nm(p)) + '">' + I.plus + '<span>' + t('add') + '</span></button>';
    }
    return '<span class="stp"><button type="button" data-dec="' + p.id + '" aria-label="' + t(q <= stepOf(p) ? 'remove' : 'less') + '">' + (q <= stepOf(p) ? I.trash : I.minus) + '</button>' +
      '<b>' + qtyShort(p, q) + '</b><button type="button" data-inc="' + p.id + '" aria-label="' + t('more') + '">' + I.plus + '</button></span>';
  }
  function price(p) {
    return '<span class="pc-price">' + (p.was ? '<s>' + lbp(p.was) + '</s>' : '') +
      '<span class="now"><b>' + lbp(p.usd) + '</b> <i>' + cur() + '</i></span><small class="usd" dir="ltr">' + usd(p.usd) + '</small></span>';
  }
  function pc(p, i) {
    return '<article class="pc' + (qty(p.id) ? ' has' : '') + '" style="--i:' + (i || 0) + '">' +
      '<span class="pc-well" style="--tint:' + CAT[p.cat].tint + '">' + pic(p.id) + (p.was ? '<i class="pc-off" dir="ltr">−' + off(p) + '%</i>' : '') + '</span>' +
      '<button type="button" class="pc-name" data-open="' + p.id + '">' + nm(p) + '</button>' +
      '<small class="pc-unit">' + unitLabel(p) + '</small>' + price(p) +
      '<span class="pc-ctl" data-ctl="' + p.id + '">' + ctl(p) + '</span></article>';
  }
  const plist = (ids, cls) => '<div class="plist ' + (cls || '') + '">' + ids.map((id, i) => pc(P[id], i)).join('') + '</div>';
  function cats(cls) {
    return '<div class="cats ' + cls + '">' + D.cats.map((c) => {
      const count = D.products.filter((p) => p.cat === c.id).length;
      return '<button type="button" class="cat" data-go="cat/' + c.id + '" style="--tint:' + c.tint + '"><span class="cat-well">' + pic(c.img) + '</span>' +
        '<em>' + (cls === 'home' && S.look === 'f' ? c[lang() === 'ar' ? 'sar' : 'sen'] : c[lang()]) + '</em><small>' + t('items')(count) + '</small></button>';
    }).join('') + '</div>';
  }
  function head(title, target, isTab) {
    return '<div class="hd"><h2>' + title + '</h2><button type="button" ' + (isTab ? 'data-tab' : 'data-go') + '="' + target + '">' + t('seeAll') + '</button></div>';
  }
  const langBtn = (cls) => '<button type="button" class="lang ' + (cls || '') + '" data-toggle-lang aria-label="' + t('switchLang') + '">' + t('langShort') + '</button>';
  const searchBtn = () => '<button type="button" class="search" data-go="search">' + I.search + '<span>' + t('search') + '</span></button>';
  function bar(title, opts) {
    const o = opts || {};
    return '<header class="bar">' + (o.back ? '<button type="button" class="ib" data-back aria-label="' + t('back') + '">' + I.back + '</button>' : '') +
      '<h1>' + title + '</h1>' + (o.end || '') + '</header>';
  }
  const lookChips = () => LOOKS.map((l) => '<button type="button" class="lk" data-set-look="' + l.id + '" aria-pressed="' + (l.id === S.look) + '" aria-label="' + l.name + '">' + l.id.toUpperCase() + '</button>').join('');
  function totalBlock() {
    const total = cartUsd();
    return '<div class="tot"><span>' + t('estTotal') + '<small>' + t('items')(cartIds().length) + '</small></span>' +
      '<b>' + lbp(total) + ' <i>' + cur() + '</i><small dir="ltr">' + usd(total) + '</small></b></div>';
  }

  /* ---------- home, one per look ---------- */
  const offerIds = () => D.products.filter((p) => p.was).map((p) => p.id);
  const HOME = {
    a() {
      const tom = P.tomatoes;
      return '<header class="h-top">' + logo('h-logo') + '<div class="h-slot"><small>' + t('deliver') + '</small><b>' + t('slot') + '</b></div>' + langBtn() + '</header>' +
        '<h1 class="a-hello"><small>' + t('hello') + '</small>' + t('cooking') + '</h1>' + searchBtn() +
        '<section class="a-offer"><span class="a-tag">Soussa Offer</span><h2>' + nm(tom) + '<span class="a-big"><b>' + lbp(tom.usd) + '</b> <i>' + cur() + '</i></span><small>' + unitLabel(tom) + ' · ' + t('until') + '</small></h2>' +
        '<button type="button" class="a-cta" data-tab="offers">' + t('shopOffers') + '</button>' + pic('tomatoes', 'a-offer-img') + '</section>' +
        head(t('sections'), 'sections', true) + cats('home') +
        head(t('fresh'), 'cat/veg') + plist(['tomatoes', 'cucumber', 'parsley', 'strawberries', 'pita', 'milk'], 'rail') +
        head(t('butcher'), 'cat/meat') + plist(['minced-beef', 'chicken-breast', 'kafta', 'mixed-grill'], 'rail');
    },
    b() {
      return '<header class="b-top">' + logo('b-logo') + '<div class="b-name"><b>Soussa</b><small>Fresh Market</small></div>' +
        '<button type="button" class="b-find" data-go="search" aria-label="' + t('searchTitle') + '">' + I.search + '</button>' + langBtn() + '</header>' +
        '<p class="b-ticker">' + t('still') + '</p>' +
        '<section class="b-hero"><span class="b-stamp">Soussa Offer</span><p class="b-what">' + nm(P['choco-king']) + '</p>' +
        '<p class="b-big">295,000 <i>' + cur() + '</i></p><p class="b-sub">' + t('sixFor') + '</p>' +
        '<span class="b-heroctl" data-ctl="choco-king">' + ctl(P['choco-king']) + '</span></section>' +
        cats('home') + head(t('weekOffers'), 'offers', true) + plist(offerIds().concat(['pita']));
    },
    c() {
      const m = P['minced-beef'];
      return '<header class="c-top">' + logo('c-logo') + '<div class="c-name"><b>Soussa</b><span>Fresh Market</span></div>' + langBtn() + '</header>' +
        '<p class="c-strip"><span>' + t('deliver') + '</span><b dir="ltr">16:00 – 18:00</b><span>' + t('homeAddr') + '</span></p>' + searchBtn() + cats('home') +
        '<section class="c-label"><header><span>' + t('butcher') + '</span><span>Soussa Fresh Market</span></header>' +
        '<div class="c-lb">' + pic('minced-beef') + '<div><h3>' + nm(m) + '</h3><p class="c-calc"><span>0.500 ' + t('kgShort') + '</span><span>×</span><span>' + lbp(m.usd) + '</span></p>' +
        '<p class="c-total"><b>' + lbp(m.usd / 2) + '</b> <i>' + cur() + '</i></p></div></div><div class="c-bars" aria-hidden="true"></div>' +
        '<button type="button" class="c-cta" data-open="minced-beef">' + I.knife + '<span>' + t('orderCut') + '</span></button></section>' +
        head(t('fresh'), 'cat/veg') + plist(['tomatoes', 'cucumber', 'parsley', 'eggs', 'pita', 'olive-oil']);
    },
    d() {
      const tom = P.tomatoes;
      return '<header class="d-top"><span class="d-pin">' + I.pin + '<span>' + t('homeAddr') + ' · ' + t('slot') + '</span></span>' + langBtn() + '</header>' +
        '<h1 class="d-h1">' + t('fromMarket') + '</h1>' + searchBtn() +
        '<section class="d-arch"><p class="d-eye">' + t('weekOffers') + '</p><h2>' + nm(tom) + '<span><b>' + lbp(tom.usd) + '</b> <i>' + cur() + '</i></span></h2>' +
        '<button type="button" class="d-cta" data-tab="offers">' + t('shopOffers') + '</button>' +
        '<div class="d-veg">' + pic('parsley', 'v1') + pic('tomatoes', 'v2') + pic('lemon', 'v3') + '</div></section>' +
        head(t('sections'), 'sections', true) + cats('home') +
        head(t('fresh'), 'cat/fruit') + plist(['strawberries', 'lemon', 'mint', 'figs']) +
        head(t('butcher'), 'cat/meat') + plist(['minced-beef', 'lamb-chops']);
    },
    e() {
      return '<header class="e-top">' + logo('e-logo') + '<b>Soussa<br>Fresh Market</b>' +
        '<button type="button" class="e-lang" data-toggle-lang>' + I.globe + '<span>' + t('langName') + '</span></button></header>' +
        '<div class="e-actions"><button type="button" class="e-usual" data-usual>' + I.repeat + '<span><b>' + t('usual') + '</b><small>' + t('usualSub') + '</small></span></button>' +
        '<button type="button" class="e-call" data-help>' + I.phone + '<span><b>' + t('call') + '</b></span></button></div>' + searchBtn() +
        '<h2 class="e-h">' + t('sections') + '</h2>' + cats('home') +
        '<h2 class="e-h">' + t('weekOffers') + '</h2>' + plist(offerIds());
    },
    f() {
      const o = P.orange;
      return '<header class="f-top">' + logo('f-logo') + '<b>soussafreshmarket</b>' + langBtn() + '</header>' + cats('home') +
        '<article class="f-post"><header>' + logo('f-av') + '<div><b>Soussa Fresh Market</b><small>Soussa Offer · ' + t('until') + '</small></div></header>' +
        '<button type="button" class="f-media" data-open="orange" aria-label="' + esc(nm(o)) + '">' + pic('orange', 'f-m1') +
        '<span class="f-cap"><span>' + nm(o) + '</span><span>' + lbp(o.usd) + ' ' + cur() + '</span></span></button>' +
        '<footer><button type="button" class="f-like" data-like aria-label="' + t('like') + '">' + I.heart + '</button>' +
        '<span class="f-buy" data-ctl="orange">' + ctl(o) + '</span></footer></article>' +
        head(t('fresh'), 'cat/veg') + plist(['banana', 'milk', 'cucumber', 'rotisserie', 'strawberries', 'pita']);
    },
    g() {
      const c = D.cats[dialIdx()];
      const n = D.cats.length;
      return '<div class="g-home"><header class="g-top">' + logo('g-logo') + '<b>Soussa</b>' +
        '<button type="button" class="g-ic" data-go="search" aria-label="' + t('searchTitle') + '">' + I.search + '</button>' + langBtn() + '</header>' +
        '<div class="g-title" id="gTitle">' + gTitle(c) + '</div>' +
        '<div class="g-stage" id="gStage">' + gStage(c) + '</div>' +
        '<div class="g-zone">' +
        '<button type="button" class="g-step g-prev" data-dial-step="-1" aria-label="' + t('prevSec') + '">' + I.back + '</button>' +
        '<button type="button" class="g-step g-next" data-dial-step="1" aria-label="' + t('nextSec') + '">' + I.next + '</button>' +
        '<i class="g-pin" aria-hidden="true"></i>' +
        '<div class="g-wheel" id="gWheel" style="--rot:' + dialRot(dialK) + 'deg">' + D.cats.map((cat, i) =>
          '<button type="button" class="g-seat' + (i === dialIdx() ? ' on' : '') + '" data-dial="' + i + '" data-dial-cat="' + cat.id + '" style="--a:' + (i * 360 / n * dialSign()) + 'deg" aria-label="' + esc(cat[lang()]) + '">' + pic(cat.img) + '</button>').join('') +
        '</div></div></div>';
    }
  };

  /* ---------- look G: the tray ----------
     The sections sit on a brass tray that turns like the one in the middle of a family table.
     dialK counts turns without wrapping, so going on from the last section keeps turning forward. */
  const dialIdx = () => ((dialK % D.cats.length) + D.cats.length) % D.cats.length;
  const dialSign = () => (lang() === 'ar' ? -1 : 1);
  const dialRot = (k) => -k * (360 / D.cats.length) * dialSign();
  function gTitle(c) {
    const word = c[lang() === 'ar' ? 'sar' : 'sen'];
    const count = D.products.filter((p) => p.cat === c.id).length;
    const size = Math.max(36, Math.min(68, Math.floor(318 / (Array.from(word).length * 0.45))));
    return '<h1 class="g-word" style="font-size:' + size + 'px">' + word + '</h1>' +
      '<button type="button" class="g-all" data-go="cat/' + c.id + '">' + t('seeAllN')(count) + '</button>';
  }
  function gStage(c) {
    const items = D.products.filter((p) => p.cat === c.id && !p.nopic).sort((a, b) => (b.pop || 0) - (a.pop || 0));
    const deco = items.slice(3, 5).map((p, i) => '<span class="g-deco g-d' + i + '" style="--d:' + (i + 3) + '" aria-hidden="true">' + pic(p.id) + '</span>').join('');
    return '<div class="g-set">' + deco + items.slice(0, 3).map((p, i) =>
      '<div class="g-fl g-f' + i + '" style="--d:' + i + '">' +
      '<button type="button" class="g-pic" data-open="' + p.id + '" aria-label="' + esc(nm(p)) + '">' + pic(p.id) +
      '<span class="g-price">' + lbp(p.usd) + ' <i>' + cur() + '</i></span></button>' +
      '<em class="g-name">' + nm(p) + '</em>' +
      '<span class="pc-ctl" data-ctl="' + p.id + '">' + ctl(p) + '</span></div>').join('') + '</div>';
  }
  /* Turn the tray to step k and redraw only what the turn changes. */
  function spin(k) {
    dialK = k;
    const wheel = document.getElementById('gWheel');
    if (!wheel) { return; }
    const c = D.cats[dialIdx()];
    app.style.setProperty('--cloth', c.tint);
    wheel.classList.remove('dragging');
    wheel.style.setProperty('--rot', dialRot(dialK) + 'deg');
    wheel.querySelectorAll('.g-seat').forEach((seat, i) => seat.classList.toggle('on', i === dialIdx()));
    document.getElementById('gTitle').innerHTML = gTitle(c);
    document.getElementById('gStage').innerHTML = gStage(c);
  }
  /* The picture of what was just added flies into the basket. */
  function fly(from) {
    if (S.look !== 'g' || tabEl.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    const holder = from.closest('.pc, .g-fl, .deal, .sheet');
    const src = holder && holder.querySelector('img');
    const cart = tabEl.querySelector('.is-cart');
    if (!src || !cart) { return; }
    const box = app.getBoundingClientRect();
    const a = src.getBoundingClientRect();
    const b = cart.getBoundingClientRect();
    const ghost = document.createElement('img');
    ghost.src = src.currentSrc || src.src;
    ghost.alt = '';
    ghost.className = 'g-ghost';
    ghost.style.cssText = 'left:' + (a.left - box.left) + 'px;top:' + (a.top - box.top) + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    app.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    ghost.animate([
      { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: 'translate(' + dx * 0.4 + 'px, ' + (dy * 0.2 - 46) + 'px) scale(.72) rotate(-12deg)', opacity: 1, offset: 0.42 },
      { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(.12) rotate(22deg)', opacity: 0.55 }
    ], { duration: 700, easing: 'cubic-bezier(.3, .6, .4, 1)' }).onfinish = () => {
      ghost.remove();
      const now = tabEl.querySelector('.is-cart');
      if (now) { now.classList.remove('hit'); void now.offsetWidth; now.classList.add('hit'); }
    };
  }

  /* ---------- the other screens ---------- */
  function vWelcome() {
    return '<div class="wel">' + logo('wel-logo') +
      '<h1><span lang="ar" dir="rtl">أهلا وسهلا</span><span lang="en" dir="ltr">Welcome</span></h1>' +
      '<p><span lang="ar" dir="rtl">اختيار اللغة</span><span lang="en" dir="ltr">Choose your language</span></p>' +
      '<div class="wel-btns"><button type="button" class="btn" data-pick-lang="ar" lang="ar" dir="rtl">العربية</button>' +
      '<button type="button" class="btn ghost" data-pick-lang="en" lang="en" dir="ltr">English</button></div>' +
      '<div class="wel-looks" dir="ltr" lang="en"><small>Prototype look</small><div class="lk-row">' + lookChips() + '</div></div></div>';
  }
  function vSections() { return bar(t('sections')) + cats('page'); }
  function vCat(id) {
    const c = CAT[id];
    let items = D.products.filter((p) => p.cat === id);
    const hasOffer = items.some((p) => p.was || p.deal);
    if (filter === 'offer') { items = items.filter((p) => p.was || p.deal); }
    const counter = id === 'meat' || id === 'chicken' ? 'butcherSub' : id === 'fish' ? 'fishSub' : '';
    return bar(c[lang()], { back: true, end: '<button type="button" class="ib" data-go="search" aria-label="' + t('searchTitle') + '">' + I.search + '</button>' }) +
      (counter ? '<p class="hint">' + I.knife + '<span>' + t(counter) + '</span></p>' : '') +
      (hasOffer ? '<div class="chips"><button type="button" class="chip" data-filter="all" aria-pressed="' + (filter === 'all') + '">' + t('all') + '</button>' +
        '<button type="button" class="chip" data-filter="offer" aria-pressed="' + (filter === 'offer') + '">' + t('onOffer') + '</button></div>' : '') +
      plist(items.map((p) => p.id));
  }
  function vOffers() {
    const k = P['choco-king'];
    return bar('Soussa Offer') + '<p class="lead">' + t('still') + '</p>' +
      '<section class="deal"><span class="deal-tag">Soussa Offer</span><h2>' + nm(k) + '</h2><p class="deal-big">295,000 <i>' + cur() + '</i></p>' +
      '<p class="deal-sub">' + t('sixFor') + '</p><span class="deal-ctl" data-ctl="choco-king">' + ctl(k) + '</span></section>' +
      '<div class="hd"><h2>' + t('weekOffers') + '</h2></div>' + plist(offerIds());
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
  }
  function results() {
    const q = norm(query);
    if (!q) { return '<div class="hd"><h2>' + t('popular') + '</h2></div>' + plist(D.products.filter((p) => p.pop).map((p) => p.id)); }
    const hits = D.products.filter((p) => norm(p.en).includes(q) || norm(p.ar).includes(q) || norm(CAT[p.cat].en).includes(q) || norm(CAT[p.cat].ar).includes(q));
    return hits.length ? plist(hits.map((p) => p.id)) : '<p class="none">' + t('searchNone') + '</p>';
  }
  function vSearch() {
    return '<header class="bar find">' + (stack.length ? '<button type="button" class="ib" data-back aria-label="' + t('back') + '">' + I.back + '</button>' : '') +
      '<label class="find-box">' + I.search + '<input id="q" type="search" data-field="q" value="' + esc(query) + '" placeholder="' + esc(t('search')) + '" aria-label="' + t('searchTitle') + '" autocomplete="off" enterkeyhint="search"></label></header>' +
      '<div id="results">' + results() + '</div>';
  }
  function vCart() {
    const ids = cartIds();
    if (!ids.length) {
      return bar(t('basketTitle')) + '<div class="empty"><span class="empty-ic">' + I.basket + '</span><h2>' + t('emptyBasket') + '</h2><p>' + t('emptySub') + '</p>' +
        '<button type="button" class="btn" data-tab="home">' + t('startShopping') + '</button>' +
        (S.last ? '<button type="button" class="btn ghost" data-usual>' + I.repeat + '<span>' + t('usual') + '</span></button>' : '') + '</div>';
    }
    return bar(t('basketTitle')) + '<ul class="lines">' + ids.map((id) => {
      const p = P[id];
      const line = S.cart[id];
      const extra = [optsText(p, line.opts), line.note ? esc(line.note) : ''].filter(Boolean).join(' · ');
      return '<li class="line"><span class="line-well" style="--tint:' + CAT[p.cat].tint + '">' + pic(id) + '</span>' +
        '<div class="line-txt"><button type="button" class="line-name" data-open="' + id + '">' + nm(p) + '</button>' +
        (extra ? '<small>' + extra + '</small>' : '') + '<span class="now"><b>' + lbp(p.usd * line.q) + '</b> <i>' + cur() + '</i></span></div>' +
        '<span class="pc-ctl" data-ctl="' + id + '">' + ctl(p) + '</span></li>';
    }).join('') + '</ul>' + totalBlock() + '<p class="fine">' + t('estNote') + '</p>' +
      '<div class="pad"><button type="button" class="btn" data-go="order">' + t('cont') + I.next + '</button></div>';
  }
  function whenLabel(k) { return t(k); }
  function message() {
    const pr = S.profile;
    const out = [t('msgNew') + ' · Soussa Fresh Market'];
    if (pr.name.trim()) { out.push(t('name') + ': ' + pr.name.trim()); }
    out.push(t('msgReceive') + ': ' + t(pr.mode) + ' · ' + whenLabel(pr.when));
    if (pr.mode === 'delivery' && pr.area.trim()) { out.push(t('msgAddress') + ': ' + pr.area.trim()); }
    out.push('');
    cartIds().forEach((id, i) => {
      const p = P[id];
      const line = S.cart[id];
      out.push((i + 1) + '. ' + nm(p) + ' · ' + qtyFull(p, line.q) + ' · ' + lbp(p.usd * line.q) + ' ' + cur());
      const cut = optsText(p, line.opts);
      if (cut) { out.push('   ' + cut); }
      if (line.note.trim()) { out.push('   ' + t('msgNote') + ': ' + line.note.trim()); }
    });
    out.push('');
    out.push(t('estTotal') + ': ' + lbp(cartUsd()) + ' ' + cur() + ' (' + usd(cartUsd()) + ')');
    out.push(t('pay') + ': ' + t(pr.mode === 'delivery' ? 'cod' : 'codPickup'));
    return out.join('\n');
  }
  function vOrder() {
    const pr = S.profile;
    const pick = (attr, key, on) => '<button type="button" class="chip" ' + attr + '="' + key + '" aria-pressed="' + on + '">' + t(key) + '</button>';
    return bar(t('orderTitle'), { back: true }) + '<div class="form">' +
      '<h2>' + t('receive') + '</h2><div class="seg2">' + pick('data-mode', 'delivery', pr.mode === 'delivery') + pick('data-mode', 'pickup', pr.mode === 'pickup') + '</div>' +
      '<h2>' + t('when') + '</h2><div class="chips wrap">' + ['asap', 't1', 't2', 't3'].map((k) => pick('data-when', k, pr.when === k)).join('') + '</div>' +
      '<label class="field" for="f-name"><span>' + t('name') + '</span><input id="f-name" type="text" data-field="name" value="' + esc(pr.name) + '" autocomplete="name"></label>' +
      (pr.mode === 'delivery' ? '<label class="field" for="f-area"><span>' + t('area') + '</span><textarea id="f-area" rows="2" data-field="area" placeholder="' + esc(t('areaPh')) + '" autocomplete="street-address">' + esc(pr.area) + '</textarea></label>' : '') +
      '<p class="payrow">' + I.cash + '<span><b>' + t('pay') + '</b><small>' + t(pr.mode === 'delivery' ? 'cod' : 'codPickup') + '</small></span></p></div>' +
      totalBlock() + '<p class="fine">' + t('estNote') + '</p>' +
      '<div class="foot"><a class="btn wa" id="waLink" data-send target="_blank" rel="noopener" href="' + WA + encodeURIComponent(message()) + '">' + I.chat + '<span>' + t('sendWa') + '</span></a></div>';
  }
  function vSent() {
    return '<div class="sent"><span class="sent-ic">' + I.check + '</span><h1>' + t('sentTitle') + '</h1><p>' + t('sentSub') + '</p>' +
      '<pre class="bubble" id="msg" dir="auto">' + esc(lastMsg) + '</pre>' +
      '<a class="btn wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(lastMsg) + '">' + I.chat + '<span>' + t('openWaAgain') + '</span></a>' +
      '<button type="button" class="btn ghost" data-copy>' + I.copy + '<span>' + t('copyMsg') + '</span></button>' +
      '<button type="button" class="btn ghost" data-tab="home">' + t('backHome') + '</button></div>';
  }
  function vMe() {
    const last = S.last ? Object.keys(S.last) : [];
    return bar(t('me')) + '<div class="me">' +
      '<section><h2>' + t('language') + '</h2><div class="seg2"><button type="button" class="chip" data-lang="ar" lang="ar" aria-pressed="' + (lang() === 'ar') + '">العربية</button>' +
      '<button type="button" class="chip" data-lang="en" lang="en" aria-pressed="' + (lang() === 'en') + '">English</button></div></section>' +
      '<section><h2>' + t('usual') + '</h2>' + (last.length
        ? '<div class="usual"><div class="usual-pics">' + last.slice(0, 5).map((id) => '<span style="--tint:' + CAT[P[id].cat].tint + '">' + pic(id) + '</span>').join('') + '</div>' +
          '<p>' + t('items')(last.length) + '</p><button type="button" class="btn" data-usual>' + I.repeat + '<span>' + t('orderAgain') + '</span></button></div>'
        : '<p class="fine flat">' + t('usualNone') + '</p>') + '</section>' +
      '<section><h2>' + t('details') + '</h2><label class="field" for="m-name"><span>' + t('name') + '</span><input id="m-name" type="text" data-field="name" value="' + esc(S.profile.name) + '" autocomplete="name"></label>' +
      '<label class="field" for="m-area"><span>' + t('area') + '</span><textarea id="m-area" rows="2" data-field="area" placeholder="' + esc(t('areaPh')) + '" autocomplete="street-address">' + esc(S.profile.area) + '</textarea></label></section>' +
      '<section><h2>' + t('help') + '</h2>' + helpRows() + '</section>' +
      '<section class="proto"><h2>' + t('look') + '</h2><div class="lk-row">' + lookChips() + '</div><p class="fine flat">' + t('about') + '</p>' +
      '<button type="button" class="btn ghost" data-restart>' + t('restart') + '</button></section></div>';
  }
  function helpRows() {
    return '<a class="rowlink" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(t('helpHi')) + '">' + I.chat + '<span><b>' + t('waMarket') + '</b></span>' + I.next + '</a>' +
      '<p class="rowlink off">' + I.phone + '<span><b>' + t('callMarket') + '</b><small>' + t('phoneSoon') + '</small></span></p>';
  }

  /* ---------- product sheet ---------- */
  function sheetHtml() {
    if (sheet.kind === 'help') {
      return '<div class="sh-grab" aria-hidden="true"></div><button type="button" class="ib sh-x" data-close aria-label="' + t('close') + '">' + I.x + '</button>' +
        '<div class="sh-body"><h2 id="sh-title">' + t('help') + '</h2>' + helpRows() + '</div>';
    }
    const p = P[sheet.id];
    const groups = CUTS[p.cut] || [];
    const steps = p.unit === 'kg' ? [0.5, 1, 1.5, 2, 3] : p.unit === 'kgm' ? [0.25, 0.5, 0.75, 1, 1.5, 2] : [];
    const note = p.cat === 'meat' || p.cat === 'chicken' ? ['noteMeat', 'notePhMeat'] : p.cat === 'fish' ? ['noteFish', 'notePhFish'] : ['noteAny', 'notePh'];
    return '<div class="sh-grab" aria-hidden="true"></div><button type="button" class="ib sh-x" data-close aria-label="' + t('close') + '">' + I.x + '</button>' +
      '<div class="sh-hero" style="--tint:' + CAT[p.cat].tint + '">' + pic(p.id) + (p.was ? '<i class="pc-off" dir="ltr">−' + off(p) + '%</i>' : '') + '</div>' +
      '<div class="sh-body"><h2 id="sh-title">' + nm(p) + '</h2>' +
      '<p class="sh-price"><span class="now"><b>' + lbp(p.usd) + '</b> <i>' + cur() + '</i></span>' + (p.was ? '<s>' + lbp(p.was) + '</s>' : '') +
      '<small>' + unitLabel(p) + ' · <span dir="ltr">' + usd(p.usd) + '</span></small></p>' +
      '<h3>' + t('howMuch') + '</h3>' +
      (steps.length ? '<div class="chips wrap">' + steps.map((v) => '<button type="button" class="chip" data-qty="' + v + '" aria-pressed="' + (sheet.q === v) + '">' + wt(v) + '</button>').join('') + '</div>' : '') +
      '<div class="sh-stp"><span class="stp big"><button type="button" data-sdec aria-label="' + t('less') + '">' + I.minus + '</button><b>' + qtyFull(p, sheet.q) + '</b>' +
      '<button type="button" data-sinc aria-label="' + t('more') + '">' + I.plus + '</button></span></div>' +
      groups.map((g) => '<h3>' + g[lang()] + '</h3><div class="chips wrap">' + g.o.map((o) =>
        '<button type="button" class="chip" data-opt="' + g.k + ':' + o[0] + '" aria-pressed="' + (sheet.opts[g.k] === o[0]) + '">' + o[lang() === 'ar' ? 2 : 1] + '</button>').join('') + '</div>').join('') +
      '<label class="field" for="sh-note"><span>' + t(note[0]) + '</span><textarea id="sh-note" rows="2" data-field="note" placeholder="' + esc(t(note[1])) + '">' + esc(sheet.note) + '</textarea></label></div>' +
      '<footer class="foot"><span class="foot-sum"><small>' + t('total') + '</small><b>' + lbp(p.usd * sheet.q) + ' <i>' + cur() + '</i></b></span>' +
      '<button type="button" class="btn" data-commit>' + t(qty(p.id) ? 'update' : 'addBasket') + '</button></footer>';
  }

  /* ---------- drawing ---------- */
  const app = document.getElementById('app');
  app.innerHTML = '<main class="view" id="view" tabindex="-1"></main><nav class="tab" id="tab"></nav>' +
    '<div class="scrim" id="scrim" data-close></div><section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-title" tabindex="-1"></section>' +
    '<p class="toast" id="toast" role="status" aria-live="polite"></p>';
  const view = document.getElementById('view');
  const tabEl = document.getElementById('tab');
  const sheetEl = document.getElementById('sheet');
  const scrim = document.getElementById('scrim');
  const toastEl = document.getElementById('toast');
  const fontLink = document.getElementById('lookFonts');

  function activeTab() {
    const tabs = LOOKS.find((l) => l.id === S.look).tabs;
    const base = route.split('/')[0];
    const want = base === 'cat' ? 'sections' : base;
    return tabs.includes(want) ? want : base === 'cat' ? 'home' : null;
  }
  function drawTab() {
    const look = LOOKS.find((l) => l.id === S.look);
    const hide = route === 'welcome' || route === 'order' || route === 'sent';
    tabEl.hidden = hide;
    app.classList.toggle('no-tab', hide);
    const on = activeTab();
    const count = cartIds().length;
    // where the sliding marker of look G sits
    tabEl.style.setProperty('--n', look.tabs.length);
    tabEl.style.setProperty('--i', Math.max(look.tabs.indexOf(on), 0));
    tabEl.classList.toggle('no-on', look.tabs.indexOf(on) < 0);
    tabEl.setAttribute('aria-label', t('nav'));
    tabEl.innerHTML = look.tabs.map((id) => '<button type="button" data-tab="' + id + '" class="' + (id === on ? 'on' : '') + (id === 'cart' ? ' is-cart' : '') + '"' + (id === on ? ' aria-current="page"' : '') + '>' +
      '<span class="ic">' + I[TAB_ICON[id]] + (id === 'cart' ? '<i class="badge" id="badge"' + (count ? '' : ' hidden') + '>' + count + '</i>' : '') + '</span>' +
      '<em>' + t(id === 'search' ? 'searchTitle' : id) + '</em></button>').join('');
  }
  function body() {
    if (route === 'welcome') { return vWelcome(); }
    if (route === 'home') { return '<div class="home">' + HOME[S.look]() + '</div>'; }
    if (route === 'sections') { return vSections(); }
    if (route.indexOf('cat/') === 0 && CAT[route.slice(4)]) { return vCat(route.slice(4)); }
    if (route === 'offers') { return vOffers(); }
    if (route === 'search') { return vSearch(); }
    if (route === 'cart') { return vCart(); }
    if (route === 'order') { return cartIds().length ? vOrder() : vCart(); }
    if (route === 'sent') { return vSent(); }
    if (route === 'me') { return vMe(); }
    route = 'home';
    return '<div class="home">' + HOME[S.look]() + '</div>';
  }
  function render(keepScroll) {
    const top = keepScroll === true ? view.scrollTop : (scrolls[route] || 0);
    app.setAttribute('data-look', S.look);
    app.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    app.setAttribute('lang', lang());
    app.setAttribute('data-route', route.split('/')[0]);
    app.scrollTop = 0;
    view.innerHTML = body();
    // look G: the page takes the colour of the section it shows, like a change of tablecloth
    app.style.setProperty('--cloth', route === 'home' ? D.cats[dialIdx()].tint : route.indexOf('cat/') === 0 && CAT[route.slice(4)] ? CAT[route.slice(4)].tint : '#fff3cf');
    drawTab();
    view.scrollTop = top;
    if (keepScroll !== true) {
      view.classList.remove('in-fwd', 'in-back', 'in-fade');
      void view.offsetWidth;
      view.classList.add('in-' + anim);
      if (route === 'search') {
        // The search bar on the home screen looks like a field, so arrive with the cursor in the real one.
        const box = document.getElementById('q');
        box.focus({ preventScroll: true });
        box.setSelectionRange(box.value.length, box.value.length);
      }
    }
    syncSide();
  }
  function go(next) {
    scrolls[route] = view.scrollTop;
    stack.push(route);
    route = next;
    scrolls[route] = 0;
    filter = 'all';
    anim = 'fwd';
    render();
  }
  function back() {
    route = stack.pop() || 'home';
    anim = 'back';
    render();
  }
  function toTab(id) {
    stack = [];
    scrolls[id] = 0;
    route = id;
    anim = 'fade';
    if (id === 'search') { query = ''; }
    render();
  }

  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('on');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => toastEl.classList.remove('on'), 1700);
  }
  function bump() {
    const badge = document.getElementById('badge');
    if (!badge) { return; }
    const count = cartIds().length;
    badge.textContent = String(count);
    badge.hidden = count === 0;
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
  }
  /* After a basket change: redraw only that product's controls. */
  function sync(id, focusAttr) {
    if (route === 'cart' || route === 'order') { render(true); } else {
      view.querySelectorAll('[data-ctl="' + id + '"]').forEach((slot) => {
        slot.innerHTML = ctl(P[id]);
        const card = slot.closest('.pc');
        if (card) { card.classList.toggle('has', qty(id) > 0); }
      });
    }
    bump();
    if (focusAttr) {
      const again = view.querySelector('[data-ctl="' + id + '"] [' + focusAttr + '], [data-ctl="' + id + '"] [data-add]');
      if (again) { again.focus({ preventScroll: true }); }
    }
  }
  function setQty(id, q, extra) {
    const value = Math.round(q * 100) / 100;
    if (value <= 0) { delete S.cart[id]; } else {
      S.cart[id] = Object.assign({ opts: defOpts(P[id]), note: '' }, S.cart[id] || {}, extra || {}, { q: value });
    }
    save();
  }

  function openSheet(next) {
    sheet = next;
    sheetEl.innerHTML = sheetHtml();
    sheetEl.scrollTop = 0;
    sheetEl.classList.add('fresh');
    app.classList.add('sheet-open');
    sheetEl.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet) { return; }
    sheet = null;
    app.classList.remove('sheet-open');
  }
  function redrawSheet() {
    const top = sheetEl.scrollTop;
    sheetEl.classList.remove('fresh');
    sheetEl.innerHTML = sheetHtml();
    sheetEl.scrollTop = top;
  }

  function setLang(next) {
    S.lang = next;
    save();
    render(true);
    if (sheet) { redrawSheet(); }
  }
  function setLook(id, quiet) {
    if (!LOOKS.some((l) => l.id === id)) { return; }
    S.look = id;
    save();
    fontLink.href = 'https://fonts.googleapis.com/css2?' + LOOKS.find((l) => l.id === id).fonts + '&display=swap';
    if (!quiet) {
      try { history.replaceState(null, '', '#look-' + id); } catch (e) { /* not allowed in this frame */ }
      if (!activeTab() && !['welcome', 'order', 'sent', 'search'].includes(route) && route.indexOf('cat/') !== 0) { route = 'home'; }
      render(true);
    }
  }
  function useUsual() {
    if (!S.last || !Object.keys(S.last).length) { toast(t('noUsual')); return; }
    Object.keys(S.last).forEach((id) => { S.cart[id] = JSON.parse(JSON.stringify(S.last[id])); });
    save();
    toast(t('usualAdded'));
    toTab('cart');
  }

  /* ---------- the controls beside the phone (wide screens) ---------- */
  const sideLooks = document.getElementById('sideLooks');
  sideLooks.innerHTML = LOOKS.map((l) => '<button type="button" data-set-look="' + l.id + '"><b>' + l.id.toUpperCase() + '</b><span>' + l.name + '</span></button>').join('');
  function syncSide() {
    document.querySelectorAll('.side [data-set-look]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-set-look') === S.look)));
    document.querySelectorAll('.side [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === S.lang)));
  }

  /* ---------- events ---------- */
  /* Each name below is an action on a control. None may also sit on #app or another wrapper:
     a tap anywhere inside would then count as that action and redraw the screen under the
     shopper's finger (the look's name on #app is data-look, its buttons are data-set-look). */
  const ATTRS = ['data-go', 'data-back', 'data-tab', 'data-open', 'data-add', 'data-inc', 'data-dec', 'data-lang', 'data-pick-lang', 'data-toggle-lang',
    'data-set-look', 'data-close', 'data-qty', 'data-sinc', 'data-sdec', 'data-opt', 'data-commit', 'data-mode', 'data-when', 'data-usual', 'data-help',
    'data-copy', 'data-restart', 'data-filter', 'data-send', 'data-like', 'data-dial', 'data-dial-step'];
  document.addEventListener('click', (event) => {
    const el = event.target.closest(ATTRS.map((a) => '[' + a + ']').join(','));
    if (!el) { return; }
    const has = (a) => el.hasAttribute(a);
    const val = (a) => el.getAttribute(a);

    if (has('data-add')) { const p = P[val('data-add')]; fly(el); setQty(p.id, firstOf(p)); sync(p.id, 'data-inc'); toast(t('added')); return; }
    if (has('data-dial')) {
      if (justDragged) { return; }
      const seat = Number(val('data-dial'));
      const n = D.cats.length;
      if (seat === dialIdx()) { go('cat/' + D.cats[seat].id); return; }
      spin(dialK + ((seat - dialIdx() + n + n / 2) % n) - n / 2);   // the shorter way round
      return;
    }
    if (has('data-dial-step')) { spin(dialK + Number(val('data-dial-step'))); return; }
    if (has('data-inc')) { const p = P[val('data-inc')]; setQty(p.id, qty(p.id) + stepOf(p)); sync(p.id, 'data-inc'); return; }
    if (has('data-dec')) { const p = P[val('data-dec')]; setQty(p.id, qty(p.id) - stepOf(p)); sync(p.id, 'data-dec'); return; }
    if (has('data-open')) {
      const p = P[val('data-open')];
      const line = S.cart[p.id];
      openSheet({ kind: 'product', id: p.id, q: line ? line.q : firstOf(p), opts: Object.assign(defOpts(p), line ? line.opts : {}), note: line ? line.note : '' });
      return;
    }
    if (has('data-close')) { closeSheet(); return; }
    if (has('data-qty')) { sheet.q = Number(val('data-qty')); redrawSheet(); return; }
    if (has('data-sinc')) { sheet.q = Math.round((sheet.q + stepOf(P[sheet.id])) * 100) / 100; redrawSheet(); return; }
    if (has('data-sdec')) { sheet.q = Math.max(stepOf(P[sheet.id]), Math.round((sheet.q - stepOf(P[sheet.id])) * 100) / 100); redrawSheet(); return; }
    if (has('data-opt')) { const pair = val('data-opt').split(':'); sheet.opts[pair[0]] = pair[1]; redrawSheet(); return; }
    if (has('data-commit')) {
      const id = sheet.id;
      setQty(id, sheet.q, { opts: sheet.opts, note: sheet.note });
      fly(el);
      closeSheet();
      sync(id);
      toast(t('added'));
      return;
    }
    if (has('data-help')) { openSheet({ kind: 'help' }); return; }
    if (has('data-go')) { go(val('data-go')); return; }
    if (has('data-back')) { back(); return; }
    if (has('data-tab')) { toTab(val('data-tab')); return; }
    if (has('data-pick-lang')) { S.lang = val('data-pick-lang'); save(); toTab('home'); return; }
    if (has('data-lang')) { if (route === 'welcome') { S.lang = val('data-lang'); save(); toTab('home'); } else { setLang(val('data-lang')); } return; }
    if (has('data-toggle-lang')) { setLang(lang() === 'en' ? 'ar' : 'en'); return; }
    if (has('data-set-look')) { setLook(val('data-set-look')); return; }
    if (has('data-filter')) { filter = val('data-filter'); render(true); return; }
    if (has('data-mode')) { S.profile.mode = val('data-mode'); save(); render(true); return; }
    if (has('data-when')) { S.profile.when = val('data-when'); save(); render(true); return; }
    if (has('data-usual')) { useUsual(); return; }
    if (has('data-like')) { el.classList.toggle('on'); return; }
    if (has('data-copy')) {
      const done = () => toast(t('copied'));
      try { navigator.clipboard.writeText(lastMsg).then(done, () => toast(t('copyFail'))); } catch (e) { toast(t('copyFail')); }
      return;
    }
    if (has('data-restart')) {
      const look = S.look;
      S = blank();
      S.look = look;
      save();
      stack = [];
      route = 'welcome';
      anim = 'fade';
      render();
      return;
    }
    if (has('data-send')) {
      // The link itself opens WhatsApp; the app then shows what was sent.
      lastMsg = message();
      setTimeout(() => {
        S.last = cleanCart(S.cart);
        S.cart = {};
        save();
        stack = [];
        route = 'sent';
        anim = 'fwd';
        render();
      }, 350);
    }
  });
  document.addEventListener('input', (event) => {
    const el = event.target;
    const field = el.getAttribute && el.getAttribute('data-field');
    if (!field) { return; }
    if (field === 'q') { query = el.value; document.getElementById('results').innerHTML = results(); return; }
    if (field === 'note') { if (sheet) { sheet.note = el.value; } return; }
    S.profile[field] = el.value;
    save();
    const link = document.getElementById('waLink');
    if (link) { link.href = WA + encodeURIComponent(message()); }
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && sheet) { closeSheet(); } });

  /* Look G. Where the finger went down: the next screen opens out from that point. */
  app.addEventListener('pointerdown', (event) => {
    const box = app.getBoundingClientRect();
    app.style.setProperty('--tx', (event.clientX - box.left) + 'px');
    app.style.setProperty('--ty', (event.clientY - box.top) + 'px');
    if (event.target.closest('.g-zone')) { drag = { x: event.clientX, moved: false, rot: dialRot(dialK) }; }
  }, true);
  /* Look G. Dragging sideways turns the tray; letting go settles it on the nearest section. */
  window.addEventListener('pointermove', (event) => {
    if (!drag) { return; }
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 7) { return; }
    const wheel = document.getElementById('gWheel');
    if (!wheel) { drag = null; return; }
    drag.moved = true;
    drag.rot = dialRot(dialK) + dx * 0.229;   // degrees per pixel at the rim: 180 / (pi * 250)
    wheel.classList.add('dragging');
    wheel.style.setProperty('--rot', drag.rot + 'deg');
  });
  const endDrag = () => {
    if (!drag) { return; }
    if (drag.moved) {
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 60);
      spin(Math.round(-drag.rot / (360 / D.cats.length) * dialSign()));
    }
    drag = null;
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  // A picture on the tray must not be picked up by the browser's own drag: that would cancel the turn.
  app.addEventListener('dragstart', (event) => { if (event.target.closest('.g-home')) { event.preventDefault(); } });
  window.addEventListener('hashchange', readHash);
  function readHash() {
    const hit = /^#look-([a-g])$/.exec(location.hash);
    if (hit && hit[1] !== S.look) { setLook(hit[1]); }
  }

  /* ---------- start ---------- */
  function start(kept) {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
    adopt(kept && kept.S ? kept.S : saved);
    const hit = /^#look-([a-g])$/.exec(location.hash);
    if (hit) { S.look = hit[1]; }
    setLook(S.look, true);
    route = S.lang ? ((kept && kept.route) || 'home') : 'welcome';
    stack = (kept && kept.stack) || [];
    lastMsg = (kept && kept.lastMsg) || '';
    if (route === 'sent' && !lastMsg) { route = 'home'; }
    render();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { hot.snapshot(() => ({ S: S, route: route, stack: stack, lastMsg: lastMsg })); }
  if (hot && hot.ready) { hot.ready(start); } else { start((hot && hot.data) || {}); }
}());
