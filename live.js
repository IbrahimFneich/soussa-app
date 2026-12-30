/* The live shop: the one place the market's admin panel writes to and every shopper's phone reads from.

   The whole shop is one document: the L.L rate, the sections, the products and the market's settings.
   It sits in one row of a small database (config.js says where). The shopper's app starts from the copy
   it kept last time, or from data.js the first time, and then asks for the newest one.

   Nothing that comes from the database is trusted. clean() rebuilds the document field by field, and
   what does not fit the rules is dropped. That is what keeps a product name from carrying code into the
   page, since the admin panel is open in this demo. Both the app and the admin panel use the same clean(). */
(function () {
  'use strict';

  const CFG = window.SOUSSA_CONFIG || {};
  const BASE = String(CFG.liveUrl || '').replace(/\/+$/, '');
  const API_KEY = String(CFG.liveKey || '');
  const ROW = BASE + '/rest/v1/shop?id=eq.live';
  const PICS = BASE + '/storage/v1/object/public/pictures/';
  const KEPT = 'soussa-live-v1';
  const UNITS = ['kg', 'kgm', 'bunch', 'piece'];
  const CUTS = ['mince', 'slice', 'whole', 'fish', 'chicken'];
  const TINT = '#EEF3EE';

  /* ---------- the rules ---------- */
  // Plain words only: no control characters and none of the characters that can open a tag or close an attribute.
  const text = (value, max) => String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f<>"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  const slug = (value) => (typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,39}$/.test(value) ? value : '');
  const num = (value, min, max) => { const n = typeof value === 'number' ? value : NaN; return n >= min && n <= max ? n : null; };
  const list = (value, max) => (Array.isArray(value) ? value.slice(0, max) : []);
  const both = (row, max) => { const en = text(row.en, max); const ar = text(row.ar, max); return en || ar ? { en: en || ar, ar: ar || en } : null; };
  const picture = (value) => (BASE && typeof value === 'string' && value.indexOf(PICS) === 0 && /^[A-Za-z0-9._-]{1,80}$/.test(value.slice(PICS.length)) ? value : '');

  function cleanMarket(raw) {
    const m = raw && typeof raw === 'object' ? raw : {};
    const dial = (value) => (/^[0-9+ ()-]{0,24}$/.test(String(value || '')) ? String(value || '').trim() : '');
    const seen = Object.create(null);
    const areas = [];
    list(m.areas, 40).forEach((row) => {
      const names = row && typeof row === 'object' ? both(row, 40) : null;
      const id = names ? slug(row.id) : '';
      if (!id || seen[id]) { return; }
      seen[id] = true;
      areas.push({ id: id, en: names.en, ar: names.ar, feeUsd: num(row.feeUsd, 0, 1000) || 0 });
    });
    const open = m.hours ? num(m.hours.open, 0, 23) : null;
    const close = m.hours ? num(m.hours.close, 1, 24) : null;
    return {
      whatsapp: dial(m.whatsapp), phone: dial(m.phone),
      instagram: /^[A-Za-z0-9._]{0,30}$/.test(String(m.instagram || '')) ? String(m.instagram || '') : '',
      minOrderUsd: num(m.minOrderUsd, 0, 10000) || 0,
      areas: areas,
      hours: open !== null && close !== null && close > open ? { open: open, close: close } : null
    };
  }

  /* Returns the document rebuilt by the rules, or null when it cannot be a shop at all.
     forShop leaves out what the admin has hidden, which is how the shopper's app asks for it. */
  function clean(raw, forShop) {
    if (!raw || typeof raw !== 'object') { return null; }
    const rate = num(raw.rate, 1000, 10000000);
    if (rate === null) { return null; }
    const cats = [];
    // Look-ups with no inherited names: on a plain {} the word "constructor" would count as a section that exists.
    const catSeen = Object.create(null);
    list(raw.cats, 60).forEach((row) => {
      const names = row && typeof row === 'object' ? both(row, 40) : null;
      const id = names ? slug(row.id) : '';
      if (!id || catSeen[id]) { return; }
      const cat = { id: id, en: names.en, ar: names.ar, img: slug(row.img), tint: /^#[0-9a-fA-F]{6}$/.test(row.tint) ? row.tint : TINT,
        sen: text(row.sen, 24) || names.en, sar: text(row.sar, 24) || names.ar };
      if (row.hid) { if (forShop) { return; } cat.hid = 1; }
      catSeen[id] = true;
      cats.push(cat);
    });
    const products = [];
    const seen = Object.create(null);
    list(raw.products, 3000).forEach((row) => {
      const names = row && typeof row === 'object' ? both(row, 60) : null;
      const id = names ? slug(row.id) : '';
      const usd = names ? num(row.usd, 0.0001, 100000) : null;
      const cat = names ? slug(row.cat) : '';
      if (!id || seen[id] || usd === null || !cat || !catSeen[cat] || (forShop && row.hid)) { return; }
      const p = { id: id, cat: cat, en: names.en, ar: names.ar, usd: usd };
      if (Array.isArray(row.unit)) {
        const unit = both({ en: row.unit[0], ar: row.unit[1] }, 20);
        p.unit = unit ? [unit.en, unit.ar] : 'piece';
      } else { p.unit = UNITS.includes(row.unit) ? row.unit : 'piece'; }
      const was = num(row.was, 0.0001, 100000);
      if (was !== null && was > usd) { p.was = was; }
      if (CUTS.includes(row.cut)) { p.cut = row.cut; }
      const pic = picture(row.pic);
      if (pic) { p.pic = pic; } else if (row.nopic) { p.nopic = 1; }
      ['pop', 'deal', 'out'].forEach((flag) => { if (row[flag]) { p[flag] = 1; } });
      if (row.hid) { p.hid = 1; }
      seen[id] = true;
      products.push(p);
    });
    if (forShop && (!cats.length || !products.length)) { return null; }
    return { rate: Math.round(rate), cats: cats, products: products, market: cleanMarket(raw.market) };
  }

  /* ---------- the copy kept on the phone ---------- */
  function kept() {
    try { const row = JSON.parse(localStorage.getItem(KEPT) || 'null'); return row && row.doc ? row : null; } catch (e) { return null; }
  }
  function keep(row) { try { localStorage.setItem(KEPT, JSON.stringify({ stamp: row.stamp, doc: row.doc })); } catch (e) { /* storage may be off */ } }

  /* ---------- the database ---------- */
  async function ask(url, options) {
    const o = options || {};
    const res = await fetch(url, Object.assign({}, o, { cache: 'no-store', headers: Object.assign({ apikey: API_KEY, Authorization: 'Bearer ' + API_KEY }, o.headers || {}) }));
    if (!res.ok) { throw new Error('live ' + res.status); }
    return res.json();
  }
  // The newest document and the number of the save that made it.
  async function read() {
    const rows = await ask(ROW + '&select=stamp,doc');
    if (!rows.length) { throw new Error('live empty'); }
    return rows[0];
  }
  async function stampNow() { const rows = await ask(ROW + '&select=stamp'); return rows.length ? rows[0].stamp : 0; }
  /* Saves the document only if nobody saved since `stamp`. Returns the new stamp; throws 'stale' when
     somebody did, so one admin never silently overwrites another. */
  async function save(doc, stamp) {
    const rows = await ask(ROW + '&stamp=eq.' + Number(stamp) + '&select=stamp', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify({ doc: doc })
    });
    if (!rows.length) { throw new Error('stale'); }
    return rows[0].stamp;
  }
  // Stores one picture and returns the address the shop shows it from.
  async function upload(blob) {
    const name = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.' + ({ 'image/jpeg': 'jpg', 'image/png': 'png' }[blob.type] || 'webp');
    // the name is never reused, so phones may keep the picture for good
    await ask(BASE + '/storage/v1/object/pictures/' + name, { method: 'POST', headers: { 'Content-Type': blob.type || 'image/webp', 'Cache-Control': 'max-age=31536000' }, body: blob });
    return PICS + name;
  }

  /* Calls onShop with a checked document when the app opens and whenever the market has saved since.
     One tiny question every 20 seconds while the app is on screen; the document is fetched only when
     its stamp has changed. Without internet nothing happens and the kept copy stays. */
  function watch(onShop) {
    if (!BASE || !API_KEY) { return; }
    let known = (kept() || {}).stamp || 0;
    let busy = false;
    const check = async () => {
      if (busy || document.hidden) { return; }
      busy = true;
      try {
        if (!known || await stampNow() !== known) {
          const row = await read();
          known = row.stamp;
          const shop = clean(row.doc, true);
          if (shop) { keep(row); onShop(shop); }
        }
      } catch (e) { /* no internet, or the database is asleep: the kept copy stays */ }
      busy = false;
    };
    check();
    setInterval(check, 20000);
    document.addEventListener('visibilitychange', check);
  }

  // Before the app starts: put the copy kept last time in place of the built-in sample, so it opens on the market's real shelf.
  const last = kept();
  const shop = last ? clean(last.doc, true) : null;
  if (shop && BASE) {
    window.SOUSSA = { rate: shop.rate, cats: shop.cats, products: shop.products };
    window.SOUSSA_CONFIG = Object.assign({}, CFG, shop.market);
  }

  window.SOUSSA_LIVE = { on: !!(BASE && API_KEY), clean: clean, read: read, save: save, upload: upload, watch: watch, units: UNITS, cuts: CUTS };
}());
