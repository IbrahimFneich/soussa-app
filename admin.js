/* Soussa Fresh Market: the market's admin panel.

   Three screens: Products (add, edit, price, offer, out of stock, hide, delete), Sections (add, rename,
   reorder, colour, hide) and Market (the L.L rate, the numbers, delivery areas, hours).
   Every save writes the whole shop to the live database through live.js, and the shoppers' app picks
   it up within about 20 seconds. The last save can be undone.

   OPEN DEMO: there is no sign-in. Anyone who has this page's address can change the shop. */
(function () {
  'use strict';

  const LIVE = window.SOUSSA_LIVE;
  const SAMPLE = window.SOUSSA_SAMPLE;
  const $ = (id) => document.getElementById(id);
  const root = $('adm');
  const main = $('main');
  const dock = $('dock');
  const panel = $('panel');
  const toastEl = $('toast');
  const TINTS = ['#E9F5EA', '#E0F0D2', '#FFF6CF', '#FFF1DC', '#FCE9E7', '#FBE6EF', '#E8EFFB', '#DDF1F2', '#F5EBDD', '#EEF3EE'];

  const STR = {
    en: {
      title: 'Market admin', openNote: 'Open demo: anyone who has this link can change the shop.', openShop: 'Open the shop',
      products: 'Products', sections: 'Sections', market: 'Market',
      search: 'Search a product…', allSections: 'All sections', allStates: 'All products', onOffer: 'On offer', outStock: 'Out of stock', hidden: 'Hidden',
      count: (n) => n + (n === 1 ? ' product' : ' products'), empty: 'No product matches.',
      addProduct: 'Add a product', addSection: 'Add a section', newProduct: 'New product', editProduct: 'Edit the product', newSection: 'New section', editSection: 'Edit the section',
      nameAr: 'Name in Arabic', nameEn: 'Name in English', section: 'Section', soldBy: 'Sold by',
      unit_kg: 'Kilo, in steps of 500 g', unit_kgm: 'Kilo, in steps of 250 g (meat, fish)', unit_bunch: 'Bunch', unit_piece: 'Piece', unit_other: 'Another unit',
      u_kg: 'per kg', u_kgm: 'per kg', u_bunch: 'bunch', u_piece: 'each',
      unitAr: 'Unit in Arabic', unitEn: 'Unit in English', price: 'Price', priceLbp: 'In L.L', priceUsd: 'In dollars', cur: 'L.L',
      offer: 'On offer', offerSub: 'Shows the old price crossed out', wasPrice: 'Price before the offer',
      out: 'Out of stock', outSub: 'Stays on the shelf but cannot be ordered', hid: 'Hidden from the shop', hidSub: 'Shoppers do not see it',
      pop: 'Among the most ordered', popSub: 'Listed first in search', deal: 'The main offer', dealSub: 'The big banner. One product only.',
      cut: 'Preparation choices', cutNone: 'None', cut_mince: 'Minced: fine or coarse, fat', cut_slice: 'Slices or cubes', cut_whole: 'One piece or cut', cut_fish: 'Fish counter', cut_chicken: 'Chicken cuts',
      addPic: 'Add a picture', changePic: 'Change the picture', picBusy: 'Sending the picture…', picFail: 'The picture could not be sent. Try another one.',
      save: 'Save', cancel: 'Close', del: 'Delete', delSure: 'Tap again to delete',
      saved: 'Saved. Shoppers see it within 20 seconds.', undo: 'Undo', undone: 'Undone.',
      stale: 'Someone else changed the shop a moment ago. The newest version is loaded and your change was not saved.', fail: 'Not saved. Check the internet and try again.',
      needName: 'Write the name, in Arabic or English.', needPrice: 'Write a price above zero.', needWas: 'The price before the offer must be higher than the price.', needUnit: 'Write the unit.', needSection: 'Add a section first.',
      shortAr: 'Short name in Arabic', shortEn: 'Short name in English', shortHint: 'Optional. For the small tiles.', colour: 'Colour', cover: 'Picture of the section', coverNone: 'No picture',
      secHid: 'Hidden from the shop', secHidSub: 'The section and all its products disappear', cantDel: (n) => 'It holds ' + n + (n === 1 ? ' product' : ' products') + '. Move or delete them first.',
      up: 'Move up', down: 'Move down',
      rate: 'Dollar rate', rateEx: (name, before, after) => name + ': ' + before + ' → ' + after + ' L.L',
      contact: 'Contact', whatsapp: 'WhatsApp number', waHint: 'With the country code, for example 961 3 123 456. Orders go to this number.', phone: 'Phone number', instagram: 'Instagram',
      delivery: 'Delivery', minOrder: 'Smallest order delivered, in dollars', minHint: '0 = no minimum', areas: 'Delivery areas', areaAr: 'Area in Arabic', areaEn: 'In English', fee: 'Fee $',
      addArea: 'Add an area', remove: 'Remove', noAreas: 'No areas: the shopper writes her address and the market confirms the fee.',
      hours: 'Opening hours', hoursOn: 'Show the opening hours', hoursSub: 'The app says when the market is closed', opens: 'Opens at', closes: 'Closes at',
      saveMarket: 'Save the market settings', needRate: 'Write the rate, for example 89,500.', badNumber: 'A number takes digits, spaces and + only.', badInsta: 'Write the Instagram name only, without a link.', badHours: 'The closing hour must be after the opening hour.',
      demo: 'Demo', restore: 'Put the sample shop back', restoreSub: 'Products, prices and settings go back to the original sample.', restoreSure: 'Tap again to confirm',
      noLive: 'The shop’s database cannot be reached. Check the internet.', retry: 'Try again'
    },
    ar: {
      title: 'إدارة المتجر', openNote: 'نسخة تجريبية مفتوحة: كل من يملك هذا الرابط يستطيع تعديل المتجر.', openShop: 'فتح المتجر',
      products: 'المنتجات', sections: 'الأقسام', market: 'المتجر',
      search: 'ابحث عن منتج…', allSections: 'كل الأقسام', allStates: 'كل المنتجات', onOffer: 'عليه عرض', outStock: 'غير متوفر', hidden: 'مخفي',
      count: (n) => n + ' منتج', empty: 'لا منتج مطابق.',
      addProduct: 'إضافة منتج', addSection: 'إضافة قسم', newProduct: 'منتج جديد', editProduct: 'تعديل المنتج', newSection: 'قسم جديد', editSection: 'تعديل القسم',
      nameAr: 'الاسم بالعربية', nameEn: 'الاسم بالإنكليزية', section: 'القسم', soldBy: 'يُباع بـ',
      unit_kg: 'الكيلو، كل نصف كيلو', unit_kgm: 'الكيلو، كل ربع كيلو (لحوم وأسماك)', unit_bunch: 'الربطة', unit_piece: 'الحبّة', unit_other: 'وحدة أخرى',
      u_kg: 'للكيلو', u_kgm: 'للكيلو', u_bunch: 'ربطة', u_piece: 'للحبّة',
      unitAr: 'الوحدة بالعربية', unitEn: 'الوحدة بالإنكليزية', price: 'السعر', priceLbp: 'بالليرة', priceUsd: 'بالدولار', cur: 'ل.ل',
      offer: 'عليه عرض', offerSub: 'يظهر السعر القديم مشطوباً', wasPrice: 'السعر قبل العرض',
      out: 'غير متوفر الآن', outSub: 'يبقى ظاهراً في المتجر ولا يمكن طلبه', hid: 'مخفي عن المتجر', hidSub: 'لا يراه الزبائن',
      pop: 'من الأكثر طلباً', popSub: 'يظهر أولاً في البحث', deal: 'العرض الرئيسي', dealSub: 'اللافتة الكبيرة. منتج واحد فقط.',
      cut: 'خيارات التحضير', cutNone: 'بدون', cut_mince: 'مفروم: ناعم أو خشن، والدهن', cut_slice: 'شرحات أو مكعبات', cut_whole: 'قطعة واحدة أو مقطّعة', cut_fish: 'تحضير السمك', cut_chicken: 'تقطيع الدجاج',
      addPic: 'إضافة صورة', changePic: 'تغيير الصورة', picBusy: 'جارٍ إرسال الصورة…', picFail: 'تعذّر إرسال الصورة. جرّب صورة أخرى.',
      save: 'حفظ', cancel: 'إغلاق', del: 'حذف', delSure: 'اضغط مرة ثانية للحذف',
      saved: 'تم الحفظ. يراه الزبائن خلال 20 ثانية.', undo: 'تراجع', undone: 'تم التراجع.',
      stale: 'عدّل شخص آخر المتجر قبل لحظات. حُمّلت أحدث نسخة ولم يُحفظ تعديلك.', fail: 'لم يُحفظ. تحقق من الإنترنت وحاول من جديد.',
      needName: 'اكتب الاسم بالعربية أو الإنكليزية.', needPrice: 'اكتب سعراً أكبر من صفر.', needWas: 'السعر قبل العرض يجب أن يكون أعلى من السعر.', needUnit: 'اكتب الوحدة.', needSection: 'أضف قسماً أولاً.',
      shortAr: 'اسم قصير بالعربية', shortEn: 'اسم قصير بالإنكليزية', shortHint: 'اختياري. للمربعات الصغيرة.', colour: 'اللون', cover: 'صورة القسم', coverNone: 'بلا صورة',
      secHid: 'مخفي عن المتجر', secHidSub: 'يختفي القسم وكل منتجاته', cantDel: (n) => 'فيه ' + n + ' منتج. انقلها أو احذفها أولاً.',
      up: 'تحريك للأعلى', down: 'تحريك للأسفل',
      rate: 'سعر صرف الدولار', rateEx: (name, before, after) => name + ': ' + before + ' ← ' + after + ' ل.ل',
      contact: 'التواصل', whatsapp: 'رقم واتساب', waHint: 'مع رمز البلد، مثال: 961 3 123 456. تصل الطلبات إلى هذا الرقم.', phone: 'رقم الهاتف', instagram: 'إنستغرام',
      delivery: 'التوصيل', minOrder: 'أقل طلب للتوصيل، بالدولار', minHint: '0 = بلا حد أدنى', areas: 'مناطق التوصيل', areaAr: 'المنطقة بالعربية', areaEn: 'بالإنكليزية', fee: 'الأجرة $',
      addArea: 'إضافة منطقة', remove: 'إزالة', noAreas: 'بلا مناطق: يكتب الزبون عنوانه والمتجر يؤكد أجرة التوصيل.',
      hours: 'دوام العمل', hoursOn: 'إظهار دوام العمل', hoursSub: 'يذكر التطبيق متى يكون المتجر مغلقاً', opens: 'يفتح الساعة', closes: 'يغلق الساعة',
      saveMarket: 'حفظ إعدادات المتجر', needRate: 'اكتب سعر الصرف، مثال: 89,500.', badNumber: 'الرقم يقبل الأرقام والمسافات وعلامة + فقط.', badInsta: 'اكتب اسم الحساب فقط، بلا رابط.', badHours: 'ساعة الإغلاق يجب أن تكون بعد ساعة الفتح.',
      demo: 'النسخة التجريبية', restore: 'إعادة المتجر النموذجي', restoreSub: 'تعود المنتجات والأسعار والإعدادات إلى العيّنة الأصلية.', restoreSure: 'اضغط مرة ثانية للتأكيد',
      noLive: 'تعذّر الوصول إلى قاعدة بيانات المتجر. تحقق من الإنترنت.', retry: 'إعادة المحاولة'
    }
  };

  function svg(d) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  const ICON = {
    products: svg('<path d="M3.5 12.6V5A1.5 1.5 0 0 1 5 3.5h7.6l7.9 7.9a1.5 1.5 0 0 1 0 2.1l-7 7a1.5 1.5 0 0 1-2.1 0Z"/><circle cx="8" cy="8" r="1.4"/>'),
    sections: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
    market: svg('<path d="M4 10.5V20h16v-9.5"/><path d="M2.5 10.5 4.5 4h15l2 6.5a3 3 0 0 1-5.5 1.2 3.4 3.4 0 0 1-6 0A3 3 0 0 1 2.5 10.5Z"/><path d="M10 20v-5h4v5"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    x: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
    trash: svg('<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12h8.4L17 7"/>'),
    cam: svg('<path d="M4 8.5h3l1.5-2.5h7L17 8.5h3v10.5H4Z"/><circle cx="12" cy="13.5" r="3.4"/>'),
    up: svg('<path d="m6 14.5 6-6 6 6"/>'),
    down: svg('<path d="m6 9.5 6 6 6-6"/>')
  };

  /* ---------- state ---------- */
  let doc = null;      // the shop as the database holds it, rebuilt by the shared rules
  let stamp = 0;       // the save this copy came from
  let prev = null;     // the shop before the last save, for Undo
  let tab = 'products';
  let form = null;     // what the open editor holds
  let market = null;   // what the Market screen holds until it is saved
  let busy = false;
  let armed = '';      // a delete or restore button that was tapped once
  let q = '';
  let fCat = '';
  let fState = '';
  let toastTimer = 0;
  let lang = 'ar';
  try { lang = localStorage.getItem('soussa-admin-lang') || (JSON.parse(localStorage.getItem('soussa-app-v1') || '{}') || {}).lang || 'ar'; } catch (e) { lang = 'ar'; }
  if (lang !== 'en') { lang = 'ar'; }

  /* ---------- small helpers ---------- */
  const t = (k) => STR[lang][k];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const fmt = (n) => n.toLocaleString('en-US');
  const nm = (row) => row[lang];
  const catOf = (id) => doc.cats.find((c) => c.id === id);
  // The shop shows prices in L.L rounded to the nearest 1,000, from a price kept in dollars. Same rule as the app.
  const lbpAt = (usd, rate) => Math.round(usd * rate / 1000) * 1000;
  const lbpOf = (usd) => lbpAt(usd, doc.rate);
  const money2 = (usd) => String(Math.round(usd * 100) / 100);
  // Numbers as people type them: with commas, with a currency sign, with Arabic digits.
  function toNum(value) {
    const plain = String(value).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[^\d.]/g, '');
    const n = plain === '' ? NaN : Number(plain);
    return Number.isFinite(n) ? n : null;
  }
  const norm = (s) => String(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
  const unitText = (p) => (Array.isArray(p.unit) ? p.unit[lang === 'ar' ? 1 : 0] : t('u_' + p.unit));
  const srcOf = (p) => (p.pic || (p.nopic ? '' : 'img/p/' + p.id + '.webp'));
  function coverOf(c) {
    const p = doc.products.find((x) => x.id === c.img);
    return p ? srcOf(p) : (c.img ? 'img/p/' + c.img + '.webp' : '');
  }
  const thumb = (src, tint, cls) => '<span class="thumb ' + (cls || '') + '" style="--tint:' + esc(tint) + '">' + (src ? '<img src="' + esc(src) + '" alt="" loading="lazy" width="96" height="96">' : '') + '</span>';
  // A new id from the English name, or a short random one; never one that is taken.
  function freshId(name, rows, prefix) {
    const base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || prefix + '-' + Date.now().toString(36);
    let id = base;
    for (let n = 2; rows.some((row) => row.id === id); n++) { id = base + '-' + n; }
    return id;
  }

  function toast(text, undoable) {
    toastEl.innerHTML = '<span>' + esc(text) + '</span>' + (undoable && prev ? '<button type="button" data-undo>' + t('undo') + '</button>' : '');
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), undoable ? 7000 : 4500);
  }
  function setBusy(on) { busy = on; root.classList.toggle('busy', on); }

  /* ---------- the database ---------- */
  async function load() {
    try {
      const row = await LIVE.read();
      doc = LIVE.clean(row.doc, false) || LIVE.clean({ rate: SAMPLE.rate, cats: [], products: [] }, false);
      stamp = row.stamp;
    } catch (error) {
      doc = null;
      main.innerHTML = '<div class="blank"><p>' + t('noLive') + '</p><button type="button" class="btn" data-retry>' + t('retry') + '</button></div>';
      return;
    }
    form = null;
    market = null;
    render();
  }
  /* Writes the shop. It goes through the same rules the shoppers' app reads it with, so what is
     saved is exactly what will be shown. Returns true when the database took it. */
  async function put(next, isUndo) {
    if (busy) { return false; }
    const cleaned = LIVE.clean(next, false);
    if (!cleaned) { toast(t('fail')); return false; }
    setBusy(true);
    try {
      stamp = await LIVE.save(cleaned, stamp);
      prev = isUndo ? null : doc;
      doc = cleaned;
      setBusy(false);
      return true;
    } catch (error) {
      setBusy(false);
      if (error.message === 'stale') { await load(); toast(t('stale')); } else { toast(t('fail')); }
      return false;
    }
  }
  async function done(next) {
    if (!await put(next)) { return; }
    form = null;
    market = null;
    armed = '';
    render();
    toast(t('saved'), true);
  }

  /* ---------- pieces of a form ---------- */
  const field = (attr, key, label, value, extra, hint) => '<label class="field"><span>' + label + '</span><input ' + attr + '="' + key + '" value="' + esc(value) + '" ' + (extra || '') + '>' + (hint ? '<small>' + hint + '</small>' : '') + '</label>';
  const pick = (attr, key, label, options, value) => '<label class="field"><span>' + label + '</span><select ' + attr + '="' + key + '">' +
    options.map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>';
  const tick = (attr, key, label, sub, on) => '<label class="tick"><input type="checkbox" ' + attr + '="' + key + '"' + (on ? ' checked' : '') + '><span><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></label>';
  const moneyPair = (key, usd) =>
    '<label class="field"><span>' + t('priceLbp') + '</span><input inputmode="numeric" dir="ltr" autocomplete="off" data-money="' + key + '" data-cur="lbp" value="' + (usd ? fmt(lbpOf(usd)) : '') + '"></label>' +
    '<label class="field"><span>' + t('priceUsd') + '</span><input inputmode="decimal" dir="ltr" autocomplete="off" data-money="' + key + '" data-cur="usd" value="' + (usd ? money2(usd) : '') + '"></label>';

  /* ---------- products ---------- */
  function vProducts() {
    const states = [['', 'allStates'], ['offer', 'onOffer'], ['out', 'outStock'], ['hid', 'hidden']].map((s) => [s[0], t(s[1])]);
    return '<div class="tools"><label class="find">' + ICON.search + '<input id="q" type="search" value="' + esc(q) + '" placeholder="' + esc(t('search')) + '" autocomplete="off" enterkeyhint="search"></label>' +
      '<div class="filters"><select id="fCat" aria-label="' + t('section') + '">' + [['', t('allSections')]].concat(doc.cats.map((c) => [c.id, nm(c)])).map((o) => '<option value="' + o[0] + '"' + (o[0] === fCat ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>' +
      '<select id="fState" aria-label="' + t('allStates') + '">' + states.map((o) => '<option value="' + o[0] + '"' + (o[0] === fState ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div></div>' +
      '<p class="count" id="count"></p><div class="rows" id="rows"></div>' +
      '<button type="button" class="fab" data-new="product">' + ICON.plus + '<span>' + t('addProduct') + '</span></button>';
  }
  function productRow(p) {
    const c = catOf(p.cat);
    const states = [];
    if (p.was) { states.push('<em class="s-offer">' + t('onOffer') + ' <span dir="ltr">−' + Math.round((p.was - p.usd) / p.was * 100) + '%</span></em>'); }
    if (p.out) { states.push('<em class="s-out">' + t('outStock') + '</em>'); }
    if (p.hid || c.hid) { states.push('<em class="s-hid">' + t('hidden') + '</em>'); }
    return '<button type="button" class="row' + (p.hid || c.hid ? ' dim' : '') + '" data-edit="' + p.id + '">' + thumb(srcOf(p), c.tint) +
      '<span class="what"><b>' + esc(nm(p)) + '</b><small>' + esc(nm(c)) + ' · ' + esc(unitText(p)) + '</small>' + (states.length ? '<small class="states">' + states.join('') + '</small>' : '') + '</span>' +
      '<span class="tag' + (p.was ? ' offer' : '') + '"><b>' + fmt(lbpOf(p.usd)) + '</b><i>' + t('cur') + '</i><small dir="ltr">$' + p.usd.toFixed(2) + '</small></span></button>';
  }
  // Only the list is redrawn while a word is typed, so the cursor never leaves the search box.
  function drawRows() {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const hits = doc.products.filter((p) => {
      if (fCat && p.cat !== fCat) { return false; }
      if (fState === 'offer' && !p.was) { return false; }
      if (fState === 'out' && !p.out) { return false; }
      if (fState === 'hid' && !p.hid && !catOf(p.cat).hid) { return false; }
      const hay = norm(p.en + ' ' + p.ar);
      return words.every((word) => hay.includes(word));
    });
    $('count').textContent = t('count')(hits.length);
    $('rows').innerHTML = hits.length ? hits.map(productRow).join('') : '<p class="blank">' + t('empty') + '</p>';
  }
  function openProduct(id) {
    const p = doc.products.find((x) => x.id === id);
    if (!p && !doc.cats.length) { toast(t('needSection')); return; }
    const custom = p && Array.isArray(p.unit);
    form = p
      ? { kind: 'product', isNew: false, id: p.id, en: p.en, ar: p.ar, cat: p.cat, unitKind: custom ? 'other' : p.unit, unitEn: custom ? p.unit[0] : '', unitAr: custom ? p.unit[1] : '',
        usd: p.usd, offer: !!p.was, was: p.was || null, out: !!p.out, hid: !!p.hid, pop: !!p.pop, deal: !!p.deal, cut: p.cut || '', pic: p.pic || '', nopic: !!p.nopic }
      : { kind: 'product', isNew: true, id: '', en: '', ar: '', cat: fCat || doc.cats[0].id, unitKind: 'piece', unitEn: '', unitAr: '', usd: null, offer: false, was: null,
        out: false, hid: false, pop: false, deal: false, cut: '', pic: '', nopic: true };
    armed = '';
    drawPanel();
  }
  function productForm() {
    const f = form;
    const src = f.pic || (f.nopic || f.isNew ? '' : 'img/p/' + f.id + '.webp');
    const units = LIVE.units.concat(['other']).map((u) => [u, t('unit_' + u)]);
    const names = field('data-f', 'ar', t('nameAr'), f.ar, 'dir="rtl" lang="ar" autocomplete="off"') + field('data-f', 'en', t('nameEn'), f.en, 'dir="ltr" lang="en" autocomplete="off"') +
      pick('data-f', 'cat', t('section'), doc.cats.map((c) => [c.id, nm(c)]), f.cat) + pick('data-f', 'unitKind', t('soldBy'), units, f.unitKind) +
      '<div class="pair" data-when="unitOther"' + (f.unitKind === 'other' ? '' : ' hidden') + '>' + field('data-f', 'unitAr', t('unitAr'), f.unitAr, 'dir="rtl" lang="ar" autocomplete="off"') + field('data-f', 'unitEn', t('unitEn'), f.unitEn, 'dir="ltr" lang="en" autocomplete="off"') + '</div>';
    const money = '<fieldset class="pair"><legend>' + t('price') + '</legend>' + moneyPair('usd', f.usd) + '</fieldset>' +
      tick('data-f', 'offer', t('offer'), t('offerSub'), f.offer) +
      '<fieldset class="pair" data-when="offer"' + (f.offer ? '' : ' hidden') + '><legend>' + t('wasPrice') + '</legend>' + moneyPair('was', f.was) + '</fieldset>';
    // A price change is the everyday job, so on a product that exists the price comes first; a new product starts with its name.
    return editor(t(f.isNew ? 'newProduct' : 'editProduct'),
      '<div class="pic-row">' + thumb(src, (catOf(f.cat) || { tint: '#EEF3EE' }).tint, 'big') +
      '<label class="btn ghost file">' + ICON.cam + '<span id="picLabel">' + t(src ? 'changePic' : 'addPic') + '</span><input type="file" accept="image/*" id="picFile"></label></div>' +
      (f.isNew ? names + money : money + names) +
      tick('data-f', 'out', t('out'), t('outSub'), f.out) + tick('data-f', 'hid', t('hid'), t('hidSub'), f.hid) +
      tick('data-f', 'pop', t('pop'), t('popSub'), f.pop) + tick('data-f', 'deal', t('deal'), t('dealSub'), f.deal) +
      pick('data-f', 'cut', t('cut'), [['', t('cutNone')]].concat(LIVE.cuts.map((k) => [k, t('cut_' + k)])), f.cut),
      !f.isNew, '');
  }
  function saveProduct() {
    const f = form;
    const en = f.en.trim();
    const ar = f.ar.trim();
    if (!en && !ar) { return fail('needName'); }
    if (!(f.usd > 0)) { return fail('needPrice'); }
    if (f.offer && !(f.was > f.usd)) { return fail('needWas'); }
    if (f.unitKind === 'other' && !f.unitEn.trim() && !f.unitAr.trim()) { return fail('needUnit'); }
    const next = clone(doc);
    const id = f.isNew ? freshId(en, next.products, 'p') : f.id;
    const p = { id: id, cat: f.cat, en: en, ar: ar, usd: f.usd, unit: f.unitKind === 'other' ? [f.unitEn.trim(), f.unitAr.trim()] : f.unitKind };
    if (f.offer) { p.was = f.was; }
    if (f.cut) { p.cut = f.cut; }
    if (f.pic) { p.pic = f.pic; } else if (f.nopic) { p.nopic = 1; }
    ['out', 'hid', 'pop', 'deal'].forEach((flag) => { if (f[flag]) { p[flag] = 1; } });
    if (p.deal) { next.products.forEach((other) => { delete other.deal; }); }   // one main offer at a time
    const at = next.products.findIndex((x) => x.id === id);
    if (at < 0) { next.products.push(p); } else { next.products[at] = p; }
    return done(next);
  }

  /* A picture from the phone becomes a small square the shop can show: at most 600 pixels a side and
     under 280 KB. WebP where the browser can write it, JPEG on white where it cannot. */
  async function shrink(file) {
    const bitmap = await createImageBitmap(file);
    for (const side of [600, 420, 300]) {
      const canvas = document.createElement('canvas');
      canvas.width = side;
      canvas.height = side;
      const ctx = canvas.getContext('2d');
      const scale = Math.min(side / bitmap.width, side / bitmap.height);
      const w = bitmap.width * scale;
      const h = bitmap.height * scale;
      for (const type of ['image/webp', 'image/jpeg']) {
        ctx.clearRect(0, 0, side, side);
        if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, side, side); }
        ctx.drawImage(bitmap, (side - w) / 2, (side - h) / 2, w, h);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.82));
        if (blob && blob.type === type && blob.size <= 280000) { return blob; }
      }
    }
    throw new Error('picture too large');
  }
  async function sendPicture(file) {
    if (!file || !form || busy) { return; }
    $('picLabel').textContent = t('picBusy');
    setBusy(true);
    try {
      const address = await LIVE.upload(await shrink(file));
      form.pic = address;
      form.nopic = false;
      panel.querySelector('.thumb.big').innerHTML = '<img src="' + esc(address) + '" alt="" width="96" height="96">';
      $('picLabel').textContent = t('changePic');
    } catch (error) {
      $('picLabel').textContent = t(form.pic ? 'changePic' : 'addPic');
      fail('picFail');
    }
    setBusy(false);
  }

  /* ---------- sections ---------- */
  function vSections() {
    return '<div class="rows">' + doc.cats.map((c, i) => {
      const n = doc.products.filter((p) => p.cat === c.id).length;
      return '<div class="row sec' + (c.hid ? ' dim' : '') + '"><span class="moves"><button type="button" class="ib" data-up="' + c.id + '" aria-label="' + t('up') + '"' + (i ? '' : ' disabled') + '>' + ICON.up + '</button>' +
        '<button type="button" class="ib" data-down="' + c.id + '" aria-label="' + t('down') + '"' + (i < doc.cats.length - 1 ? '' : ' disabled') + '>' + ICON.down + '</button></span>' +
        '<button type="button" class="sec-open" data-sec="' + c.id + '">' + thumb(coverOf(c), c.tint) + '<span class="what"><b>' + esc(nm(c)) + '</b><small>' + t('count')(n) + (c.hid ? ' · <em class="s-hid">' + t('hidden') + '</em>' : '') + '</small></span></button></div>';
    }).join('') + '</div><button type="button" class="fab" data-new="section">' + ICON.plus + '<span>' + t('addSection') + '</span></button>';
  }
  function openSection(id) {
    const c = catOf(id);
    form = c ? { kind: 'section', isNew: false, id: c.id, en: c.en, ar: c.ar, sen: c.sen === c.en ? '' : c.sen, sar: c.sar === c.ar ? '' : c.sar, tint: c.tint, img: c.img, hid: !!c.hid }
      : { kind: 'section', isNew: true, id: '', en: '', ar: '', sen: '', sar: '', tint: TINTS[doc.cats.length % TINTS.length], img: '', hid: false };
    armed = '';
    drawPanel();
  }
  function sectionForm() {
    const f = form;
    const mine = doc.products.filter((p) => p.cat === f.id);
    const swatches = (TINTS.includes(f.tint.toUpperCase()) || TINTS.includes(f.tint) ? TINTS : TINTS.concat([f.tint]));
    return editor(t(f.isNew ? 'newSection' : 'editSection'),
      field('data-f', 'ar', t('nameAr'), f.ar, 'dir="rtl" lang="ar" autocomplete="off"') + field('data-f', 'en', t('nameEn'), f.en, 'dir="ltr" lang="en" autocomplete="off"') +
      '<div class="pair">' + field('data-f', 'sar', t('shortAr'), f.sar, 'dir="rtl" lang="ar" autocomplete="off"', t('shortHint')) + field('data-f', 'sen', t('shortEn'), f.sen, 'dir="ltr" lang="en" autocomplete="off"') + '</div>' +
      '<fieldset class="swatches"><legend>' + t('colour') + '</legend>' + swatches.map((tint) =>
        '<label style="--tint:' + esc(tint) + '"><input type="radio" name="tint" data-f="tint" value="' + esc(tint) + '"' + (tint.toLowerCase() === f.tint.toLowerCase() ? ' checked' : '') + '><span></span></label>').join('') + '</fieldset>' +
      (mine.length ? pick('data-f', 'img', t('cover'), [['', t('coverNone')]].concat(mine.filter((p) => srcOf(p)).map((p) => [p.id, nm(p)])), f.img) : '') +
      tick('data-f', 'hid', t('secHid'), t('secHidSub'), f.hid),
      !f.isNew && !mine.length, !f.isNew && mine.length ? t('cantDel')(mine.length) : '');
  }
  function saveSection() {
    const f = form;
    const en = f.en.trim();
    const ar = f.ar.trim();
    if (!en && !ar) { return fail('needName'); }
    const next = clone(doc);
    const id = f.isNew ? freshId(en, next.cats, 's') : f.id;
    const c = { id: id, en: en, ar: ar, sen: f.sen.trim(), sar: f.sar.trim(), img: f.img, tint: f.tint };
    if (f.hid) { c.hid = 1; }
    const at = next.cats.findIndex((x) => x.id === id);
    if (at < 0) { next.cats.push(c); } else { next.cats[at] = c; }
    return done(next);
  }
  function moveSection(id, step) {
    const next = clone(doc);
    const at = next.cats.findIndex((c) => c.id === id);
    const to = at + step;
    if (at < 0 || to < 0 || to >= next.cats.length) { return; }
    next.cats.splice(to, 0, next.cats.splice(at, 1)[0]);
    done(next);
  }

  /* ---------- the editor shell ---------- */
  function editor(title, body, canDelete, deleteNote) {
    return '<form class="ed" data-form="' + form.kind + '" novalidate><header class="ed-top"><h2>' + title + '</h2><button type="button" class="ib" data-cancel aria-label="' + t('cancel') + '">' + ICON.x + '</button></header>' +
      '<div class="ed-body">' + body + '<p class="err" id="err" role="alert"></p>' + (deleteNote ? '<p class="fine">' + deleteNote + '</p>' : '') + '</div>' +
      '<footer class="ed-foot">' + (canDelete ? '<button type="button" class="link danger" data-del>' + t(armed === 'del' ? 'delSure' : 'del') + '</button>' : '<span></span>') +
      '<button type="submit" class="btn">' + t('save') + '</button></footer></form>';
  }
  function drawPanel() {
    panel.hidden = !form;
    root.classList.toggle('editing', !!form);
    panel.innerHTML = form ? (form.kind === 'product' ? productForm() : sectionForm()) : '';
    if (form) { panel.scrollTop = 0; }
  }
  function fail(key) {
    const box = document.getElementById(form ? 'err' : 'merr');
    if (box) { box.textContent = t(key); box.scrollIntoView({ block: 'nearest' }); }
    return false;
  }
  function remove() {
    const next = clone(doc);
    if (form.kind === 'product') { next.products = next.products.filter((p) => p.id !== form.id); } else { next.cats = next.cats.filter((c) => c.id !== form.id); }
    done(next);
  }

  /* ---------- market ---------- */
  function draftMarket() {
    const m = doc.market;
    return { rate: fmt(doc.rate), whatsapp: m.whatsapp, phone: m.phone, instagram: m.instagram, minOrderUsd: m.minOrderUsd ? String(m.minOrderUsd) : '0',
      areas: m.areas.map((a) => ({ id: a.id, ar: a.ar, en: a.en, fee: String(a.feeUsd) })), hoursOn: !!m.hours, open: m.hours ? m.hours.open : 8, close: m.hours ? m.hours.close : 21 };
  }
  function vMarket() {
    const m = market || (market = draftMarket());
    const hour = (from, to) => Array.from({ length: to - from + 1 }, (unused, i) => [from + i, (from + i) + ':00']);
    return '<form class="mk" data-form="market" novalidate>' +
      '<section><h2>' + t('rate') + '</h2><label class="rate"><span dir="ltr">1 $ =</span><input inputmode="numeric" dir="ltr" autocomplete="off" data-m="rate" value="' + esc(m.rate) + '" aria-label="' + t('rate') + '"><span>' + t('cur') + '</span></label><p class="fine" id="rateEx"></p></section>' +
      '<section><h2>' + t('contact') + '</h2>' + field('data-m', 'whatsapp', t('whatsapp'), m.whatsapp, 'inputmode="tel" dir="ltr" autocomplete="off" placeholder="961 3 123 456"', t('waHint')) +
      field('data-m', 'phone', t('phone'), m.phone, 'inputmode="tel" dir="ltr" autocomplete="off" placeholder="+961 3 123 456"') +
      field('data-m', 'instagram', t('instagram'), m.instagram, 'dir="ltr" autocomplete="off" autocapitalize="none" placeholder="soussafreshmarket"') + '</section>' +
      '<section><h2>' + t('delivery') + '</h2>' + field('data-m', 'minOrderUsd', t('minOrder'), m.minOrderUsd, 'inputmode="decimal" dir="ltr" autocomplete="off"', t('minHint')) +
      '<h3>' + t('areas') + '</h3>' + (m.areas.length ? m.areas.map((a, i) => '<div class="area">' +
        '<input data-area="' + i + ':ar" value="' + esc(a.ar) + '" dir="rtl" lang="ar" autocomplete="off" placeholder="' + esc(t('areaAr')) + '" aria-label="' + esc(t('areaAr')) + '">' +
        '<input data-area="' + i + ':en" value="' + esc(a.en) + '" dir="ltr" lang="en" autocomplete="off" placeholder="' + esc(t('areaEn')) + '" aria-label="' + esc(t('areaEn')) + '">' +
        '<input data-area="' + i + ':fee" value="' + esc(a.fee) + '" dir="ltr" inputmode="decimal" autocomplete="off" placeholder="' + esc(t('fee')) + '" aria-label="' + esc(t('fee')) + '">' +
        '<button type="button" class="ib" data-area-del="' + i + '" aria-label="' + t('remove') + '">' + ICON.trash + '</button></div>').join('') : '<p class="fine">' + t('noAreas') + '</p>') +
      '<button type="button" class="btn ghost" data-area-add>' + ICON.plus + '<span>' + t('addArea') + '</span></button></section>' +
      '<section><h2>' + t('hours') + '</h2>' + tick('data-m', 'hoursOn', t('hoursOn'), t('hoursSub'), m.hoursOn) +
      '<div class="pair" data-when="hours"' + (m.hoursOn ? '' : ' hidden') + '>' + pick('data-m', 'open', t('opens'), hour(0, 23), m.open) + pick('data-m', 'close', t('closes'), hour(1, 24), m.close) + '</div></section>' +
      '<p class="err" id="merr" role="alert"></p><button type="submit" class="btn wide">' + t('saveMarket') + '</button>' +
      '<section class="demo"><h2>' + t('demo') + '</h2><p class="fine">' + t('restoreSub') + '</p><button type="button" class="btn ghost" data-restore>' + t(armed === 'restore' ? 'restoreSure' : 'restore') + '</button></section></form>';
  }
  // Shows what a new rate does to one real price, before it is saved.
  function rateExample() {
    const box = $('rateEx');
    const p = doc.products[0];
    const rate = toNum(market.rate);
    if (box) { box.textContent = p && rate && Math.round(rate) !== doc.rate ? t('rateEx')(nm(p), fmt(lbpOf(p.usd)), fmt(lbpAt(p.usd, rate))) : ''; }
  }
  function saveMarket() {
    const m = market;
    const rate = toNum(m.rate);
    const dial = (value) => /^[0-9+ ()-]{0,24}$/.test(value.trim());
    const insta = m.instagram.trim().replace(/^@/, '');
    if (!rate || rate < 1000 || rate > 10000000) { return fail('needRate'); }
    if (!dial(m.whatsapp) || !dial(m.phone)) { return fail('badNumber'); }
    if (!/^[A-Za-z0-9._]{0,30}$/.test(insta)) { return fail('badInsta'); }
    if (m.hoursOn && !(Number(m.close) > Number(m.open))) { return fail('badHours'); }
    const next = clone(doc);
    const areas = [];
    m.areas.forEach((a) => {
      if (!a.ar.trim() && !a.en.trim()) { return; }   // an empty line is simply left out
      areas.push({ id: a.id || freshId(a.en, areas.concat(m.areas.filter((x) => x.id)), 'a'), ar: a.ar.trim(), en: a.en.trim(), feeUsd: toNum(a.fee) || 0 });
    });
    next.rate = Math.round(rate);
    next.market = { whatsapp: m.whatsapp.trim(), phone: m.phone.trim(), instagram: insta, minOrderUsd: toNum(m.minOrderUsd) || 0, areas: areas,
      hours: m.hoursOn ? { open: Number(m.open), close: Number(m.close) } : null };
    return done(next);
  }

  /* ---------- drawing ---------- */
  function render() {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = root.dir;
    document.title = t('title') + ' · Soussa Fresh Market';
    $('title').textContent = t('title');
    $('note').textContent = t('openNote');
    $('shopLink').textContent = t('openShop');
    $('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    dock.innerHTML = ['products', 'sections', 'market'].map((key) => '<button type="button" data-tab="' + key + '" aria-current="' + (key === tab ? 'page' : 'false') + '">' + ICON[key] + '<span>' + t(key) + '</span></button>').join('');
    if (!doc) { return; }
    main.innerHTML = tab === 'products' ? vProducts() : tab === 'sections' ? vSections() : vMarket();
    if (tab === 'products') { drawRows(); }
    if (tab === 'market') { rateExample(); }
    drawPanel();
  }

  /* ---------- taps ---------- */
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-tab],[data-lang],[data-edit],[data-new],[data-sec],[data-up],[data-down],[data-cancel],[data-del],[data-undo],[data-retry],[data-area-add],[data-area-del],[data-restore]');
    if (!el || busy) { return; }
    const d = el.dataset;
    if ('tab' in d) { tab = d.tab; form = null; armed = ''; render(); window.scrollTo(0, 0); return; }
    if ('lang' in d) {
      lang = lang === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem('soussa-admin-lang', lang); } catch (e) { /* storage may be off */ }
      render();
      return;
    }
    if ('retry' in d) { load(); return; }
    if (!doc) { return; }
    if ('edit' in d) { openProduct(d.edit); return; }
    if ('new' in d) { if (d.new === 'product') { openProduct(''); } else { openSection(''); } return; }
    if ('sec' in d) { openSection(d.sec); return; }
    if ('up' in d) { moveSection(d.up, -1); return; }
    if ('down' in d) { moveSection(d.down, 1); return; }
    if ('cancel' in d) { form = null; armed = ''; drawPanel(); return; }
    if ('del' in d) {
      if (armed !== 'del') { armed = 'del'; el.textContent = t('delSure'); return; }   // a delete always takes two taps
      remove();
      return;
    }
    if ('undo' in d) {
      const back = prev;
      if (back) { put(back, true).then((ok) => { if (ok) { form = null; market = null; render(); toast(t('undone')); } }); }
      return;
    }
    if ('areaAdd' in d) { market.areas.push({ id: '', ar: '', en: '', fee: '0' }); render(); return; }
    if ('areaDel' in d) { market.areas.splice(Number(d.areaDel), 1); render(); return; }
    if ('restore' in d) {
      if (armed !== 'restore') { armed = 'restore'; el.textContent = t('restoreSure'); return; }
      done(clone(SAMPLE));
    }
  });
  root.addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy || !doc) { return; }
    const kind = event.target.getAttribute('data-form');
    if (kind === 'product') { saveProduct(); } else if (kind === 'section') { saveSection(); } else if (kind === 'market') { saveMarket(); }
  });
  root.addEventListener('input', (event) => {
    const el = event.target;
    const d = el.dataset;
    if (el.id === 'q') { q = el.value; drawRows(); return; }
    if (el.id === 'fCat') { fCat = el.value; drawRows(); return; }
    if (el.id === 'fState') { fState = el.value; drawRows(); return; }
    if (el.id === 'picFile') { return; }
    if (d.money && form) {
      // the two price boxes are one price: typing in either fills the other
      const n = toNum(el.value);
      const usd = n === null ? null : d.cur === 'lbp' ? Math.round(n / doc.rate * 10000) / 10000 : n;
      form[d.money] = usd;
      const twin = panel.querySelector('[data-money="' + d.money + '"][data-cur="' + (d.cur === 'lbp' ? 'usd' : 'lbp') + '"]');
      twin.value = usd ? (d.cur === 'lbp' ? money2(usd) : fmt(lbpOf(usd))) : '';
      return;
    }
    if (d.f && form) {
      form[d.f] = el.type === 'checkbox' ? el.checked : el.value;
      panel.querySelectorAll('[data-when]').forEach((box) => { box.hidden = !(box.dataset.when === 'offer' ? form.offer : form.unitKind === 'other'); });
      return;
    }
    if (d.m && market) {
      market[d.m] = el.type === 'checkbox' ? el.checked : el.value;
      if (d.m === 'rate') { rateExample(); }
      if (d.m === 'hoursOn') { main.querySelector('[data-when="hours"]').hidden = !market.hoursOn; }
      return;
    }
    if (d.area && market) { const at = d.area.split(':'); market.areas[Number(at[0])][at[1]] = el.value; }
  });
  root.addEventListener('change', (event) => { if (event.target.id === 'picFile') { sendPicture(event.target.files[0]); event.target.value = ''; } });
  root.addEventListener('error', (event) => { if (event.target.tagName === 'IMG') { event.target.style.visibility = 'hidden'; } }, true);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && form && !busy) { form = null; armed = ''; drawPanel(); } });

  render();
  if (LIVE && LIVE.on) { load(); } else { main.innerHTML = '<p class="blank">' + t('noLive') + '</p>'; }
}());
