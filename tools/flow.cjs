// Uses the app the way a shopper does, from a real web address, and checks what it does:
// the order screen and its message, kept orders, saved products, search, the phone's back button,
// the market's settings, an old saved state, and working without internet.
// Real taps and key presses only. Run: node tools/flow.cjs
const os = require('os');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || path.join(os.homedir(), '.nvm/versions/node/v16.20.2/lib/node_modules/playwright'));
const EXE = process.env.PLAYWRIGHT_BROWSER || path.join(os.homedir(), 'Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };

const server = http.createServer((req, res) => {
  const name = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
  if (name === '/embedded') {
    // the app inside a locked frame, the way a host page may show it: no storage, no history of its own, no worker
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<!DOCTYPE html><title>host</title><body style="margin:0"><iframe sandbox="allow-scripts allow-popups" src="/index.html#look-a" style="width:390px;height:844px;border:0"></iframe>');
    return;
  }
  const file = path.join(ROOT, name.endsWith('/') ? name + 'index.html' : name);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});

const fails = [];
let checks = 0;
const expect = (where, name, got, want) => { checks++; if (got !== want) { fails.push(`${where} · ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };
const has = (where, name, text, part) => { checks++; if (!String(text).includes(part)) { fails.push(`${where} · ${name}: ${JSON.stringify(part)} is not in ${JSON.stringify(String(text).slice(0, 400))}`); } };

// The market's settings as a test fills them. None of this is real.
const MARKET = { demo: false, whatsapp: '961 00 000 000', phone: '+961 00 000 000', instagram: 'soussafreshmarket', minOrderUsd: 10,
  areas: [{ id: 'z1', en: 'North side', ar: 'الجهة الشمالية', feeUsd: 2 }, { id: 'z2', en: 'South side', ar: 'الجهة الجنوبية', feeUsd: 0 }], hours: { open: 8, close: 21 } };

// A page that freezes would leave the browser waiting for ever: stop the whole run instead, as a failure.
const watchdog = setTimeout(() => {
  console.log(JSON.stringify({ checks, failed: fails.length + 1, fails: fails.concat(['the run did not finish in 6 minutes: a page froze or a step never returned']) }, null, 1));
  process.exit(1);
}, 6 * 60 * 1000);

(async () => {
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: EXE });

  // One shopper on one phone: her own storage, a fixed clock, and optionally the market's settings.
  const phone = async (opts) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Asia/Beirut', userAgent: opts.userAgent });
    // WhatsApp is never really opened: every try is counted and stopped.
    let waOpens = 0;
    await ctx.route(/wa\.me|whatsapp/, (route) => { waOpens += 1; route.abort(); });
    await ctx.route(/supabase\.co/, (route) => route.abort());   // the tests never read or write the live shop: the app then runs from data.js
    ctx.on('page', (popup) => { if (popup !== ctx.pages()[0]) { setTimeout(() => popup.close().catch(() => {}), 400); } });
    if (opts.config) { await ctx.route('**/config.js', (route) => route.fulfill({ contentType: 'application/javascript', body: 'window.SOUSSA_CONFIG = ' + JSON.stringify(opts.config) + ';' })); }
    // The offline worker would answer for the page and hide the settings and failures a test sets up, so only the offline test keeps it.
    if (!opts.worker) { await ctx.route('**/sw.js', (route) => route.abort()); }
    if (opts.noPicture) { await ctx.route('**/img/p/' + opts.noPicture + '.webp', (route) => route.abort()); }
    await ctx.addInitScript((iso) => {
      const fixed = new Date(iso).getTime();
      const Real = Date;
      window.Date = class extends Real { constructor(...args) { if (args.length) { super(...args); } else { super(fixed); } } static now() { return fixed; } };
    }, opts.clock || '2026-12-28T09:30:00');
    if (opts.stored !== undefined) { await ctx.addInitScript((stored) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('soussa-app-v1', stored); sessionStorage.setItem('seeded', '1'); } }, opts.stored); }
    const page = await ctx.newPage();
    page.setDefaultTimeout(7000);
    const errs = [];
    page.on('pageerror', (error) => errs.push(error.message));
    await page.goto(base + '#look-' + (opts.look || 'a'), { waitUntil: 'networkidle' });
    const app = {
      ctx, page, errs,
      waOpens: () => waOpens,
      route: () => page.evaluate(() => document.getElementById('app').dataset.route),
      state: () => page.evaluate(() => JSON.parse(localStorage.getItem('soussa-app-v1') || 'null')),
      href: async () => decodeURIComponent(await page.getAttribute('#waLink', 'href')),
      type: async (sel, text) => { await page.click(sel); await page.keyboard.type(text, { delay: 12 }); },
      tap: (sel) => page.click(sel),
      js: (sel) => page.evaluate((sel) => document.querySelector(sel).click(), sel),   // for a control that is moving or under the dock
      wait: (ms) => page.waitForTimeout(ms || 420),
      count: (sel) => page.evaluate((sel) => document.querySelectorAll(sel).length, sel),
      text: (sel) => page.evaluate((sel) => { const el = document.querySelector(sel); return el ? el.textContent : null; }, sel),
      focus: () => page.evaluate(() => document.activeElement && document.activeElement.id)
    };
    // puts tomatoes in the basket and opens the order screen
    app.toOrder = async (times) => {
      await app.js('#view [data-go="cat/veg"], #tab [data-tab="sections"]');
      await app.wait();
      if (await app.route() === 'sections') { await app.js('#view [data-go="cat/veg"]'); await app.wait(); }
      await app.tap('[data-add="tomatoes"]');
      for (let i = 0; i < (times || 0); i++) { await app.tap('[data-inc="tomatoes"]'); }
      await app.tap('#tab [data-tab="cart"]');
      await app.wait();
      await app.tap('#view [data-go="order"]');
      await app.wait();
    };
    return app;
  };

  // A step that cannot be done stops its own part only, and counts as a failure.
  const block = async (part) => { try { await part(); } catch (error) { fails.push('stopped: ' + String(error.message).split('\n').slice(0, 3).join(' ')); } };

  /* ---------- 1. a first order with nothing set by the market ---------- */
  await block(async () => {
    const w = 'first order';
    const a = await phone({});
    await a.tap('#app [data-pick-lang="en"]');
    await a.wait();
    expect(w, 'the home header shows the next real time', await a.text('.h-slot b'), 'This morning');
    await a.toOrder();
    expect(w, 'times on offer at 09:30', await a.page.evaluate(() => [...document.querySelectorAll('[data-when]')].map((el) => el.getAttribute('data-when')).join(' ')), 'asap d0am d0pm d0eve d1am d1pm d1eve');
    has(w, 'with no number WhatsApp asks for the chat', await a.page.getAttribute('#waLink', 'href'), 'https://wa.me/?text=');

    // sending with nothing filled in is stopped, and says what is missing
    await a.tap('#waLink');
    await a.wait(700);
    expect(w, 'an empty form is not sent', await a.route(), 'order');
    expect(w, 'and WhatsApp is not opened with half an order', a.waOpens(), 0);
    expect(w, 'no order is kept for a blocked send', (await a.state()).orders.length, 0);
    expect(w, 'name and address are marked', await a.count('.field.bad'), 2);
    expect(w, 'the cursor goes to the first marked box', await a.focus(), 'f-name');
    has(w, 'the name says what is wrong', await a.text('label[for="f-name"] .err'), 'Write your name');

    // the mark clears while typing, and the cursor stays
    await a.page.keyboard.type('Um Ali', { delay: 12 });
    expect(w, 'the name mark clears while typing', await a.count('label[for="f-name"].bad'), 0);
    expect(w, 'typing keeps the cursor', await a.focus(), 'f-name');
    await a.type('#f-phone', '12');
    await a.tap('#waLink');
    await a.wait(500);
    has(w, 'a short phone number is refused', await a.text('label[for="f-phone"] .err'), 'too short');
    await a.type('#f-phone', '3 456 78');
    expect(w, 'the phone mark clears', await a.count('label[for="f-phone"].bad'), 0);
    await a.type('#f-area', 'School street, Amal building, 3rd floor');
    await a.tap('[data-when="d0pm"]');
    await a.tap('[data-miss="swap"]');
    await a.tap('[data-pay="usd"]');
    await a.type('#f-note', 'ring twice');
    expect(w, 'choices keep what was typed', await a.page.inputValue('#f-area'), 'School street, Amal building, 3rd floor');

    const msg = await a.href();
    has(w, 'message: number', msg, 'New order S261228-1 · Soussa Fresh Market');
    has(w, 'message: name', msg, 'Name: Um Ali');
    has(w, 'message: phone', msg, 'Phone: 123 456 78');
    has(w, 'message: time', msg, 'Receive: Delivery · This afternoon');
    has(w, 'message: address', msg, 'Address: School street, Amal building, 3rd floor');
    has(w, 'message: line', msg, '1. Tomatoes · 1 kg');
    has(w, 'message: fee left to the market', msg, 'Delivery: The market confirms the fee');
    has(w, 'message: payment', msg, 'Payment: Cash on delivery · In dollars');
    has(w, 'message: missing choice', msg, 'If something is not available: Replace it with something similar');
    has(w, 'message: note', msg, 'Order note: ring twice');

    await a.tap('#waLink');
    await a.wait(800);
    expect(w, 'a complete order goes through', await a.route(), 'sent');
    expect(w, 'and WhatsApp is opened once', a.waOpens(), 1);
    has(w, 'the sent screen shows the number', await a.text('.sent-no'), 'S261228-1');
    const kept = await a.state();
    expect(w, 'the order is kept', kept.orders.length, 1);
    expect(w, 'with its number', kept.orders[0].n, 'S261228-1');
    has(w, 'and its message', kept.orders[0].msg, 'Order note: ring twice');
    expect(w, 'the basket is emptied', Object.keys(kept.cart).length, 0);
    expect(w, 'the note does not stay for the next order', kept.note, '');

    // the phone's back button
    await a.page.goBack();
    await a.wait();
    expect(w, 'back from the sent screen lands on home', await a.route(), 'home');
    await a.js('#view [data-go="cat/veg"]');
    await a.wait();
    await a.tap('[data-open="cucumber"]');
    await a.wait();
    expect(w, 'the product sheet is open', await a.count('.sheet-open'), 1);
    await a.page.goBack();
    await a.wait();
    expect(w, 'back closes the sheet', await a.count('.sheet-open'), 0);
    expect(w, 'and stays on the section', await a.route(), 'cat');
    await a.page.goBack();
    await a.wait();
    expect(w, 'back again returns home', await a.route(), 'home');
    await a.tap('#tab [data-tab="offers"]');
    await a.wait();
    await a.page.goBack();
    await a.wait();
    expect(w, 'back from another tab returns home', await a.route(), 'home');
    await a.js('#view [data-go="cat/veg"]');
    await a.wait();
    await a.tap('#view [data-back]');
    await a.wait();
    expect(w, 'the arrow on screen goes back too', await a.route(), 'home');

    // kept orders, and ordering again
    await a.tap('#tab [data-tab="me"]');
    await a.wait();
    has(w, 'Account counts the order', await a.text('[data-go="orders"]'), '1');
    await a.tap('[data-go="orders"]');
    await a.wait();
    expect(w, 'one order in the list', await a.count('.ord'), 1);
    has(w, 'with its number', await a.text('.ord'), 'S261228-1');
    await a.tap('.ord');
    await a.wait();
    has(w, 'the past order shows what was sent', await a.text('.past .bubble'), 'Name: Um Ali');
    await a.tap('[data-again="0"]');
    await a.wait();
    expect(w, 'order again opens the basket', await a.route(), 'cart');
    expect(w, 'with the same product', await a.count('.line'), 1);
    await a.tap('#view [data-go="order"]');
    await a.wait();
    has(w, 'the second order gets the next number', await a.href(), 'New order S261228-2');
    expect(w, 'the details are remembered', await a.page.inputValue('#f-name'), 'Um Ali');
    expect(w, 'the order note starts empty again', await a.page.inputValue('#f-note'), '');

    // saved products
    await a.page.goBack();
    await a.wait();
    await a.tap('.line-name');
    await a.wait();
    await a.tap('#sheet [data-fav="tomatoes"]');
    expect(w, 'the heart is pressed', await a.page.getAttribute('#sheet [data-fav="tomatoes"]', 'aria-pressed'), 'true');
    await a.tap('#sheet [data-close]');
    await a.wait();
    await a.tap('#tab [data-tab="me"]');
    await a.wait();
    await a.tap('[data-go="saved"]');
    await a.wait();
    expect(w, 'the saved list has the product', await a.count('#view .pc'), 1);
    await a.tap('#view .pc-name');
    await a.wait();
    await a.tap('#sheet [data-fav="tomatoes"]');
    await a.tap('#sheet [data-close]');
    await a.wait();
    expect(w, 'removing the heart empties the list', await a.count('#view .pc'), 0);
    expect(w, 'and shows the empty note', await a.count('#view .empty'), 1);

    // search: every word must match, and a search that led somewhere is remembered
    await a.tap('#tab [data-tab="home"]');
    await a.js('#view [data-go="search"]');
    await a.wait();
    await a.page.keyboard.type('tomatoes vegetables', { delay: 12 });
    expect(w, 'two words that both fit find it', await a.count('#results .pc') > 0, true);
    await a.page.keyboard.type(' zz', { delay: 12 });
    expect(w, 'a word that fits nothing finds nothing', await a.count('#results .none'), 1);
    for (let i = 0; i < 22; i++) { await a.page.keyboard.press('Backspace'); }
    await a.page.keyboard.type('bread', { delay: 12 });
    await a.tap('#results .pc-name');
    await a.wait();
    await a.tap('#sheet [data-close]');
    await a.wait();
    await a.tap('#q');
    for (let i = 0; i < 5; i++) { await a.page.keyboard.press('Backspace'); }
    has(w, 'the search is remembered', await a.text('[data-recent]'), 'bread');
    await a.tap('[data-recent]');
    expect(w, 'a remembered search fills the box', await a.page.inputValue('#q'), 'bread');
    expect(w, 'and the cursor is back in it', await a.focus(), 'q');
    for (let i = 0; i < 5; i++) { await a.page.keyboard.press('Backspace'); }
    await a.tap('[data-clear-recent]');
    expect(w, 'clear removes them', await a.count('[data-recent]'), 0);

    // no install offer on a desktop browser that made none
    await a.tap('#tab [data-tab="me"]');
    await a.wait();
    expect(w, 'no install section without an offer', await a.count('[data-install]'), 0);
    has(w, 'the sample note shows while it is a demo', await a.text('.proto'), 'sample products');

    // deleting everything takes two taps
    await a.tap('#view [data-restart]');
    expect(w, 'one tap deletes nothing', (await a.state()).orders.length, 1);
    await a.tap('#view [data-restart]');
    await a.wait();
    expect(w, 'the second tap starts over', await a.route(), 'welcome');
    expect(w, 'and the orders are gone', (await a.state()).orders.length, 0);
    expect(w, 'no page errors', a.errs.join('; '), '');
    await a.ctx.close();
  });

  /* ---------- 2. the market has filled its settings; it is 22:30 and the market is closed ---------- */
  await block(async () => {
    const w = 'market settings';
    const a = await phone({ config: MARKET, clock: '2026-12-28T22:30:00', look: 'c' });
    await a.tap('#app [data-pick-lang="en"]');
    await a.wait();
    await a.toOrder();
    expect(w, 'late in the evening only tomorrow is on offer', await a.page.evaluate(() => [...document.querySelectorAll('[data-when]')].map((el) => el.getAttribute('data-when')).join(' ')), 'asap d1am d1pm d1eve');
    has(w, 'it says the market is closed and when it opens', await a.text('.form'), 'opens at 8:00');
    has(w, 'a small basket is told the minimum', await a.text('.hint.warn'), 'Delivery starts from 895,000 L.L');
    await a.type('#f-name', 'Um Ali');
    await a.type('#f-area', 'School street 3');
    await a.tap('#waLink');
    await a.wait(600);
    expect(w, 'below the minimum nothing is sent', await a.route(), 'order');
    has(w, 'the area is asked for', await a.text('label[for="f-zone"] .err'), 'Choose your area');
    await a.page.selectOption('#f-zone', 'z1');
    await a.wait(300);
    expect(w, 'choosing the area keeps the cursor on it', await a.focus(), 'f-zone');
    await a.tap('#waLink');
    await a.wait(600);
    expect(w, 'still below the minimum with every box filled', await a.route(), 'order');
    expect(w, 'and WhatsApp stays closed below the minimum', a.waOpens(), 0);
    expect(w, 'and no order is kept', (await a.state()).orders.length, 0);
    await a.tap('[data-mode="pickup"]');
    expect(w, 'pick-up has no minimum', await a.count('.hint.warn'), 0);
    expect(w, 'pick-up asks for no address', await a.count('#f-area'), 0);
    await a.tap('[data-mode="delivery"]');
    // a bigger basket: 11 kg of tomatoes
    await a.page.goBack();
    await a.wait();
    for (let i = 0; i < 20; i++) { await a.tap('[data-inc="tomatoes"]'); }
    await a.tap('#view [data-go="order"]');
    await a.wait();
    expect(w, 'above the minimum the note is gone', await a.count('.hint.warn'), 0);
    const sums = await a.page.evaluate(() => [...document.querySelectorAll('.sum p b')].map((el) => Number(el.firstChild.textContent.replace(/\D/g, ''))));
    expect(w, 'the fee of the area is shown', sums[1], 179000);
    expect(w, 'the three amounts on screen add up exactly', sums[0] + sums[1], sums[2]);
    const usd = await a.page.evaluate(() => Number(document.querySelector('.sum-total small').textContent.replace('$', '')));
    const basket = await a.page.evaluate(() => { const state = JSON.parse(localStorage.getItem('soussa-app-v1')); return window.SOUSSA.products.find((p) => p.id === 'tomatoes').usd * state.cart.tomatoes.q; });
    expect(w, 'the total is the basket plus the fee', usd, Math.round((basket + 2) * 100) / 100);
    const msg = await a.href();
    has(w, 'the order goes to the market\'s number', await a.page.getAttribute('#waLink', 'href'), 'https://wa.me/96100000000?text=');
    has(w, 'message: area', msg, 'Area: North side');
    has(w, 'message: fee', msg, 'Delivery: 179,000 L.L');
    await a.page.selectOption('#f-zone', 'z2');
    await a.wait(300);
    has(w, 'an area with no fee says so', await a.href(), 'Delivery: Free');
    await a.tap('#waLink');
    await a.wait(800);
    expect(w, 'the order goes through', await a.route(), 'sent');
    await a.tap('#view [data-tab="home"]');
    await a.tap('#tab [data-tab="me"]');
    await a.wait();
    expect(w, 'the call row dials the number', await a.page.getAttribute('.me a[href^="tel:"]', 'href'), 'tel:+96100000000');
    has(w, 'the hours are shown', await a.text('.me'), 'Every day, 8:00 to 21:00');
    expect(w, 'the area is a choice in Account too', await a.page.inputValue('#m-zone'), 'z2');
    expect(w, 'no sample note once it is not a demo', (await a.text('.proto')).includes('sample products'), false);
    expect(w, 'no page errors', a.errs.join('; '), '');
    await a.ctx.close();
  });

  /* ---------- 3. the same in Arabic ---------- */
  await block(async () => {
    const w = 'arabic';
    const a = await phone({ look: 'e', config: MARKET, clock: '2026-12-28T15:10:00' });
    await a.tap('#app [data-pick-lang="ar"]');
    await a.wait();
    await a.toOrder(20);
    expect(w, 'the screen reads right to left', await a.page.getAttribute('#app', 'dir'), 'rtl');
    expect(w, 'times on offer at 15:10', await a.page.evaluate(() => [...document.querySelectorAll('[data-when]')].map((el) => el.getAttribute('data-when')).join(' ')), 'asap d0eve d1am d1pm d1eve');
    await a.type('#f-name', 'أم علي');
    await a.type('#f-area', 'شارع المدرسة، بناية الأمل');
    await a.type('#f-phone', '03 123 456');
    await a.page.selectOption('#f-zone', 'z1');
    await a.wait(300);
    const msg = await a.href();
    has(w, 'message: number', msg, 'طلب جديد S261228-1');
    has(w, 'message: name', msg, 'الاسم: أم علي');
    has(w, 'message: the phone number is kept in the order it was typed', msg, 'الهاتف: \u206603 123 456\u2069');
    has(w, 'message: area', msg, 'المنطقة: الجهة الشمالية');
    has(w, 'message: payment', msg, 'الدفع: نقداً عند التوصيل · بالليرة');
    has(w, 'message: missing choice', msg, 'إذا لم يتوفّر أحد الأغراض: اتصلوا بي');
    await a.tap('#waLink');
    await a.wait(800);
    expect(w, 'the order goes through', await a.route(), 'sent');
    expect(w, 'no page errors', a.errs.join('; '), '');
    await a.ctx.close();
  });

  /* ---------- 4. a phone that used the first version, and a phone with a damaged save ---------- */
  await block(async () => {
    const w = 'old save';
    const old = { lang: 'en', look: 'a', cart: {}, profile: { name: 'Old name', area: 'Old street 1', mode: 'delivery', when: 't1' }, last: { tomatoes: { q: 1.5, opts: {}, note: '' }, 'gone-product': { q: 1, opts: {}, note: '' } } };
    const a = await phone({ stored: JSON.stringify(old) });
    await a.wait();
    expect(w, 'it opens on home', await a.route(), 'home');
    await a.tap('#tab [data-tab="me"]');
    await a.wait();
    expect(w, 'the old name is kept', await a.page.inputValue('#m-name'), 'Old name');
    await a.tap('[data-go="orders"]');
    await a.wait();
    expect(w, 'the old last order becomes an order', await a.count('.ord'), 1);
    await a.tap('.ord');
    await a.wait();
    await a.tap('[data-again="0"]');
    await a.wait();
    expect(w, 'a product that left the catalogue is skipped', await a.count('.line'), 1);
    await a.tap('#view [data-go="order"]');
    await a.wait();
    expect(w, 'an old time choice falls back', await a.page.getAttribute('[data-when="asap"]', 'aria-pressed'), 'true');
    expect(w, 'no page errors', a.errs.join('; '), '');
    await a.ctx.close();
    // an order that holds a product the market no longer sells
    const now = { lang: 'en', look: 'a', cart: {}, seq: 4, orders: [{ n: 'S261220-4', at: 1797700000000, usd: 3, msg: 'the old message',
      lines: { tomatoes: { q: 1, opts: {}, note: '' }, 'gone-product': { q: 2, opts: {}, note: '' } } }] };
    const c = await phone({ stored: JSON.stringify(now) });
    await c.wait();
    await c.tap('#tab [data-tab="cart"]');
    await c.wait();
    await c.tap('#view [data-usual]');
    await c.wait(250);
    expect(w, 'ordering again skips a product that is gone', await c.count('.line'), 1);
    has(w, 'and says so', await c.text('#toast'), 'no longer sold');
    await c.tap('#view [data-go="order"]');
    await c.wait();
    await c.type('#f-name', 'Um Ali');
    await c.type('#f-area', 'School street 3');
    has(w, 'the next number follows the last one', await c.href(), 'New order S261228-5');
    expect(w, 'no page errors with a gone product', c.errs.join('; '), '');
    await c.ctx.close();
    const b = await phone({ stored: '{not json' });
    await b.wait();
    expect(w, 'a damaged save starts from the welcome screen', await b.route(), 'welcome');
    expect(w, 'no page errors with a damaged save', b.errs.join('; '), '');
    await b.ctx.close();
  });

  /* ---------- 5. installable, and working without internet ---------- */
  await block(async () => {
    const w = 'offline';
    const a = await phone({ worker: true });
    await a.tap('#app [data-pick-lang="en"]');
    await a.wait();
    const manifest = await a.page.evaluate(async () => { const res = await fetch(document.querySelector('link[rel="manifest"]').href); return res.ok ? res.json() : null; });
    expect(w, 'the manifest loads', manifest && manifest.display, 'standalone');
    const icons = await a.page.evaluate(async (list) => Promise.all(list.map((icon) => fetch(icon.src).then((res) => res.ok))), manifest.icons);
    expect(w, 'every icon in it exists', icons.every(Boolean), true);
    expect(w, 'the offline worker starts', await a.page.evaluate(() => navigator.serviceWorker.ready.then((reg) => !!reg.active)), true);
    await a.js('#view [data-go="cat/veg"]');
    await a.wait(900);
    await a.tap('[data-add="tomatoes"]');
    await a.page.reload({ waitUntil: 'networkidle' });   // a second visit: now every file comes through the worker and is kept
    await a.wait();
    await a.ctx.setOffline(true);
    await a.page.reload({ waitUntil: 'load' });
    await a.wait(900);
    expect(w, 'without internet the app still opens', await a.route(), 'home');
    expect(w, 'and still has the basket', await a.text('#badge'), '1');
    await a.tap('#tab [data-tab="cart"]');
    await a.wait();
    expect(w, 'the basket opens offline', await a.count('.line'), 1);
    expect(w, 'a picture seen before still shows offline', await a.page.evaluate(() => { const img = document.querySelector('.line-well img'); return img.complete && img.naturalWidth > 0; }), true);
    await a.ctx.setOffline(false);
    expect(w, 'no page errors', a.errs.join('; '), '');
    await a.ctx.close();
  });

  /* ---------- 6. an iPhone is told how to install ---------- */
  await block(async () => {
    const w = 'iphone';
    const a = await phone({ noPicture: 'cucumber', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' });
    await a.tap('#app [data-pick-lang="en"]');
    await a.wait();
    await a.js('#view [data-go="cat/veg"]');
    await a.wait(900);
    expect(w, 'a picture that fails leaves a quiet tile', await a.page.evaluate(() => document.querySelector('img[src$="cucumber.webp"]').classList.contains('gone')), true);
    expect(w, 'a picture that loads is left alone', await a.page.evaluate(() => document.querySelector('img[src$="tomatoes.webp"]').classList.contains('gone')), false);
    await a.tap('#tab [data-tab="me"]');
    await a.wait();
    has(w, 'the install steps are written out', await a.text('.me'), 'Add to Home Screen');
    expect(w, 'no page errors', a.errs.join('; '), '');
    await a.ctx.close();
  });

  /* ---------- 7. shown inside a locked frame of another page ---------- */
  await block(async () => {
    const w = 'embedded';
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await ctx.route(/wa\.me|whatsapp/, (route) => route.abort());
    const page = await ctx.newPage();
    page.setDefaultTimeout(7000);
    const errs = [];
    page.on('pageerror', (error) => errs.push(error.message));
    await page.goto(base + 'embedded', { waitUntil: 'networkidle' });
    const frame = page.frames()[1];
    const route = () => frame.evaluate(() => document.getElementById('app').dataset.route);
    const js = (sel) => frame.evaluate((sel) => document.querySelector(sel).click(), sel);
    await frame.click('#app [data-pick-lang="en"]');
    await page.waitForTimeout(420);
    expect(w, 'it opens without storage', await route(), 'home');
    await js('#view [data-go="cat/veg"]');
    await page.waitForTimeout(420);
    await frame.click('[data-add="tomatoes"]');
    await frame.click('#view [data-back]');
    await page.waitForTimeout(900);
    expect(w, 'the arrow on screen still goes back', await route(), 'home');
    await frame.click('#tab [data-tab="cart"]');
    await page.waitForTimeout(420);
    await frame.click('#view [data-go="order"]');
    await page.waitForTimeout(420);
    await frame.click('#f-name');
    await page.keyboard.type('Um Ali', { delay: 12 });
    await frame.click('#f-area');
    await page.keyboard.type('School street 3', { delay: 12 });
    has(w, 'the message is built', decodeURIComponent(await frame.getAttribute('#waLink', 'href')), 'Name: Um Ali');
    await frame.click('#waLink');
    await page.waitForTimeout(900);
    expect(w, 'the order goes through', await route(), 'sent');
    await frame.click('#view [data-tab="home"]');
    await frame.click('#tab [data-tab="me"]');
    await page.waitForTimeout(420);
    await frame.click('#view [data-go="orders"]');
    await page.waitForTimeout(420);
    expect(w, 'the order is listed for this visit', await frame.evaluate(() => document.querySelectorAll('.ord').length), 1);
    expect(w, 'no page errors', errs.join('; '), '');
    await ctx.close();
  });

  await browser.close();
  server.close();
  clearTimeout(watchdog);
  console.log(JSON.stringify({ checks, failed: fails.length, fails }, null, 1));
  process.exit(fails.length ? 1 : 0);
})().catch((error) => { console.error('FLOW FAILED', error); server.close(); process.exit(1); });
