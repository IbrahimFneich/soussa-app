/* Soussa Fresh Market app.
   One small state object, one render per screen, seven looks that share the
   same screens. The order leaves the app as a ready WhatsApp message, and
   everything the shopper builds (basket, details, orders, saved products)
   stays on her device. */
(function () {
  'use strict';

  const D = window.SOUSSA;
  const P = {};
  const CAT = {};
  const KEY = 'soussa-app-v1';
  /* The market's own facts come from config.js. Every one of them may be empty: without a number
     WhatsApp asks the shopper which chat to send to, and without areas the market confirms the fee. */
  const C = Object.assign({ demo: true, whatsapp: '', phone: '', instagram: '', minOrderUsd: 0, areas: [], hours: null }, window.SOUSSA_CONFIG || {});
  const WA = () => 'https://wa.me/' + String(C.whatsapp || '').replace(/\D/g, '') + '?text=';
  const ZONE = {};
  /* The catalogue and the market's settings can change while the app is open: the admin panel saves,
     live.js fetches, applyLive() below takes it in. So the look-up tables are built by one function. */
  function index() {
    [P, CAT, ZONE].forEach((map) => Object.keys(map).forEach((key) => { delete map[key]; }));
    D.products.forEach((p) => { P[p.id] = p; });
    D.cats.forEach((c) => { CAT[c.id] = c; });
    (C.areas || []).forEach((area) => { ZONE[area.id] = area; });
  }
  index();
  const KEEP_ORDERS = 30;
  /* A part of today can be chosen until this hour. Parts of the day, not clock hours: the market's
     hours are not known to the app, and the market confirms the time when it answers. */
  const PARTS = [['am', 10], ['pm', 14], ['eve', 18]];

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
      nav: 'Main', back: 'Back', close: 'Close', deliver: 'Next delivery', homeAddr: 'Home',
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
      orderAgain: 'Add all to the basket',
      noUsual: 'No past order yet',
      orderCut: 'Choose the cut', fromMarket: 'Fresh from the market, to your kitchen.',
      langName: 'العربية', langShort: 'ع', switchLang: 'Switch to Arabic', like: 'Save',
      basketTitle: 'Basket', emptyBasket: 'The basket is empty',
      emptySub: 'Add what you need, then send the order to the market on WhatsApp.', startShopping: 'Start shopping',
      estTotal: 'Estimated total', estNote: 'Weighed items can vary a little. The market confirms the final total.',
      cont: 'Continue', orderTitle: 'Order details', receive: 'How do you want it?', delivery: 'Delivery',
      pickup: 'Pick up at the market', when: 'When?', asap: 'As soon as possible',
      d0am: 'This morning', d0pm: 'This afternoon', d0eve: 'This evening',
      d1am: 'Tomorrow morning', d1pm: 'Tomorrow afternoon', d1eve: 'Tomorrow evening',
      closedNow: (hour) => 'The market is closed now. It prepares your order when it opens at ' + hour + '.',
      name: 'Name', phone: 'Phone (optional)', phonePh: '03 123 456',
      zone: 'Area', zonePick: 'Choose your area', address: 'Address', area: 'Area and address',
      areaPh: 'Street, building, floor', miss: 'If something is not available',
      m_call: 'Call me', m_swap: 'Replace it with something similar', m_skip: 'Leave it out',
      orderNote: 'Note for the order (optional)', orderNotePh: 'For example: ring the bell twice',
      pay: 'Payment', codShort: 'Cash on delivery', codPickShort: 'Cash at the market', p_lbp: 'In L.L', p_usd: 'In dollars',
      subtotal: 'Products', deliveryFee: 'Delivery', feeAsk: 'The market confirms the fee', free: 'Free',
      minNeed: (from, more) => 'Delivery starts from ' + from + ' L.L. Add ' + more + ' L.L more, or choose pick-up.',
      errName: 'Write your name', errPhone: 'This number looks too short', errZone: 'Choose your area',
      errAddr: 'Write the address for the delivery', fixFirst: 'Complete the marked fields first',
      sendWa: 'Send the order on WhatsApp',
      sentTitle: 'The order is ready in WhatsApp',
      sentSub: 'Press send there. The market replies to confirm the total and the time.',
      openWaAgain: 'Open WhatsApp again', copyMsg: 'Copy the message', copied: 'Copied', copyFail: 'Could not copy. Select the text instead.',
      backHome: 'Back to home', msgNew: 'New order', msgReceive: 'Receive', msgAddress: 'Address', msgNote: 'Note',
      msgPhone: 'Phone', msgMiss: 'If something is not available', msgOrderNote: 'Order note',
      orderNo: 'Order', orders: 'My orders', ordersNone: 'Orders you send appear here.', sentWa: 'Sent on WhatsApp',
      sendAgain: 'Send it again on WhatsApp', someGone: 'Added. Some products are no longer sold and were left out.',
      yourOrder: 'Your order', resultsFor: (q) => 'Results for “' + q + '”',
      outStock: 'Out of stock', goneNow: 'Some products are no longer available and left your basket.',
      adminLink: 'Market admin panel', adminSub: 'Demo: add products and change prices',
      saved: 'Saved', savedNone: 'Tap the heart on a product to keep it here.', unsave: 'Remove from saved',
      savedToast: 'Saved', unsavedToast: 'Removed from saved',
      recent: 'Recent searches', clear: 'Clear',
      install: 'Install the app', installSub: 'It opens like any app and keeps working without internet.',
      installBtn: 'Add to the home screen', installIos: 'In Safari, tap the Share button, then “Add to Home Screen”.',
      offline: 'No internet. The basket still works.',
      hoursTitle: 'Opening hours', hoursLine: (open, close) => 'Every day, ' + open + ' to ' + close,
      clearData: 'Delete my data from this device',
      clearTwice: 'Tap again to delete the basket, your details, orders and saved products',
      language: 'Language', details: 'Your details', help: 'Help', waMarket: 'WhatsApp the market',
      callMarket: 'Call the market', phoneSoon: 'Number to be added', look: 'Prototype look',
      about: 'This is a prototype with sample products and prices. The basket and your details stay on this device, and no order is sent until you press send in WhatsApp.',
      howMuch: 'How much?', noteMeat: 'Note for the butcher',
      noteAny: 'Note (optional)', notePh: 'For example: ripe, for salad', notePhMeat: 'For example: no fat, in two bags',
      total: 'Total', added: 'Added to the basket', items: (n) => (n === 1 ? '1 item' : n + ' items'),
      seeAllN: (n) => 'See all ' + n, prevSec: 'Previous section', nextSec: 'Next section',
      helpHi: 'Hello, I have a question about my order.'
    },
    ar: {
      nav: 'الرئيسية', back: 'رجوع', close: 'إغلاق', deliver: 'أقرب توصيل', homeAddr: 'البيت',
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
      orderAgain: 'إضافة الكل إلى السلّة',
      noUsual: 'لا يوجد طلب سابق بعد',
      orderCut: 'اختيار التقطيعة', fromMarket: 'من السوق… لمطبخك.',
      langName: 'English', langShort: 'EN', switchLang: 'التبديل إلى الإنكليزية', like: 'حفظ',
      basketTitle: 'السلّة', emptyBasket: 'السلّة فارغة',
      emptySub: 'أضيفوا الأغراض ثم أرسلوا الطلب إلى السوق عبر واتساب.', startShopping: 'بدء التسوّق',
      estTotal: 'المجموع التقريبي', estNote: 'وزن الأغراض الموزونة قد يختلف قليلاً. السوق يؤكّد المجموع النهائي.',
      cont: 'متابعة', orderTitle: 'تفاصيل الطلب', receive: 'طريقة الاستلام', delivery: 'توصيل',
      pickup: 'استلام من السوق', when: 'الوقت', asap: 'بأسرع وقت',
      d0am: 'اليوم صباحاً', d0pm: 'اليوم بعد الظهر', d0eve: 'اليوم مساءً',
      d1am: 'غداً صباحاً', d1pm: 'غداً بعد الظهر', d1eve: 'غداً مساءً',
      closedNow: (hour) => 'السوق مغلق الآن. يُحضَّر طلبكم عند الفتح الساعة ' + hour + '.',
      name: 'الاسم', phone: 'الهاتف (اختياري)', phonePh: '03 123 456',
      zone: 'المنطقة', zonePick: 'اختاروا المنطقة', address: 'العنوان', area: 'المنطقة والعنوان',
      areaPh: 'الشارع، البناية، الطابق', miss: 'إذا لم يتوفّر أحد الأغراض',
      m_call: 'اتصلوا بي', m_swap: 'استبدلوه بما يشبهه', m_skip: 'احذفوه من الطلب',
      orderNote: 'ملاحظة على الطلب (اختياري)', orderNotePh: 'مثلاً: اقرعوا الجرس مرّتين',
      pay: 'الدفع', codShort: 'نقداً عند التوصيل', codPickShort: 'نقداً في السوق', p_lbp: 'بالليرة', p_usd: 'بالدولار',
      subtotal: 'الأغراض', deliveryFee: 'التوصيل', feeAsk: 'السوق يؤكّد الكلفة', free: 'مجاناً',
      minNeed: (from, more) => 'التوصيل يبدأ من ' + from + ' ل.ل. أضيفوا أغراضاً بقيمة ' + more + ' ل.ل، أو اختاروا الاستلام من السوق.',
      errName: 'اكتبوا الاسم', errPhone: 'الرقم يبدو ناقصاً', errZone: 'اختاروا المنطقة',
      errAddr: 'اكتبوا عنوان التوصيل', fixFirst: 'أكملوا الحقول المعلَّمة أولاً',
      sendWa: 'إرسال الطلب عبر واتساب',
      sentTitle: 'الطلب جاهز على واتساب',
      sentSub: 'اضغطوا إرسال هناك. السوق يردّ لتأكيد المجموع والوقت.',
      openWaAgain: 'فتح واتساب من جديد', copyMsg: 'نسخ الرسالة', copied: 'تم النسخ', copyFail: 'تعذّر النسخ. حدّدوا النص يدوياً.',
      backHome: 'العودة إلى الرئيسية', msgNew: 'طلب جديد', msgReceive: 'الاستلام', msgAddress: 'العنوان', msgNote: 'ملاحظة',
      msgPhone: 'الهاتف', msgMiss: 'إذا لم يتوفّر أحد الأغراض', msgOrderNote: 'ملاحظة على الطلب',
      orderNo: 'طلب', orders: 'طلباتي', ordersNone: 'الطلبات التي ترسلونها تظهر هنا.', sentWa: 'أُرسل عبر واتساب',
      sendAgain: 'إرساله من جديد عبر واتساب', someGone: 'أُضيفت الأغراض. بعضها لم يعد يُباع فلم يُضَف.',
      yourOrder: 'طلبكم', resultsFor: (q) => 'نتائج البحث عن «' + q + '»',
      outStock: 'غير متوفر الآن', goneNow: 'بعض المنتجات لم تعد متوفرة وأُزيلت من السلة.',
      adminLink: 'لوحة إدارة المتجر', adminSub: 'نسخة تجريبية: إضافة منتجات وتغيير الأسعار',
      saved: 'المحفوظات', savedNone: 'اضغطوا على القلب في صفحة المنتج ليبقى هنا.', unsave: 'إزالة من المحفوظات',
      savedToast: 'تم الحفظ', unsavedToast: 'أُزيل من المحفوظات',
      recent: 'آخر ما بحثتم عنه', clear: 'مسح',
      install: 'تثبيت التطبيق', installSub: 'يفتح مثل أي تطبيق، ويعمل حتى بدون إنترنت.',
      installBtn: 'إضافة إلى الشاشة الرئيسية', installIos: 'في سفاري، اضغطوا زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».',
      offline: 'لا يوجد اتصال بالإنترنت. السلّة ما زالت تعمل.',
      hoursTitle: 'ساعات العمل', hoursLine: (open, close) => 'كل يوم، من ' + open + ' إلى ' + close,
      clearData: 'حذف بياناتي من هذا الجهاز',
      clearTwice: 'اضغطوا مرة ثانية لحذف السلّة والبيانات والطلبات والمحفوظات',
      language: 'اللغة', details: 'البيانات', help: 'مساعدة', waMarket: 'واتساب السوق',
      callMarket: 'اتصال بالسوق', phoneSoon: 'الرقم يُضاف لاحقاً', look: 'شكل النموذج',
      about: 'هذا نموذج تجريبي بمنتجات وأسعار للعرض فقط. السلّة والبيانات تبقى على هذا الجهاز، ولا يُرسل أي طلب قبل الضغط على إرسال في واتساب.',
      howMuch: 'الكمية', noteMeat: 'ملاحظة للملحّم',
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
    return { lang: null, look: 'a', view: '', cart: {}, orders: [], fav: {}, recent: [], seq: 0, note: '',
      profile: { name: '', phone: '', area: '', zone: '', mode: 'delivery', when: 'asap', miss: 'call', pay: 'lbp' } };
  }
  let S = blank();
  let route = 'welcome';
  let stack = [];
  let anim = 'fade';
  let filter = 'all';
  let query = '';
  let sheet = null; // { kind: 'product' | 'help', id, q, opts, note }
  let lastMsg = '';
  let showErr = false;    // the order screen marks what is missing only after a first try to send
  let hist = 0;           // entries this app has added to the browser's history and not left yet
  let moves = 0;          // counts every change of screen and every answer from the browser's history
  let installEvent = null;
  let dialK = 0;      // look G: how far the tray has been turned
  let drag = null;    // look G: a turn of the tray in progress
  let justDragged = false;
  const scrolls = {};
  /* Wide screens. From 1000 px the shop is laid out for a desktop: a top bar in place of the tab bar, a home
     of its own, the basket as a drawer. The strip above the shop can switch back to the phone in its frame. */
  const wideMq = matchMedia('(min-width: 1000px)');
  let wide = false;

  function cleanCart(cart) {
    const out = {};
    Object.keys(cart || {}).forEach((id) => {
      const line = cart[id];
      if (P[id] && !P[id].out && line && line.q > 0) { out[id] = { q: Number(line.q), opts: line.opts || {}, note: String(line.note || '') }; }
    });
    return out;
  }
  function adopt(saved) {
    const kept = saved || {};
    S = Object.assign(blank(), kept);
    S.profile = Object.assign(blank().profile, kept.profile || {});
    Object.keys(S.profile).forEach((key) => { S.profile[key] = String(S.profile[key] == null ? '' : S.profile[key]); });
    S.cart = cleanCart(S.cart);
    S.orders = (Array.isArray(kept.orders) ? kept.orders : []).filter((order) => order && order.lines).slice(0, KEEP_ORDERS);
    // the first version of the prototype kept one "last order" with no number
    const old = kept.last ? cleanCart(kept.last) : {};
    if (!S.orders.length && Object.keys(old).length) { S.orders = [{ n: '', at: 0, lines: old, usd: sumUsd(old), msg: '' }]; }
    delete S.last;
    S.fav = kept.fav && typeof kept.fav === 'object' ? kept.fav : {};
    S.recent = Array.isArray(kept.recent) ? kept.recent.slice(0, 6).map(String) : [];
    S.seq = Number(S.seq) || 0;
    S.note = String(S.note || '');
    if (!ZONE[S.profile.zone]) { S.profile.zone = ''; }
    if (S.profile.mode !== 'pickup') { S.profile.mode = 'delivery'; }
    if (!['call', 'swap', 'skip'].includes(S.profile.miss)) { S.profile.miss = 'call'; }
    if (S.profile.pay !== 'usd') { S.profile.pay = 'lbp'; }
    if (!LOOKS.some((l) => l.id === S.look)) { S.look = 'a'; }
    if (S.lang !== 'ar' && S.lang !== 'en') { S.lang = null; }
    if (S.view !== 'phone') { S.view = ''; }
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
  /* Prices are kept in dollars and shown in L.L, rounded to the nearest 1,000. Each line is rounded by
     itself and the sums add up the rounded lines, so the numbers on screen always add up exactly. */
  const lbpOf = (usd) => Math.round(usd * D.rate / 1000) * 1000;
  const fmt = (amount) => amount.toLocaleString('en-US');
  const lbp = (usd) => fmt(lbpOf(usd));
  const cur = () => (lang() === 'ar' ? 'ل.ل' : 'L.L');
  const usd = (v) => '$' + v.toFixed(2);
  const off = (p) => Math.round((p.was - p.usd) / p.was * 100);
  const qty = (id) => (S.cart[id] ? S.cart[id].q : 0);
  const cartIds = () => Object.keys(S.cart);
  function sumUsd(lines) { return Object.keys(lines).reduce((sum, id) => sum + (P[id] ? P[id].usd * lines[id].q : 0), 0); }
  const cartUsd = () => sumUsd(S.cart);
  const cartLbp = () => cartIds().reduce((sum, id) => sum + lbpOf(P[id].usd * S.cart[id].q), 0);
  /* Delivery: the fee is known only when the market listed its areas; otherwise it confirms it. */
  const zone = () => (S.profile.mode === 'delivery' && ZONE[S.profile.zone]) || null;
  const feeUsd = () => (zone() ? Number(zone().feeUsd) || 0 : null);
  const totalUsd = () => cartUsd() + (feeUsd() || 0);
  const totalLbp = () => cartLbp() + lbpOf(feeUsd() || 0);
  const shortBy = () => (S.profile.mode === 'delivery' && C.minOrderUsd > cartUsd() ? C.minOrderUsd - cartUsd() : 0);

  /* The times on offer, from the clock: what is left of today, then tomorrow. */
  function slots() {
    const hour = new Date().getHours();
    return ['asap'].concat(PARTS.filter((part) => hour < part[1]).map((part) => 'd0' + part[0]), PARTS.map((part) => 'd1' + part[0]));
  }
  const whenKey = () => (slots().includes(S.profile.when) ? S.profile.when : 'asap');
  const nextSlot = () => slots()[1];
  const clock = (hours) => Math.floor(hours) + ':' + String(Math.round((hours % 1) * 60)).padStart(2, '0');
  /* The opening hour to wait for, or '' when the market is open or its hours are not set. */
  function closedUntil() {
    if (!C.hours) { return ''; }
    const now = new Date().getHours() + new Date().getMinutes() / 60;
    return now >= C.hours.open && now < C.hours.close ? '' : clock(C.hours.open);
  }
  /* What still stops the order from being sent: field name -> the word for its message. */
  function problems() {
    const pr = S.profile;
    const bad = {};
    if (pr.name.trim().length < 2) { bad.name = 'errName'; }
    if (pr.phone.trim() && pr.phone.replace(/\D/g, '').length < 7) { bad.phone = 'errPhone'; }
    if (pr.mode === 'delivery') {
      if (C.areas.length && !zone()) { bad.zone = 'errZone'; }
      if (pr.area.trim().length < 4) { bad.area = 'errAddr'; }
    }
    return bad;
  }
  function orderNo(seq) {
    const now = new Date();
    return 'S' + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') + '-' + seq;
  }
  function dayText(at) {
    return at ? new Date(at).toLocaleDateString(lang() === 'ar' ? 'ar-LB-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }) : '';
  }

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
    copy: svg('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>'),
    list: svg('<path d="M6.5 3.5h11v17l-2.7-1.8-2.8 1.8-2.8-1.8-2.7 1.8Z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>'),
    cam: svg('<rect x="3.8" y="3.8" width="16.4" height="16.4" rx="4.6"/><circle cx="12" cy="12" r="3.8"/><circle cx="16.9" cy="7.1" r=".6"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    down: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>')
  };

  function pic(id, cls) {
    const p = P[id];
    if (p && p.nopic) { return '<span class="nopic ' + (cls || '') + '">' + I.tag + '</span>'; }
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + (p && p.pic ? p.pic : 'img/p/' + id + '.webp') + '" alt="" width="440" height="440" loading="lazy" decoding="async">';
  }
  const logo = (cls) => '<img class="' + cls + '" src="img/brand/logo-instagram.jpg" alt="Soussa Fresh Market" width="150" height="150">';

  /* ---------- shared pieces ---------- */
  function ctl(p) {
    if (p.out) { return '<span class="out">' + t('outStock') + '</span>'; }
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
  const plist = (ids, cls) => '<div class="plist ' + (cls || '') + '">' + ids.filter((id) => P[id]).map((id, i) => pc(P[id], i)).join('') + '</div>';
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
  const favBtn = (id, cls) => '<button type="button" class="' + cls + (S.fav[id] ? ' on' : '') + '" data-fav="' + id + '" aria-pressed="' + !!S.fav[id] + '" aria-label="' + t(S.fav[id] ? 'unsave' : 'like') + '">' + I.heart + '</button>';
  const lookChips = () => LOOKS.map((l) => '<button type="button" class="lk" data-set-look="' + l.id + '" aria-pressed="' + (l.id === S.look) + '" aria-label="' + l.name + '">' + l.id.toUpperCase() + '</button>').join('');
  function totalBlock() {
    const total = cartUsd();
    return '<div class="tot"><span>' + t('estTotal') + '<small>' + t('items')(cartIds().length) + '</small></span>' +
      '<b>' + fmt(cartLbp()) + ' <i>' + cur() + '</i><small dir="ltr">' + usd(total) + '</small></b></div>';
  }

  /* ---------- home, one per look ---------- */
  const offerIds = () => D.products.filter((p) => p.was).map((p) => p.id);
  /* The home screens name their favourite products, but the market can hide or remove any of them in the
     admin panel. So every name is only a wish: a missing one gives way to the next product that fits. */
  const star = (id, catId) => P[id] || D.products.find((p) => p.cat === catId && !p.nopic) || D.products.find((p) => p.was) || D.products[0];
  const hero = () => D.products.find((p) => p.deal) || D.products.find((p) => p.was) || D.products[0];
  const heroSub = () => (hero().id === 'choco-king' ? t('sixFor') : unitLabel(hero()));
  // A titled row of products. Names that are gone are filled from the same section, most ordered first.
  function rail(title, catId, ids, cls) {
    const got = ids.filter((id) => P[id]);
    D.products.filter((p) => p.cat === catId && !got.includes(p.id)).sort((a, b) => (b.pop || 0) - (a.pop || 0))
      .slice(0, ids.length - got.length).forEach((p) => got.push(p.id));
    if (!got.length) { return ''; }
    return (CAT[catId] ? head(title, 'cat/' + catId) : '<div class="hd"><h2>' + title + '</h2></div>') + plist(got, cls);
  }
  const HOME = {
    a() {
      const tom = star('tomatoes', 'veg');
      return '<header class="h-top">' + logo('h-logo') + '<div class="h-slot"><small>' + t('deliver') + '</small><b>' + t(nextSlot()) + '</b></div>' + langBtn() + '</header>' +
        '<h1 class="a-hello"><small>' + t('hello') + '</small>' + t('cooking') + '</h1>' + searchBtn() +
        '<section class="a-offer"><span class="a-tag">Soussa Offer</span><h2>' + nm(tom) + '<span class="a-big"><b>' + lbp(tom.usd) + '</b> <i>' + cur() + '</i></span><small>' + unitLabel(tom) + ' · ' + t('until') + '</small></h2>' +
        '<button type="button" class="a-cta" data-tab="offers">' + t('shopOffers') + '</button>' + pic(tom.id, 'a-offer-img') + '</section>' +
        head(t('sections'), 'sections', true) + cats('home') +
        rail(t('fresh'), 'veg', ['tomatoes', 'cucumber', 'parsley', 'strawberries', 'pita', 'milk'], 'rail') +
        rail(t('butcher'), 'meat', ['minced-beef', 'chicken-breast', 'kafta', 'mixed-grill'], 'rail');
    },
    b() {
      return '<header class="b-top">' + logo('b-logo') + '<div class="b-name"><b>Soussa</b><small>Fresh Market</small></div>' +
        '<button type="button" class="b-find" data-go="search" aria-label="' + t('searchTitle') + '">' + I.search + '</button>' + langBtn() + '</header>' +
        '<p class="b-ticker">' + t('still') + '</p>' +
        '<section class="b-hero"><span class="b-stamp">Soussa Offer</span><p class="b-what">' + nm(hero()) + '</p>' +
        '<p class="b-big">' + lbp(hero().usd) + ' <i>' + cur() + '</i></p><p class="b-sub">' + heroSub() + '</p>' +
        '<span class="b-heroctl" data-ctl="' + hero().id + '">' + ctl(hero()) + '</span></section>' +
        cats('home') + head(t('weekOffers'), 'offers', true) + plist(offerIds().concat(['pita']));
    },
    c() {
      const m = star('minced-beef', 'meat');
      return '<header class="c-top">' + logo('c-logo') + '<div class="c-name"><b>Soussa</b><span>Fresh Market</span></div>' + langBtn() + '</header>' +
        '<p class="c-strip"><span>' + t('deliver') + '</span><b>' + t(nextSlot()) + '</b><span>' + t('homeAddr') + '</span></p>' + searchBtn() + cats('home') +
        '<section class="c-label"><header><span>' + t('butcher') + '</span><span>Soussa Fresh Market</span></header>' +
        '<div class="c-lb">' + pic(m.id) + '<div><h3>' + nm(m) + '</h3><p class="c-calc"><span>0.500 ' + t('kgShort') + '</span><span>×</span><span>' + lbp(m.usd) + '</span></p>' +
        '<p class="c-total"><b>' + lbp(m.usd / 2) + '</b> <i>' + cur() + '</i></p></div></div><div class="c-bars" aria-hidden="true"></div>' +
        '<button type="button" class="c-cta" data-open="' + m.id + '">' + I.knife + '<span>' + t('orderCut') + '</span></button></section>' +
        rail(t('fresh'), 'veg', ['tomatoes', 'cucumber', 'parsley', 'eggs', 'pita', 'olive-oil']);
    },
    d() {
      const tom = star('tomatoes', 'veg');
      return '<header class="d-top"><span class="d-pin">' + I.pin + '<span>' + t('deliver') + ' · ' + t(nextSlot()) + '</span></span>' + langBtn() + '</header>' +
        '<h1 class="d-h1">' + t('fromMarket') + '</h1>' + searchBtn() +
        '<section class="d-arch"><p class="d-eye">' + t('weekOffers') + '</p><h2>' + nm(tom) + '<span><b>' + lbp(tom.usd) + '</b> <i>' + cur() + '</i></span></h2>' +
        '<button type="button" class="d-cta" data-tab="offers">' + t('shopOffers') + '</button>' +
        '<div class="d-veg">' + pic('parsley', 'v1') + pic('tomatoes', 'v2') + pic('lemon', 'v3') + '</div></section>' +
        head(t('sections'), 'sections', true) + cats('home') +
        rail(t('fresh'), 'fruit', ['strawberries', 'lemon', 'mint', 'figs']) +
        rail(t('butcher'), 'meat', ['minced-beef', 'lamb-chops']);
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
      const o = star('orange', 'fruit');
      return '<header class="f-top">' + logo('f-logo') + '<b>soussafreshmarket</b>' + langBtn() + '</header>' + cats('home') +
        '<article class="f-post"><header>' + logo('f-av') + '<div><b>Soussa Fresh Market</b><small>Soussa Offer · ' + t('until') + '</small></div></header>' +
        '<button type="button" class="f-media" data-open="' + o.id + '" aria-label="' + esc(nm(o)) + '">' + pic(o.id, 'f-m1') +
        '<span class="f-cap"><span>' + nm(o) + '</span><span>' + lbp(o.usd) + ' ' + cur() + '</span></span></button>' +
        '<footer>' + favBtn(o.id, 'f-like') +
        '<span class="f-buy" data-ctl="' + o.id + '">' + ctl(o) + '</span></footer></article>' +
        rail(t('fresh'), 'veg', ['banana', 'milk', 'cucumber', 'rotisserie', 'strawberries', 'pita']);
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
  /* The home of the desktop layout, the same in every look: the sections in one row, the offer, then rows of products. */
  function homeWide() {
    const tom = star('tomatoes', 'veg');
    const minis = offerIds().filter((id) => id !== tom.id && !P[id].nopic).slice(0, 2);
    return '<div class="dhome"><nav class="dstrip" aria-label="' + t('sections') + '">' + D.cats.map((c) =>
      '<button type="button" class="dst" data-go="cat/' + c.id + '" style="--tint:' + c.tint + '"><span class="dst-w">' + pic(c.img) + '</span><em>' + c[lang()] + '</em></button>').join('') + '</nav>' +
      '<div class="dhero"><section class="deal doffer"><span class="deal-tag">Soussa Offer</span><h2>' + nm(tom) + '</h2><p class="deal-big">' + lbp(tom.usd) + ' <i>' + cur() + '</i></p>' +
      '<p class="deal-sub">' + unitLabel(tom) + ' · ' + t('until') + '</p><button type="button" class="btn" data-tab="offers">' + t('shopOffers') + '</button>' + pic(tom.id, 'doffer-img') + '</section>' +
      plist(minis, 'dmini') + '</div>' +
      rail(t('fresh'), 'veg', ['tomatoes', 'cucumber', 'parsley', 'strawberries', 'pita', 'milk'], 'dgrid') +
      rail(t('butcher'), 'meat', ['minced-beef', 'chicken-breast', 'kafta', 'mixed-grill', 'steak', 'lamb-chops'], 'dgrid') +
      (CAT.fruit ? rail(CAT.fruit[lang()], 'fruit', ['orange', 'banana', 'apples', 'watermelon', 'grapes', 'mango'], 'dgrid') : '') + '</div>';
  }
  const home = () => (wide ? homeWide() : '<div class="home">' + HOME[S.look]() + '</div>');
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
    const target = () => (wide ? topEl.querySelector('.dbag') : tabEl.querySelector('.is-cart'));
    if (S.look !== 'g' || (wide ? topEl.hidden : tabEl.hidden) || matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    const holder = from.closest('.pc, .g-fl, .deal, .sheet');
    const src = holder && holder.querySelector('img');
    const cart = target();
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
      const now = target();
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
    const k = hero();
    return bar('Soussa Offer') + '<p class="lead">' + t('still') + '</p>' +
      '<section class="deal"><span class="deal-tag">Soussa Offer</span><h2>' + nm(k) + '</h2><p class="deal-big">' + lbp(k.usd) + ' <i>' + cur() + '</i></p>' +
      '<p class="deal-sub">' + heroSub() + '</p><span class="deal-ctl" data-ctl="' + k.id + '">' + ctl(k) + '</span></section>' +
      '<div class="hd"><h2>' + t('weekOffers') + '</h2></div>' + plist(offerIds());
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
  }
  function results() {
    const words = norm(query).split(/\s+/).filter(Boolean);
    if (!words.length) {
      return (S.recent.length ? '<div class="hd"><h2>' + t('recent') + '</h2><button type="button" data-clear-recent>' + t('clear') + '</button></div>' +
        '<div class="chips">' + S.recent.map((text) => '<button type="button" class="chip" data-recent="' + esc(text) + '">' + esc(text) + '</button>').join('') + '</div>' : '') +
        '<div class="hd"><h2>' + t('popular') + '</h2></div>' + plist(D.products.filter((p) => p.pop).map((p) => p.id));
    }
    // every word typed must be found, in the product's name or its section's, in either language
    const hits = D.products.filter((p) => {
      const hay = norm(p.en + ' ' + p.ar + ' ' + CAT[p.cat].en + ' ' + CAT[p.cat].ar);
      return words.every((word) => hay.includes(word));
    });
    return (wide ? '<div class="hd"><h2>' + t('resultsFor')(esc(query.trim())) + '</h2></div>' : '') +
      (hits.length ? plist(hits.map((p) => p.id)) : '<p class="none">' + t('searchNone') + '</p>');
  }
  /* A search is worth remembering once it led to a product. */
  function remember() {
    const text = query.trim();
    if (route !== 'search' || text.length < 2) { return; }
    S.recent = [text].concat(S.recent.filter((old) => norm(old) !== norm(text))).slice(0, 6);
    save();
  }
  function vSearch() {
    if (wide) { return '<div id="results">' + results() + '</div>'; }   // the box is in the top bar
    return '<header class="bar find">' + (stack.length ? '<button type="button" class="ib" data-back aria-label="' + t('back') + '">' + I.back + '</button>' : '') +
      '<label class="find-box">' + I.search + '<input id="q" type="search" data-field="q" value="' + esc(query) + '" placeholder="' + esc(t('search')) + '" aria-label="' + t('searchTitle') + '" autocomplete="off" enterkeyhint="search"></label></header>' +
      '<div id="results">' + results() + '</div>';
  }
  function vCart(drawer) {
    const ids = cartIds();
    const title = drawer ? '<header class="bar"><h1 id="sh-title">' + t('basketTitle') + '</h1></header>' : bar(t('basketTitle'));
    if (!ids.length) {
      return title + '<div class="empty"><span class="empty-ic">' + I.basket + '</span><h2>' + t('emptyBasket') + '</h2><p>' + t('emptySub') + '</p>' +
        '<button type="button" class="btn" data-tab="home">' + t('startShopping') + '</button>' +
        (S.orders.length ? '<button type="button" class="btn ghost" data-usual>' + I.repeat + '<span>' + t('usual') + '</span></button>' : '') + '</div>';
    }
    return title + '<ul class="lines">' + ids.map((id) => {
      const p = P[id];
      const line = S.cart[id];
      const extra = [optsText(p, line.opts), line.note ? esc(line.note) : ''].filter(Boolean).join(' · ');
      return '<li class="line"><span class="line-well" style="--tint:' + CAT[p.cat].tint + '">' + pic(id) + '</span>' +
        '<div class="line-txt"><button type="button" class="line-name" data-open="' + id + '">' + nm(p) + '</button>' +
        (extra ? '<small>' + extra + '</small>' : '') + '<span class="now"><b>' + lbp(p.usd * line.q) + '</b> <i>' + cur() + '</i></span></div>' +
        '<span class="pc-ctl" data-ctl="' + id + '">' + ctl(p) + '</span></li>';
    }).join('') + '</ul>' + totalBlock() + (shortBy() > 0 ? minHint() : '') + '<p class="fine">' + t('estNote') + '</p>' +
      '<div class="pad"><button type="button" class="btn" data-go="order">' + t('cont') + I.next + '</button></div>';
  }
  function message(number) {
    const pr = S.profile;
    const delivery = pr.mode === 'delivery';
    const out = [t('msgNew') + ' ' + number + ' · Soussa Fresh Market', t('name') + ': ' + pr.name.trim()];
    // In an Arabic line, groups of digits with spaces between them are shown in reverse order
    // ("456 123 03"). The two marks keep the number in the order it was typed.
    if (pr.phone.trim()) { out.push(t('msgPhone') + ': ' + (lang() === 'ar' ? '\u2066' + pr.phone.trim() + '\u2069' : pr.phone.trim())); }
    out.push(t('msgReceive') + ': ' + t(pr.mode) + ' · ' + t(whenKey()));
    if (delivery) {
      if (zone()) { out.push(t('zone') + ': ' + zone()[lang()]); }
      out.push(t('msgAddress') + ': ' + pr.area.trim());
    }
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
    if (delivery) {
      out.push(t('subtotal') + ': ' + fmt(cartLbp()) + ' ' + cur());
      out.push(t('deliveryFee') + ': ' + (feeUsd() === null ? t('feeAsk') : feeUsd() ? lbp(feeUsd()) + ' ' + cur() : t('free')));
    }
    out.push(t('estTotal') + ': ' + fmt(totalLbp()) + ' ' + cur() + ' (' + usd(totalUsd()) + ')');
    out.push(t('pay') + ': ' + t(delivery ? 'codShort' : 'codPickShort') + ' · ' + t('p_' + pr.pay));
    out.push(t('msgMiss') + ': ' + t('m_' + pr.miss));
    if (S.note.trim()) { out.push(t('msgOrderNote') + ': ' + S.note.trim()); }
    return out.join('\n');
  }
  /* A labelled box with room for its own message. The message shows on the order screen only,
     and only after a first try to send. */
  function field(id, key, label, control) {
    const err = showErr && route === 'order' ? problems()[key] : '';
    return '<label class="field' + (err ? ' bad' : '') + '" for="' + id + '"><span>' + label + '</span>' + control +
      '<small class="err"' + (err ? '' : ' hidden') + '>' + (err ? t(err) : '') + '</small></label>';
  }
  /* Name, phone, area and address: the same boxes on the order screen (f) and in Account (m). */
  function detailFields(prefix, withAddress) {
    const pr = S.profile;
    return field(prefix + '-name', 'name', t('name'), '<input id="' + prefix + '-name" type="text" data-field="name" value="' + esc(pr.name) + '" autocomplete="name">') +
      field(prefix + '-phone', 'phone', t('phone'), '<input id="' + prefix + '-phone" type="tel" inputmode="tel" dir="ltr" data-field="phone" value="' + esc(pr.phone) + '" placeholder="' + esc(t('phonePh')) + '" autocomplete="tel">') +
      (withAddress ? (C.areas.length ? field(prefix + '-zone', 'zone', t('zone'), '<select id="' + prefix + '-zone" data-field="zone"><option value="">' + t('zonePick') + '</option>' +
        C.areas.map((area) => '<option value="' + esc(area.id) + '"' + (pr.zone === area.id ? ' selected' : '') + '>' + esc(area[lang()]) + ' · ' + (Number(area.feeUsd) ? lbp(Number(area.feeUsd)) + ' ' + cur() : t('free')) + '</option>').join('') + '</select>') : '') +
        field(prefix + '-area', 'area', t(C.areas.length ? 'address' : 'area'), '<textarea id="' + prefix + '-area" rows="2" data-field="area" placeholder="' + esc(t('areaPh')) + '" autocomplete="street-address">' + esc(pr.area) + '</textarea>') : '');
  }
  const minHint = () => '<p class="hint warn">' + I.basket + '<span>' + t('minNeed')(lbp(C.minOrderUsd), lbp(shortBy())) + '</span></p>';
  function sumBlock() {
    const fee = feeUsd();
    const amount = (value) => '<b>' + fmt(value) + ' <i>' + cur() + '</i></b>';
    return '<div class="tot sum"><p><span>' + t('subtotal') + ' · ' + t('items')(cartIds().length) + '</span>' + amount(cartLbp()) + '</p>' +
      (S.profile.mode === 'delivery' ? '<p><span>' + t('deliveryFee') + '</span>' + (fee === null ? '<em>' + t(C.areas.length ? 'zonePick' : 'feeAsk') + '</em>' : fee ? amount(lbpOf(fee)) : '<b>' + t('free') + '</b>') + '</p>' : '') +
      '<p class="sum-total"><span>' + t('estTotal') + '</span><b>' + fmt(totalLbp()) + ' <i>' + cur() + '</i><small dir="ltr">' + usd(totalUsd()) + '</small></b></p></div>';
  }
  function vOrder() {
    const pr = S.profile;
    const pick = (attr, key, on, label) => '<button type="button" class="chip" ' + attr + '="' + key + '" aria-pressed="' + on + '">' + (label || t(key)) + '</button>';
    const closed = closedUntil();
    const form = '<div class="form">' +
      '<h2>' + t('receive') + '</h2><div class="seg2">' + pick('data-mode', 'delivery', pr.mode === 'delivery') + pick('data-mode', 'pickup', pr.mode === 'pickup') + '</div>' +
      (shortBy() > 0 ? minHint() : '') +
      '<h2>' + t('when') + '</h2><div class="chips wrap">' + slots().map((key) => pick('data-when', key, whenKey() === key)).join('') + '</div>' +
      (closed ? '<p class="fine flat">' + t('closedNow')(closed) + '</p>' : '') +
      '<h2>' + t('details') + '</h2>' + detailFields('f', pr.mode === 'delivery') +
      '<h2>' + t('miss') + '</h2><div class="chips wrap">' + ['call', 'swap', 'skip'].map((key) => pick('data-miss', key, pr.miss === key, t('m_' + key))).join('') + '</div>' +
      field('f-note', 'onote', t('orderNote'), '<textarea id="f-note" rows="2" data-field="onote" placeholder="' + esc(t('orderNotePh')) + '">' + esc(S.note) + '</textarea>') +
      '<h2>' + t('pay') + '</h2><p class="payrow">' + I.cash + '<span><b>' + t(pr.mode === 'delivery' ? 'codShort' : 'codPickShort') + '</b></span></p>' +
      '<div class="seg2">' + pick('data-pay', 'lbp', pr.pay === 'lbp', t('p_lbp')) + pick('data-pay', 'usd', pr.pay === 'usd', t('p_usd')) + '</div></div>';
    const tail = sumBlock() + '<p class="fine">' + t('estNote') + '</p>' +
      '<div class="foot"><a class="btn wa" id="waLink" data-send target="_blank" rel="noopener" href="' + WA() + encodeURIComponent(message(orderNo(S.seq + 1))) + '">' + I.chat + '<span>' + t('sendWa') + '</span></a></div>';
    if (!wide) { return bar(t('orderTitle'), { back: true }) + form + tail; }
    // wide screens: the form on one side; what is being ordered, the sums and the send button on the other
    return bar(t('orderTitle'), { back: true }) + '<div class="dorder">' + form + '<aside class="dorder-side"><h2>' + t('yourOrder') + '</h2><ul class="dlines">' +
      cartIds().map((id) => '<li><span>' + qtyShort(P[id], S.cart[id].q) + '</span><span>' + nm(P[id]) + '</span><b>' + lbp(P[id].usd * S.cart[id].q) + ' <i>' + cur() + '</i></b></li>').join('') +
      '</ul>' + tail + '</aside></div>';
  }
  function vSent() {
    const order = S.orders[0];
    return '<div class="sent"><span class="sent-ic">' + I.check + '</span><h1>' + t('sentTitle') + '</h1>' +
      (order && order.n ? '<p class="sent-no">' + t('orderNo') + ' <b dir="ltr">' + order.n + '</b></p>' : '') + '<p>' + t('sentSub') + '</p>' +
      '<pre class="bubble" id="msg" dir="auto">' + esc(lastMsg) + '</pre>' +
      '<a class="btn wa" target="_blank" rel="noopener" href="' + WA() + encodeURIComponent(lastMsg) + '">' + I.chat + '<span>' + t('openWaAgain') + '</span></a>' +
      '<button type="button" class="btn ghost" data-copy>' + I.copy + '<span>' + t('copyMsg') + '</span></button>' +
      '<button type="button" class="btn ghost" data-tab="home">' + t('backHome') + '</button></div>';
  }

  /* ---------- orders and saved products ---------- */
  const living = (lines) => Object.keys(lines).filter((id) => P[id]);   // a product can leave the catalogue after it was ordered
  const strip = (ids) => '<span class="usual-pics">' + ids.slice(0, 3).map((id) => '<span style="--tint:' + CAT[P[id].cat].tint + '">' + pic(id) + '</span>').join('') + '</span>';
  const orderTitle = (order) => (order.n ? t('orderNo') + ' <span dir="ltr">' + order.n + '</span>' : t('usual'));
  const emptyState = (icon, text) => '<div class="empty"><span class="empty-ic">' + icon + '</span><p>' + text + '</p><button type="button" class="btn" data-tab="home">' + t('startShopping') + '</button></div>';
  function vOrders() {
    if (!S.orders.length) { return bar(t('orders'), { back: true }) + emptyState(I.list, t('ordersNone')); }
    return bar(t('orders'), { back: true }) + '<div class="ords">' + S.orders.map((order, index) =>
      '<button type="button" class="ord" data-go="past/' + index + '">' + strip(living(order.lines)) +
      '<span class="ord-txt"><b>' + orderTitle(order) + '</b><small>' + [dayText(order.at), t('items')(Object.keys(order.lines).length), fmt(order.lbp || lbpOf(order.usd)) + ' ' + cur()].filter(Boolean).join(' · ') + '</small></span>' + I.next + '</button>').join('') + '</div>';
  }
  function vPast(index) {
    const order = S.orders[index];
    return bar(orderTitle(order), { back: true }) + '<div class="past">' +
      '<p class="past-meta">' + I.check + '<span>' + (order.at ? t('sentWa') + ' · ' + dayText(order.at) : t('usualSub')) + '</span></p>' +
      (order.msg ? '<pre class="bubble" dir="auto">' + esc(order.msg) + '</pre>' : '') +
      '<button type="button" class="btn" data-again="' + index + '">' + I.repeat + '<span>' + t('orderAgain') + '</span></button>' +
      (order.msg ? '<a class="btn wa" target="_blank" rel="noopener" href="' + WA() + encodeURIComponent(order.msg) + '">' + I.chat + '<span>' + t('sendAgain') + '</span></a>' +
        '<button type="button" class="btn ghost" data-copy="' + index + '">' + I.copy + '<span>' + t('copyMsg') + '</span></button>' : '') + '</div>' +
      (order.msg ? '' : plist(living(order.lines)));
  }
  function vSaved() {
    const ids = living(S.fav);
    return bar(t('saved'), { back: true }) + (ids.length ? plist(ids) : emptyState(I.heart, t('savedNone')));
  }
  function reorder(index) {
    const order = S.orders[index];
    if (!order) { toast(t('noUsual')); return; }
    const ids = living(order.lines);
    ids.forEach((id) => { S.cart[id] = JSON.parse(JSON.stringify(order.lines[id])); });
    S.cart = cleanCart(S.cart);
    save();
    if (wide && route !== 'cart') { render(true); openSheet({ kind: 'cart' }); } else { toTab('cart'); }   // the desktop layout shows the basket in its drawer
    toast(t(ids.length < Object.keys(order.lines).length ? 'someGone' : 'added'));
  }

  /* ---------- account ---------- */
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  /* Android offers its own install prompt; the iPhone has none, so it gets the two taps in words. */
  function installRows() {
    const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (standalone() || (!installEvent && !iphone)) { return ''; }
    return '<section><h2>' + t('install') + '</h2><p class="fine flat">' + t('installSub') + '</p>' +
      (installEvent ? '<button type="button" class="btn" data-install>' + I.down + '<span>' + t('installBtn') + '</span></button>' : '<p class="hint">' + I.down + '<span>' + t('installIos') + '</span></p>') + '</section>';
  }
  function vMe() {
    const row = (target, icon, label, count) => '<button type="button" class="rowlink" data-go="' + target + '">' + icon + '<span><b>' + label + '</b></span>' +
      (count ? '<i class="count">' + count + '</i>' : '') + I.next + '</button>';
    return bar(t('me')) + '<div class="me">' +
      '<section class="me-rows">' + row('orders', I.list, t('orders'), S.orders.length) + row('saved', I.heart, t('saved'), living(S.fav).length) + '</section>' +
      '<section><h2>' + t('details') + '</h2>' + detailFields('m', true) + '</section>' +
      '<section><h2>' + t('language') + '</h2><div class="seg2"><button type="button" class="chip" data-lang="ar" lang="ar" aria-pressed="' + (lang() === 'ar') + '">العربية</button>' +
      '<button type="button" class="chip" data-lang="en" lang="en" aria-pressed="' + (lang() === 'en') + '">English</button></div></section>' +
      '<section><h2>' + t('help') + '</h2>' + helpRows() + '</section>' + installRows() +
      '<section class="proto">' + (C.demo ? '<a class="rowlink" href="admin.html">' + I.list + '<span><b>' + t('adminLink') + '</b><small>' + t('adminSub') + '</small></span>' + I.next + '</a>' : '') + '<h2>' + t('look') + '</h2><div class="lk-row">' + lookChips() + '</div>' + (C.demo ? '<p class="fine flat">' + t('about') + '</p>' : '') +
      '<button type="button" class="btn ghost" data-restart>' + t('clearData') + '</button></section></div>';
  }
  function helpRows() {
    return '<a class="rowlink" target="_blank" rel="noopener" href="' + WA() + encodeURIComponent(t('helpHi')) + '">' + I.chat + '<span><b>' + t('waMarket') + '</b></span>' + I.next + '</a>' +
      (C.phone
        ? '<a class="rowlink" href="tel:' + esc(String(C.phone).replace(/[^\d+]/g, '')) + '">' + I.phone + '<span><b>' + t('callMarket') + '</b><small dir="ltr">' + esc(C.phone) + '</small></span>' + I.next + '</a>'
        : '<p class="rowlink off">' + I.phone + '<span><b>' + t('callMarket') + '</b><small>' + t('phoneSoon') + '</small></span></p>') +
      (C.instagram ? '<a class="rowlink" target="_blank" rel="noopener" href="https://www.instagram.com/' + encodeURIComponent(C.instagram) + '/">' + I.cam + '<span><b>Instagram</b><small dir="ltr">@' + esc(C.instagram) + '</small></span>' + I.next + '</a>' : '') +
      (C.hours ? '<p class="rowlink">' + I.clock + '<span><b>' + t('hoursTitle') + '</b><small>' + t('hoursLine')(clock(C.hours.open), clock(C.hours.close)) + '</small></span></p>' : '');
  }

  /* ---------- product sheet ---------- */
  function sheetHtml() {
    if (sheet.kind === 'cart') { return '<button type="button" class="ib sh-x" data-close aria-label="' + t('close') + '">' + I.x + '</button>' + vCart(true); }
    if (sheet.kind === 'help') {
      return '<div class="sh-grab" aria-hidden="true"></div><button type="button" class="ib sh-x" data-close aria-label="' + t('close') + '">' + I.x + '</button>' +
        '<div class="sh-body"><h2 id="sh-title">' + t('help') + '</h2>' + helpRows() + '</div>';
    }
    const p = P[sheet.id];
    const groups = CUTS[p.cut] || [];
    const steps = p.unit === 'kg' ? [0.5, 1, 1.5, 2, 3] : p.unit === 'kgm' ? [0.25, 0.5, 0.75, 1, 1.5, 2] : [];
    const note = p.cat === 'meat' || p.cat === 'chicken' ? ['noteMeat', 'notePhMeat'] : p.cat === 'fish' ? ['noteFish', 'notePhFish'] : ['noteAny', 'notePh'];
    return '<div class="sh-grab" aria-hidden="true"></div><button type="button" class="ib sh-x" data-close aria-label="' + t('close') + '">' + I.x + '</button>' +
      favBtn(p.id, 'ib sh-fav') + '<div class="sh-hero" style="--tint:' + CAT[p.cat].tint + '">' + pic(p.id) + (p.was ? '<i class="pc-off" dir="ltr">−' + off(p) + '%</i>' : '') + '</div>' +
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
      (p.out ? '<button type="button" class="btn" disabled>' + t('outStock') + '</button>' : '<button type="button" class="btn" data-commit>' + t(qty(p.id) ? 'update' : 'addBasket') + '</button>') + '</footer>';
  }

  /* ---------- drawing ---------- */
  const app = document.getElementById('app');
  app.innerHTML = '<header class="dtop" id="dtop" hidden></header><main class="view" id="view" tabindex="-1"></main><nav class="tab" id="tab"></nav>' +
    '<div class="scrim" id="scrim" data-close></div><section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-title" tabindex="-1"></section>' +
    '<p class="toast" id="toast" role="status" aria-live="polite"></p>';
  const view = document.getElementById('view');
  const tabEl = document.getElementById('tab');
  const topEl = document.getElementById('dtop');
  const sheetEl = document.getElementById('sheet');
  const scrim = document.getElementById('scrim');
  const toastEl = document.getElementById('toast');
  const fontLink = document.getElementById('lookFonts');

  function activeTab() {
    const tabs = LOOKS.find((l) => l.id === S.look).tabs;
    const base = route.split('/')[0];
    const want = base === 'cat' ? 'sections' : ['orders', 'past', 'saved'].includes(base) ? 'me' : base;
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
  /* The top bar of the desktop layout. It is built once for a language and then only touched up,
     so the search box in it keeps its cursor while the screen below is drawn again. */
  let topLang = '';
  function drawBag() {
    const count = document.getElementById('dbagN');
    if (!count) { return; }
    count.textContent = String(cartIds().length);
    document.getElementById('dbagT').textContent = cartIds().length ? fmt(cartLbp()) + ' ' + cur() : t('basketTitle');
  }
  function drawTop() {
    topEl.hidden = !wide || route === 'welcome';
    app.classList.toggle('has-top', !topEl.hidden);
    if (!wide) { return; }
    if (topLang !== lang()) {
      topLang = lang();
      topEl.innerHTML = '<div class="dtop-in"><button type="button" class="dtop-logo" data-tab="home" aria-label="' + t('home') + '">' + logo('') + '</button>' +
        '<div class="dtop-slot"><small>' + t('deliver') + '</small><b id="dslot"></b></div>' +
        '<label class="dfind">' + I.search + '<input id="dq" type="search" data-field="q" placeholder="' + esc(t('search')) + '" aria-label="' + t('searchTitle') + '" autocomplete="off" enterkeyhint="search"></label>' +
        '<nav class="dnav" aria-label="' + t('nav') + '">' + ['offers', 'orders', 'saved', 'me'].map((id) => '<button type="button" data-tab="' + id + '">' + t(id) + '</button>').join('') + '</nav>' +
        langBtn('dlang') + '<button type="button" class="dbag" data-bag aria-label="' + t('basketTitle') + '"><span class="dbag-n" id="dbagN"></span><span id="dbagT"></span></button></div>';
    }
    document.getElementById('dslot').textContent = t(nextSlot());
    const base = route.split('/')[0];
    const on = base === 'past' ? 'orders' : base;
    topEl.querySelectorAll('.dnav button').forEach((btn) => {
      const hit = btn.getAttribute('data-tab') === on;
      btn.classList.toggle('on', hit);
      if (hit) { btn.setAttribute('aria-current', 'page'); } else { btn.removeAttribute('aria-current'); }
    });
    // the box shows what the results below are for, and is empty on every other screen
    const box = document.getElementById('dq');
    if (document.activeElement !== box) {
      if (route !== 'search') { query = ''; }
      if (box.value !== query) { box.value = query; }
    }
    app.style.setProperty('--sbw', (view.offsetWidth - view.clientWidth) + 'px');   // the bar lines up with the page beside its scroll bar
    drawBag();
  }
  function body() {
    if (route === 'welcome') { return vWelcome(); }
    if (route === 'home') { return home(); }
    if (route === 'sections') { return vSections(); }
    if (route.indexOf('cat/') === 0 && CAT[route.slice(4)]) { return vCat(route.slice(4)); }
    if (route === 'offers') { return vOffers(); }
    if (route === 'search') { return vSearch(); }
    if (route === 'cart') { return vCart(); }
    if (route === 'order') { return cartIds().length ? vOrder() : vCart(); }
    if (route === 'sent') { return vSent(); }
    if (route === 'me') { return vMe(); }
    if (route === 'orders') { return vOrders(); }
    if (route === 'saved') { return vSaved(); }
    if (route.indexOf('past/') === 0 && S.orders[Number(route.slice(5))]) { return vPast(Number(route.slice(5))); }
    route = 'home';
    return home();
  }
  function render(keepScroll) {
    wide = wideMq.matches && S.view !== 'phone';
    document.documentElement.classList.toggle('desk', wide);
    const top = keepScroll === true ? view.scrollTop : (scrolls[route] || 0);
    app.setAttribute('data-look', S.look);
    app.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    app.setAttribute('lang', lang());
    app.setAttribute('data-route', route.split('/')[0]);
    app.scrollTop = 0;
    view.innerHTML = body();
    // look G: the page takes the colour of the section it shows, like a change of tablecloth
    app.style.setProperty('--cloth', route === 'home' && !wide ? D.cats[dialIdx()].tint : route.indexOf('cat/') === 0 && CAT[route.slice(4)] ? CAT[route.slice(4)].tint : '#fff3cf');
    drawTab();
    view.scrollTop = top;
    drawTop();
    if (keepScroll !== true) {
      view.classList.remove('in-fwd', 'in-back', 'in-fade');
      void view.offsetWidth;
      view.classList.add('in-' + anim);
      if (route === 'search') {
        // The search bar on the home screen looks like a field, so arrive with the cursor in the real one.
        const box = document.getElementById(wide ? 'dq' : 'q');
        if (document.activeElement !== box) {
          box.focus({ preventScroll: true });
          box.setSelectionRange(box.value.length, box.value.length);
        }
      }
    }
    syncSide();
  }
  /* ---------- moving between screens, and the phone's back button ----------
     The app keeps as many entries in the browser's history as it is deep: one per screen opened,
     one for an open sheet, one for standing on a tab other than Home. The phone's back button and
     the swipe from the edge then walk the app instead of leaving it, and leave only from Home. */
  function depth() {
    const root = stack.length ? stack[0] : route;
    return stack.length + (sheet ? 1 : 0) + (root === 'home' || root === 'welcome' ? 0 : 1);
  }
  function syncHist() {
    const want = depth();
    try {
      while (hist < want) { history.pushState({ soussa: hist + 1 }, ''); hist += 1; }
      if (hist > want) {
        const steps = hist - want;
        hist = want;
        history.go(-steps);   // arrives as a move to the depth already expected, which the listener below ignores
      }
    } catch (e) { /* no history in this frame: the arrows on screen still work */ }
  }
  function stepBack() {
    if (sheet) { sheet = null; app.classList.remove('sheet-open'); applyLive(); return; }
    showErr = false;
    route = stack.pop() || 'home';
  }
  window.addEventListener('popstate', (event) => {
    moves += 1;
    const at = (event.state && event.state.soussa) || 0;
    if (at >= hist) { hist = at; return; }   // the app's own move, or a step forward: nothing here to undo
    hist = at;
    const before = route;
    // each step lowers the depth by one; the count is only a stop in case that ever fails, so the app cannot freeze
    for (let steps = 0; steps < 40 && depth() > hist; steps += 1) { stepBack(); }
    if (route !== before) { anim = 'back'; render(); }
  });
  function go(next) {
    moves += 1;
    if (sheet) { sheet = null; app.classList.remove('sheet-open'); }   // the basket drawer has a button that leaves the screen
    scrolls[route] = view.scrollTop;
    stack.push(route);
    route = next;
    scrolls[route] = 0;
    filter = 'all';
    showErr = false;
    anim = 'fwd';
    render();
    syncHist();
  }
  function back() {
    const byHand = () => { moves += 1; stepBack(); anim = 'back'; render(); };
    if (hist === 0) { byHand(); return; }
    // The same road as the phone's own back button. If the browser has not answered after a moment (an embedded
    // page may refuse) and nothing else has happened since, step back by hand.
    const seen = moves;
    history.back();
    setTimeout(() => { if (moves === seen) { hist = Math.max(hist - 1, 0); byHand(); } }, 450);
  }
  function toTab(id) {
    moves += 1;
    if (sheet) { sheet = null; app.classList.remove('sheet-open'); }
    stack = [];
    scrolls[id] = 0;
    route = id;
    anim = 'fade';
    showErr = false;
    if (id === 'search') { query = ''; }
    render();
    syncHist();
  }

  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('on');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => toastEl.classList.remove('on'), 1700);
  }
  function bump() {
    if (wide) {
      drawBag();
      const bag = topEl.querySelector('.dbag');
      if (bag) { bag.classList.remove('hit'); void bag.offsetWidth; bag.classList.add('hit'); }
    }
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
    const drawer = sheet && sheet.kind === 'cart';
    if (route === 'cart' || route === 'order') { render(true); } else {
      view.querySelectorAll('[data-ctl="' + id + '"]').forEach((slot) => {
        slot.innerHTML = ctl(P[id]);
        const card = slot.closest('.pc');
        if (card) { card.classList.toggle('has', qty(id) > 0); }
      });
    }
    if (drawer) { redrawSheet(); }
    bump();
    if (focusAttr) {
      const again = (drawer ? sheetEl : view).querySelector('[data-ctl="' + id + '"] [' + focusAttr + '], [data-ctl="' + id + '"] [data-add]');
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
    if (sheet && sheet.kind === 'cart' && next.kind === 'product') { next.from = 'cart'; }   // opened from the basket drawer: closing goes back to it
    sheet = next;
    sheetEl.className = 'sheet k-' + next.kind;
    sheetEl.innerHTML = sheetHtml();
    sheetEl.scrollTop = 0;
    sheetEl.classList.add('fresh');
    app.classList.add('sheet-open');
    sheetEl.focus({ preventScroll: true });
    syncHist();
  }
  function closeSheet() {
    if (!sheet) { return; }
    if (sheet.from === 'cart' && wide) { openSheet({ kind: 'cart' }); return; }
    sheet = null;
    app.classList.remove('sheet-open');
    syncHist();
    applyLive();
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
      try { history.replaceState(history.state, '', '#look-' + id); } catch (e) { /* not allowed in this frame */ }
      if (!wide && !activeTab() && !['welcome', 'order', 'sent', 'search'].includes(route) && route.indexOf('cat/') !== 0) { route = 'home'; }
      render(true);
      syncHist();
    }
  }
  function toggleFav(id) {
    if (S.fav[id]) { delete S.fav[id]; } else { S.fav[id] = 1; }
    save();
    if (route === 'saved') { render(true); }
    document.querySelectorAll('#app [data-fav="' + id + '"]').forEach((btn) => {
      btn.classList.toggle('on', !!S.fav[id]);
      btn.setAttribute('aria-pressed', String(!!S.fav[id]));
      btn.setAttribute('aria-label', t(S.fav[id] ? 'unsave' : 'like'));
    });
    toast(t(S.fav[id] ? 'savedToast' : 'unsavedToast'));
  }

  /* ---------- the prototype's strip above the shop (wide screens) ---------- */
  const sideLooks = document.getElementById('sideLooks');
  sideLooks.innerHTML = LOOKS.map((l) => '<button type="button" data-set-look="' + l.id + '" title="' + l.name + '" aria-label="Look ' + l.id.toUpperCase() + ', ' + l.name + '">' + l.id.toUpperCase() + '</button>').join('');
  function syncSide() {
    document.querySelectorAll('.pbar [data-set-look]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-set-look') === S.look)));
    document.querySelectorAll('.pbar [data-view]').forEach((b) => b.setAttribute('aria-pressed', String((b.getAttribute('data-view') === 'phone') === (S.view === 'phone'))));
    document.getElementById('lookName').textContent = LOOKS.find((l) => l.id === S.look).name;
  }
  /* The window crossed 1000 px, or the strip's switch was used: the other layout is drawn. */
  function remode() {
    if ((wideMq.matches && S.view !== 'phone') === wide) { syncSide(); return; }
    if (sheet && sheet.kind === 'cart') { sheet = null; app.classList.remove('sheet-open'); }   // the drawer belongs to the desktop layout
    anim = 'fade';
    render(true);
    syncHist();
  }
  wideMq.addEventListener('change', remode);

  /* ---------- events ---------- */
  /* Each name below is an action on a control. None may also sit on #app or another wrapper:
     a tap anywhere inside would then count as that action and redraw the screen under the
     shopper's finger (the look's name on #app is data-look, its buttons are data-set-look). */
  const ATTRS = ['data-go', 'data-back', 'data-tab', 'data-open', 'data-add', 'data-inc', 'data-dec', 'data-lang', 'data-pick-lang', 'data-toggle-lang',
    'data-set-look', 'data-close', 'data-qty', 'data-sinc', 'data-sdec', 'data-opt', 'data-commit', 'data-mode', 'data-when', 'data-miss', 'data-pay',
    'data-usual', 'data-again', 'data-help', 'data-copy', 'data-restart', 'data-filter', 'data-send', 'data-fav', 'data-recent', 'data-clear-recent',
    'data-install', 'data-dial', 'data-dial-step', 'data-bag', 'data-view'];
  document.addEventListener('click', (event) => {
    const el = event.target.closest(ATTRS.map((a) => '[' + a + ']').join(','));
    if (!el) { return; }
    const has = (a) => el.hasAttribute(a);
    const val = (a) => el.getAttribute(a);

    if (has('data-add')) { const p = P[val('data-add')]; remember(); fly(el); setQty(p.id, firstOf(p)); sync(p.id, 'data-inc'); toast(t('added')); return; }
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
      remember();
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
    if (has('data-bag')) { if (route !== 'cart') { openSheet({ kind: 'cart' }); } return; }
    if (has('data-view')) { S.view = val('data-view') === 'phone' ? 'phone' : ''; save(); remode(); return; }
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
    if (has('data-miss')) { S.profile.miss = val('data-miss'); save(); render(true); return; }
    if (has('data-pay')) { S.profile.pay = val('data-pay'); save(); render(true); return; }
    if (has('data-usual')) { reorder(0); return; }
    if (has('data-again')) { reorder(Number(val('data-again'))); return; }
    if (has('data-fav')) { toggleFav(val('data-fav')); return; }
    if (has('data-recent')) {
      query = val('data-recent');
      const box = document.getElementById(wide ? 'dq' : 'q');
      box.value = query;
      document.getElementById('results').innerHTML = results();
      box.focus({ preventScroll: true });   // the chip is gone with the old results; typing goes on in the box
      return;
    }
    if (has('data-clear-recent')) { S.recent = []; save(); document.getElementById('results').innerHTML = results(); return; }
    if (has('data-install')) { if (installEvent) { installEvent.prompt(); } return; }
    if (has('data-copy')) {
      const text = val('data-copy') ? S.orders[Number(val('data-copy'))].msg : lastMsg;
      const done = () => toast(t('copied'));
      try { navigator.clipboard.writeText(text).then(done, () => toast(t('copyFail'))); } catch (e) { toast(t('copyFail')); }
      return;
    }
    if (has('data-restart')) {
      // Deleting everything takes two taps. A system dialog would be simpler, but it can be blocked where the app is embedded.
      if (!el.hasAttribute('data-armed')) {
        const label = el.textContent;
        el.setAttribute('data-armed', '');
        el.textContent = t('clearTwice');
        setTimeout(() => { if (el.isConnected && el.hasAttribute('data-armed')) { el.removeAttribute('data-armed'); el.textContent = label; } }, 5000);
        return;
      }
      el.removeAttribute('data-armed');
      if (el.closest('.pbar')) { el.textContent = 'Start again'; }
      S = Object.assign(blank(), { look: S.look, view: S.view });
      save();
      stack = [];
      route = 'welcome';
      anim = 'fade';
      render();
      syncHist();
      return;
    }
    if (has('data-send')) {
      if (Object.keys(problems()).length || shortBy() > 0) {
        event.preventDefault();
        showErr = true;
        render(true);
        const first = view.querySelector('.field.bad input, .field.bad textarea, .field.bad select');
        if (first) { first.focus(); toast(t('fixFirst')); } else { view.scrollTop = 0; }   // only the minimum is short: its note is at the top
        return;
      }
      // The link itself opens WhatsApp. The order is numbered and kept first, so it is not lost when the phone leaves the app.
      const number = orderNo(S.seq + 1);
      lastMsg = message(number);
      el.href = WA() + encodeURIComponent(lastMsg);
      S.seq += 1;
      S.orders = [{ n: number, at: Date.now(), lines: cleanCart(S.cart), usd: totalUsd(), lbp: totalLbp(), msg: lastMsg }].concat(S.orders).slice(0, KEEP_ORDERS);
      S.cart = {};
      S.note = '';
      save();
      setTimeout(() => {
        stack = [];
        route = 'sent';
        anim = 'fwd';
        showErr = false;
        render();
        syncHist();
      }, 350);
    }
  });
  document.addEventListener('input', (event) => {
    const el = event.target;
    const key = el.getAttribute && el.getAttribute('data-field');
    if (!key) { return; }
    if (key === 'q') {
      query = el.value;
      if (wide && route !== 'search') { go('search'); return; }   // typing in the top bar opens the results under it
      document.getElementById('results').innerHTML = results();
      return;
    }
    if (key === 'note') { if (sheet) { sheet.note = el.value; } return; }
    if (key === 'onote') { S.note = el.value; } else { S.profile[key] = el.value; }
    save();
    if (key === 'zone') {
      // the fee and the total change with the area, so the screen is drawn again and the cursor put back
      render(true);
      const again = document.getElementById(el.id);
      if (again) { again.focus({ preventScroll: true }); }
      return;
    }
    // a marked box clears as soon as it is put right, without a redraw that would take the cursor away
    const box = el.closest('.field');
    const note = box && box.querySelector('.err');
    if (note) {
      const err = showErr && route === 'order' ? problems()[key] : '';
      box.classList.toggle('bad', !!err);
      note.hidden = !err;
      note.textContent = err ? t(err) : '';
    }
    const link = document.getElementById('waLink');
    if (link) { link.href = WA() + encodeURIComponent(message(orderNo(S.seq + 1))); }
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
  // A picture that did not load (offline, or a product without one yet) leaves its tinted tile empty instead of a broken mark.
  app.addEventListener('error', (event) => { if (event.target.tagName === 'IMG') { event.target.classList.add('gone'); } }, true);
  window.addEventListener('offline', () => toast(t('offline')));
  window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); installEvent = event; if (route === 'me') { render(true); } });
  window.addEventListener('appinstalled', () => { installEvent = null; if (route === 'me') { render(true); } });
  window.addEventListener('hashchange', readHash);
  function readHash() {
    const hit = /^#look-([a-g])$/.exec(location.hash);
    if (hit && hit[1] !== S.look) { setLook(hit[1]); }
  }

  /* ---------- the live shop ---------- */
  /* live.js hands over a checked catalogue when the app opens and whenever the market saves a change.
     It is never taken in under a cursor or under an open product sheet: it waits, and the next time a
     box is left or the sheet closes it goes in. What left the shelf leaves the basket, and says so. */
  let waiting = null;
  function applyLive(shop) {
    if (shop) { waiting = shop; }
    const at = document.activeElement;
    if (!waiting || sheet || (at && /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName))) { return; }
    const next = waiting;
    waiting = null;
    D.rate = next.rate;
    D.cats = next.cats;
    D.products = next.products;
    Object.assign(C, next.market);
    index();
    const lines = cartIds().length;
    S.cart = cleanCart(S.cart);
    if (!ZONE[S.profile.zone]) { S.profile.zone = ''; }
    save();
    render(true);
    if (cartIds().length < lines) { toast(t('goneNow')); }
  }
  document.addEventListener('focusout', () => setTimeout(applyLive, 0));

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
    // after a reload the browser may still hold entries from before: start level with it
    try { hist = (history.state && history.state.soussa) || 0; } catch (e) { hist = 0; }
    render();
    syncHist();
    if (window.SOUSSA_LIVE) { window.SOUSSA_LIVE.watch(applyLive); }
    // The service worker keeps a copy of the app, so it opens without internet. It needs a real web address.
    // Inside an embedded page even asking for it can be refused, so the whole step is allowed to fail.
    try {
      if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => { /* the app works without it */ }); }
    } catch (e) { /* the app works without it */ }
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { hot.snapshot(() => ({ S: S, route: route, stack: stack, lastMsg: lastMsg })); }
  if (hot && hot.ready) { hot.ready(start); } else { start((hot && hot.data) || {}); }
}());
