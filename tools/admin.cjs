// The admin panel and the shop together, the way the market and a shopper use them:
// the market changes something in admin.html, and the shop on another page shows it.
// Real taps and key presses only. The live database is never touched: a stand-in with the same
// rules (one row, a stamp that counts the saves, a stale save changes nothing) answers in its place.
// Run: node tools/admin.cjs        One part only: ONLY=price node tools/admin.cjs  (price, product, sections, market, failures, hostile, shop)
const os = require('os');
const fs = require('fs');
const http = require('http');
const path = require('path');
const zlib = require('zlib');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || path.join(os.homedir(), '.nvm/versions/node/v16.20.2/lib/node_modules/playwright'));
const EXE = process.env.PLAYWRIGHT_BROWSER || path.join(os.homedir(), 'Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };

const server = http.createServer((req, res) => {
  const name = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
  const file = path.join(ROOT, name.endsWith('/') ? name + 'index.html' : name);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});

const fails = [];
let checks = 0;
const expect = (where, name, got, want) => { checks++; if (got !== want) { fails.push(`${where} · ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };
const has = (where, name, text, part) => { checks++; if (!String(text).includes(part)) { fails.push(`${where} · ${name}: ${JSON.stringify(part)} is not in ${JSON.stringify(String(text).slice(0, 300))}`); } };
const hasNot = (where, name, text, part) => { checks++; if (String(text).includes(part)) { fails.push(`${where} · ${name}: ${JSON.stringify(part)} should not be in ${JSON.stringify(String(text).slice(0, 300))}`); } };

// The built-in sample, read the way a browser reads data.js.
const sampleText = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
const SAMPLE = JSON.parse(sampleText.slice(sampleText.indexOf('{'), sampleText.lastIndexOf('}') + 1));
const seed = () => JSON.parse(JSON.stringify(Object.assign({}, SAMPLE, { market: { instagram: 'soussafreshmarket' } })));

// A real picture for the upload test: a plain 900 x 600 PNG, built by hand so the test needs no picture file.
function png(width, height) {
  const crcTable = Array.from({ length: 256 }, (unused, n) => { let c = n; for (let k = 0; k < 8; k++) { c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; } return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const byte of buf) { c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8); } return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 2;
  const line = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, 0x9a)]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array(height).fill(line)))), chunk('IEND', Buffer.alloc(0))]);
}

const watchdog = setTimeout(() => {
  console.log(JSON.stringify({ checks, failed: fails.length + 1, fails: fails.concat(['the run did not finish in 8 minutes: a page froze or a step never returned']) }, null, 1));
  process.exit(1);
}, 8 * 60 * 1000);

(async () => {
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: EXE });

  /* One market and one shopper who share a database. `db` is the stand-in: tests read what was saved from it,
     and can make the next save fail or let "someone else" save in between. */
  const world = async (doc, opts) => {
    const o = opts || {};
    const db = { row: { stamp: 1, doc: doc || seed() }, saves: 0, uploads: [], failSave: false, down: false };
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Asia/Beirut' });
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    const json = (route, status, body) => route.fulfill({ status: status, headers: cors, contentType: 'application/json', body: JSON.stringify(body) });
    await ctx.route(/wa\.me|whatsapp/, (route) => route.abort());
    await ctx.route('**/sw.js', (route) => route.abort());
    await ctx.route(/supabase\.co\//, (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (db.down) { return route.abort(); }
      if (req.method() === 'OPTIONS') { return route.fulfill({ status: 204, headers: cors }); }
      if (url.pathname.indexOf('/storage/v1/object/public/pictures/') === 0) { return route.fulfill({ status: 200, headers: cors, contentType: 'image/png', body: png(8, 8) }); }
      if (url.pathname.indexOf('/storage/v1/object/pictures/') === 0) {
        db.uploads.push({ type: req.headers()['content-type'], size: (req.postDataBuffer() || Buffer.alloc(0)).length, name: url.pathname.split('/').pop() });
        return json(route, 200, { Key: 'pictures/' + url.pathname.split('/').pop() });
      }
      if (url.pathname !== '/rest/v1/shop') { return json(route, 404, {}); }
      if (req.method() === 'GET') { return json(route, 200, [url.searchParams.get('select') === 'stamp' ? { stamp: db.row.stamp } : db.row]); }
      if (req.method() === 'PATCH') {
        if (db.failSave) { return json(route, 500, { message: 'down' }); }
        if (Number(String(url.searchParams.get('stamp')).replace('eq.', '')) !== db.row.stamp) { return json(route, 200, []); }   // a stale save changes nothing
        db.row = { stamp: db.row.stamp + 1, doc: JSON.parse(req.postData()).doc };
        db.saves += 1;
        return json(route, 200, [{ stamp: db.row.stamp }]);
      }
      return json(route, 401, {});
    });
    const errs = [];
    const open = async (file, hash) => {
      const page = await ctx.newPage();
      page.setDefaultTimeout(7000);
      page.on('pageerror', (error) => errs.push(file + ': ' + error.message));
      await page.goto(base + file + (hash || ''), { waitUntil: 'networkidle' });
      return page;
    };
    const admin = await open('admin.html');
    await admin.waitForSelector(o.empty ? '#main' : '.row');
    if (await admin.evaluate(() => document.getElementById('adm').lang) !== 'en') { await admin.click('#langBtn'); }
    const shop = o.noShop ? null : await open('index.html', '#look-' + (o.look || 'a'));
    if (shop) { await shop.click('#app [data-pick-lang="en"]'); await shop.waitForTimeout(400); }
    const w = {
      db, ctx, admin, shop, errs, open,
      product: (id) => db.row.doc.products.find((p) => p.id === id),
      wait: (ms) => admin.waitForTimeout(ms || 350),
      toast: () => admin.evaluate(() => document.getElementById('toast').textContent),
      // what the shop does every 20 seconds and whenever it comes back on screen: ask whether the market saved
      refresh: async () => { await shop.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await shop.waitForTimeout(600); },
      text: (page, sel) => page.evaluate((sel) => { const el = document.querySelector(sel); return el ? el.textContent : null; }, sel),
      count: (page, sel) => page.evaluate((sel) => document.querySelectorAll(sel).length, sel),
      type: async (page, sel, text) => { await page.click(sel); await page.keyboard.type(text, { delay: 10 }); },
      // empties a box the way a person does, then types
      retype: async (page, sel, text) => { await page.click(sel); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace'); await page.keyboard.type(text, { delay: 10 }); },
      save: async () => { await admin.click('#panel [type="submit"], form.mk [type="submit"]'); await admin.waitForTimeout(450); },
      edit: async (id) => { await admin.click('[data-tab="products"]'); await w.retype(admin, '#q', id.replace(/-/g, ' ')); await admin.click('[data-edit="' + id + '"]'); await admin.waitForTimeout(250); },
      // the shop's own steps back go through the browser's history and land a moment later, so: one step, wait, next step
      shopGo: async (target) => {
        await shop.evaluate(() => document.querySelector('#tab [data-tab="home"]').click());
        await shop.waitForTimeout(500);
        await shop.evaluate((target) => document.querySelector('#view [data-go="' + target + '"]').click(), target);
        await shop.waitForTimeout(450);
      }
    };
    return w;
  };
  // ONLY=price,market runs just those parts
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  const block = async (name, part) => {
    if (only.length && !only.includes(name)) { return; }
    try { await part(name); } catch (error) { fails.push(name + ' · stopped: ' + String(error.message).split('\n').slice(0, 3).join(' ')); }
  };

  /* ---------- 1. a price change reaches the shop ---------- */
  await block('price', async (n) => {
    const w = await world();
    expect(n, 'the admin lists every product', await w.text(w.admin, '#count'), '169 products');
    has(n, 'the shop starts with the sample price', await w.text(w.shop, '.a-offer .a-big'), '98,000');
    await w.type(w.admin, '#q', 'toma');
    expect(n, 'typing keeps the cursor in the search box', await w.admin.evaluate(() => document.activeElement.id), 'q');
    expect(n, 'the list narrows while typing', parseInt(await w.text(w.admin, '#count'), 10) < 10, true);
    await w.admin.click('[data-edit="tomatoes"]');
    await w.retype(w.admin, '[data-money="usd"][data-cur="lbp"]', '120000');
    expect(n, 'the dollar box follows the L.L box', await w.admin.inputValue('[data-money="usd"][data-cur="usd"]'), '1.34');
    expect(n, 'and the cursor stays in the L.L box', await w.admin.evaluate(() => document.activeElement.dataset.cur), 'lbp');
    await w.save();
    has(n, 'the admin says it is saved', await w.toast(), 'Saved');
    expect(n, 'one save reached the database', w.db.saves, 1);
    expect(n, 'the price is kept in dollars', w.product('tomatoes').usd, 1.3408);
    has(n, 'the shelf tag in the list shows the new price', await w.text(w.admin, '[data-edit="tomatoes"] .tag'), '120,000');
    await w.refresh();
    has(n, 'the open shop shows the new price without a reload', await w.text(w.shop, '.a-offer .a-big'), '120,000');
    // Undo
    await w.admin.click('#toast [data-undo]');
    await w.wait(500);
    expect(n, 'undo puts the old price back', w.product('tomatoes').usd, 1.1);
    await w.refresh();
    has(n, 'and the shop follows', await w.text(w.shop, '.a-offer .a-big'), '98,000');
    // Arabic digits and the dollar box
    await w.admin.click('[data-edit="tomatoes"]');
    await w.retype(w.admin, '[data-money="usd"][data-cur="usd"]', '٢');
    expect(n, 'Arabic digits are read as numbers', await w.admin.inputValue('[data-money="usd"][data-cur="lbp"]'), '179,000');
    await w.retype(w.admin, '[data-money="usd"][data-cur="usd"]', '0');
    await w.save();
    has(n, 'a price of zero is refused', await w.text(w.admin, '#err'), 'above zero');
    expect(n, 'and nothing is saved', w.db.saves, 2);
    expect(n, 'no page error on either side', w.errs.join(' | '), '');
    await w.ctx.close();
  });

  /* ---------- 2. a new product with a picture, an offer, out of stock, hidden, deleted ---------- */
  await block('product', async (n) => {
    const w = await world();
    // the shopper already has tomatoes in her basket
    await w.shopGo('cat/veg');
    await w.shop.click('[data-add="tomatoes"]');
    expect(n, 'the shopper has one line in her basket', Object.keys((await w.shop.evaluate(() => JSON.parse(localStorage.getItem('soussa-app-v1')))).cart).length, 1);

    await w.admin.click('[data-new="product"]');
    await w.save();
    has(n, 'a product with no name is refused', await w.text(w.admin, '#err'), 'Write the name');
    await w.type(w.admin, '#panel [data-f="ar"]', 'لبنة تجربة');
    await w.type(w.admin, '#panel [data-f="en"]', 'Test labneh');
    await w.admin.selectOption('#panel [data-f="cat"]', 'dairy');
    await w.admin.selectOption('#panel [data-f="unitKind"]', 'other');
    await w.type(w.admin, '#panel [data-f="unitEn"]', 'jar');
    await w.type(w.admin, '#panel [data-f="unitAr"]', 'مرطبان');
    await w.type(w.admin, '[data-money="usd"][data-cur="usd"]', '2.5');
    expect(n, 'the L.L box follows the dollar box', await w.admin.inputValue('[data-money="usd"][data-cur="lbp"]'), '224,000');
    await w.admin.setInputFiles('#picFile', { name: 'labneh.png', mimeType: 'image/png', buffer: png(900, 600) });
    await w.admin.waitForFunction(() => document.getElementById('picLabel').textContent === 'Change the picture');
    expect(n, 'one picture was sent', w.db.uploads.length, 1);
    expect(n, 'it was made small before it left', w.db.uploads[0].size > 0 && w.db.uploads[0].size <= 280000, true);
    has(n, 'as a web picture', w.db.uploads[0].type, 'image/');
    await w.save();
    const p = w.product('test-labneh');
    expect(n, 'the new product is saved under an id made from its name', !!p, true);
    expect(n, 'with both names', p && p.ar + ' / ' + p.en, 'لبنة تجربة / Test labneh');
    expect(n, 'its own unit', JSON.stringify(p && p.unit), '["jar","مرطبان"]');
    has(n, 'and its picture', p && p.pic, '/storage/v1/object/public/pictures/');
    await w.refresh();
    await w.shopGo('cat/dairy');
    has(n, 'the shop shows the new product', await w.text(w.shop, '#view'), 'Test labneh');
    has(n, 'with the uploaded picture', await w.shop.getAttribute('.pc:has([data-open="test-labneh"]) img', 'src'), '/storage/v1/object/public/pictures/');
    has(n, 'and its price', await w.text(w.shop, '.pc:has([data-open="test-labneh"]) .pc-price'), '224,000');

    // an offer
    await w.edit('test-labneh');
    await w.admin.click('#panel [data-f="offer"]');
    expect(n, 'ticking the offer shows the old-price boxes', await w.admin.isVisible('[data-money="was"][data-cur="usd"]'), true);
    await w.type(w.admin, '[data-money="was"][data-cur="usd"]', '2');
    await w.save();
    has(n, 'an old price below the price is refused', await w.text(w.admin, '#err'), 'must be higher');
    await w.retype(w.admin, '[data-money="was"][data-cur="usd"]', '3');
    await w.save();
    expect(n, 'the offer is saved', w.product('test-labneh').was, 3);
    has(n, 'the list says it is on offer', await w.text(w.admin, '[data-edit="test-labneh"]'), 'On offer −17%');
    await w.refresh();
    await w.shop.click('#tab [data-tab="offers"]');
    await w.shop.waitForTimeout(400);
    has(n, 'the shop lists it among the offers', await w.text(w.shop, '#view'), 'Test labneh');

    // out of stock: it leaves the basket and cannot be added
    await w.edit('tomatoes');
    await w.admin.click('#panel [data-f="out"]');
    await w.save();
    expect(n, 'out of stock is saved', w.product('tomatoes').out, 1);
    await w.refresh();
    expect(n, 'it left the shopper’s basket', Object.keys((await w.shop.evaluate(() => JSON.parse(localStorage.getItem('soussa-app-v1')))).cart).length, 0);
    has(n, 'and the shop told her', await w.text(w.shop, '#toast'), 'no longer available');
    await w.shopGo('cat/veg');
    has(n, 'the shelf says out of stock', await w.text(w.shop, '.pc:has([data-open="tomatoes"])'), 'Out of stock');
    expect(n, 'and has no add button', await w.count(w.shop, '[data-add="tomatoes"]'), 0);

    // hidden
    await w.edit('cucumber');
    await w.admin.click('#panel [data-f="hid"]');
    await w.save();
    await w.refresh();
    await w.shopGo('cat/veg');
    expect(n, 'a hidden product is not in the shop', await w.count(w.shop, '[data-open="cucumber"]'), 0);
    await w.admin.selectOption('#fState', 'hid');
    await w.retype(w.admin, '#q', '');
    expect(n, 'the admin still lists it, as hidden', await w.text(w.admin, '#count'), '1 product');
    await w.admin.selectOption('#fState', '');

    // delete takes two taps
    await w.edit('test-labneh');
    const before = w.db.saves;
    await w.admin.click('#panel [data-del]');
    await w.wait();
    expect(n, 'one tap on delete removes nothing', w.db.saves, before);
    has(n, 'and asks for a second tap', await w.text(w.admin, '#panel [data-del]'), 'Tap again');
    await w.admin.click('#panel [data-del]');
    await w.wait(500);
    expect(n, 'the second tap deletes it', !!w.product('test-labneh'), false);
    expect(n, 'no page error on either side', w.errs.join(' | '), '');
    await w.ctx.close();
  });

  /* ---------- 3. sections ---------- */
  await block('sections', async (n) => {
    const w = await world();
    await w.admin.click('[data-tab="sections"]');
    expect(n, 'twelve sections are listed', await w.count(w.admin, '.row.sec'), 12);
    await w.admin.click('[data-down="veg"]');
    await w.wait(500);
    expect(n, 'moving a section down is saved', w.db.row.doc.cats.slice(0, 2).map((c) => c.id).join(','), 'fruit,veg');
    await w.admin.click('[data-sec="veg"]');
    expect(n, 'a section with products has no delete button', await w.count(w.admin, '#panel [data-del]'), 0);
    has(n, 'and says why', await w.text(w.admin, '#panel'), 'Move or delete them first');
    await w.retype(w.admin, '#panel [data-f="en"]', 'Veggies');
    await w.save();
    expect(n, 'a new name is saved', w.db.row.doc.cats.find((c) => c.id === 'veg').en, 'Veggies');
    await w.refresh();
    await w.shop.click('#tab [data-tab="sections"]');
    await w.shop.waitForTimeout(400);
    has(n, 'the shop shows the new name', await w.text(w.shop, '#view'), 'Veggies');
    expect(n, 'and the new order', await w.shop.evaluate(() => [...document.querySelectorAll('#view .cat')].slice(0, 2).map((el) => el.getAttribute('data-go')).join(',')), 'cat/fruit,cat/veg');
    // a new section, then hide a whole one
    await w.admin.click('[data-new="section"]');
    await w.type(w.admin, '#panel [data-f="ar"]', 'مشروبات');
    await w.type(w.admin, '#panel [data-f="en"]', 'Drinks');
    await w.save();
    expect(n, 'the new section is saved', !!w.db.row.doc.cats.find((c) => c.id === 'drinks'), true);
    await w.admin.click('[data-sec="drinks"]');
    expect(n, 'an empty section can be deleted', await w.count(w.admin, '#panel [data-del]'), 1);
    await w.admin.click('[data-cancel]');
    await w.admin.click('[data-sec="fish"]');
    await w.admin.click('#panel [data-f="hid"]');
    await w.save();
    await w.refresh();
    await w.shop.click('#tab [data-tab="home"]');
    await w.shop.click('#tab [data-tab="sections"]');
    await w.shop.waitForTimeout(400);
    expect(n, 'a hidden section is gone from the shop', await w.count(w.shop, '[data-go="cat/fish"]'), 0);
    expect(n, 'with all its products', await w.shop.evaluate(() => window.SOUSSA.products.filter((p) => p.cat === 'fish').length), 0);
    expect(n, 'no page error on either side', w.errs.join(' | '), '');
    await w.ctx.close();
  });

  /* ---------- 4. the market's settings ---------- */
  await block('market', async (n) => {
    const w = await world();
    await w.admin.click('[data-tab="market"]');
    await w.retype(w.admin, '[data-m="rate"]', '12');
    await w.save();
    has(n, 'a rate that cannot be right is refused', await w.text(w.admin, '#merr'), 'Write the rate');
    await w.retype(w.admin, '[data-m="rate"]', '90,000');
    has(n, 'the example shows what the new rate does', await w.text(w.admin, '#rateEx'), '98,000 → 99,000');
    await w.type(w.admin, '[data-m="whatsapp"]', '961 3 000 000');
    await w.retype(w.admin, '[data-m="minOrderUsd"]', '10');
    await w.admin.click('[data-area-add]');
    await w.type(w.admin, '[data-area="0:ar"]', 'الحي الشمالي');
    await w.type(w.admin, '[data-area="0:en"]', 'North side');
    await w.retype(w.admin, '[data-area="0:fee"]', '2');
    expect(n, 'adding an area kept what was typed above it', await w.admin.inputValue('[data-m="whatsapp"]'), '961 3 000 000');
    await w.admin.click('[data-m="hoursOn"]');
    await w.admin.selectOption('[data-m="open"]', '9');
    await w.admin.selectOption('[data-m="close"]', '8');
    await w.save();
    has(n, 'closing before opening is refused', await w.text(w.admin, '#merr'), 'after the opening hour');
    await w.admin.selectOption('[data-m="close"]', '20');
    await w.save();
    const m = w.db.row.doc.market;
    expect(n, 'the rate is saved', w.db.row.doc.rate, 90000);
    expect(n, 'the settings are saved', JSON.stringify([m.whatsapp, m.minOrderUsd, m.hours, m.areas.map((a) => [a.en, a.ar, a.feeUsd])]), JSON.stringify(['961 3 000 000', 10, { open: 9, close: 20 }, [['North side', 'الحي الشمالي', 2]]]));
    await w.refresh();
    has(n, 'every price in the shop follows the rate', await w.text(w.shop, '.a-offer .a-big'), '99,000');
    await w.shopGo('cat/veg');
    await w.shop.click('[data-add="tomatoes"]');
    await w.shop.click('#tab [data-tab="cart"]');
    await w.shop.waitForTimeout(350);
    await w.shop.click('#view [data-go="order"]');
    await w.shop.waitForTimeout(400);
    has(n, 'orders now go to the market’s number', await w.shop.getAttribute('#waLink', 'href'), 'https://wa.me/9613000000?text=');
    expect(n, 'the shopper chooses her area', await w.count(w.shop, '#f-zone option[value="north-side"]'), 1);
    has(n, 'and is told the minimum', await w.text(w.shop, '.hint.warn'), '900,000');
    // put the sample back, two taps
    await w.admin.click('[data-restore]');
    await w.wait();
    expect(n, 'one tap restores nothing', w.db.row.doc.rate, 90000);
    await w.admin.click('[data-restore]');
    await w.wait(600);
    expect(n, 'the second tap puts the sample back', JSON.stringify([w.db.row.doc.rate, w.db.row.doc.products.length, w.db.row.doc.market.whatsapp]), JSON.stringify([89500, 169, '']));
    expect(n, 'no page error on either side', w.errs.join(' | '), '');
    await w.ctx.close();
  });

  /* ---------- 5. when a save cannot go through ---------- */
  await block('failures', async (n) => {
    const w = await world(null, { noShop: true });
    // someone else saves while this admin has a product open
    await w.edit('garlic');
    await w.retype(w.admin, '[data-money="usd"][data-cur="usd"]', '9');
    const other = JSON.parse(JSON.stringify(w.db.row.doc));
    other.products.find((p) => p.id === 'onion').usd = 5;
    w.db.row = { stamp: w.db.row.stamp + 1, doc: other };
    await w.save();
    has(n, 'a save over someone else’s is refused and says so', await w.toast(), 'Someone else changed the shop');
    expect(n, 'the other change is kept, this one is not written', JSON.stringify([w.product('onion').usd, w.product('garlic').usd]), '[5,3.5]');
    await w.retype(w.admin, '#q', 'onion');
    has(n, 'and the list now shows the other change', await w.text(w.admin, '[data-edit="onion"] .tag'), '448,000');
    // the database is down
    await w.edit('garlic');
    await w.retype(w.admin, '[data-money="usd"][data-cur="usd"]', '9');
    w.db.failSave = true;
    await w.save();
    has(n, 'a failed save says it was not saved', await w.toast(), 'Not saved');
    expect(n, 'the editor stays open with what was typed', await w.admin.inputValue('[data-money="usd"][data-cur="usd"]'), '9');
    w.db.failSave = false;
    await w.save();
    expect(n, 'and the same save goes through once the database is back', w.product('garlic').usd, 9);
    // no database at all
    w.db.down = true;
    await w.admin.reload({ waitUntil: 'domcontentloaded' });
    await w.wait(900);
    has(n, 'with no database the admin says so', await w.text(w.admin, '#main'), 'cannot be reached');
    w.db.down = false;
    await w.admin.click('[data-retry]');
    await w.admin.waitForSelector('.row');
    expect(n, 'and loads again on retry', await w.count(w.admin, '.row') > 100, true);
    expect(n, 'no page error', w.errs.join(' | '), '');
    await w.ctx.close();
  });

  /* ---------- 6. what the shop does with a catalogue it cannot trust ---------- */
  await block('hostile', async (n) => {
    const bad = seed();
    bad.products[0].en = 'Tom<img src=x onerror="window.__hit=1">atoes';
    bad.products[0].ar = '"><script>window.__hit=1</script>';
    bad.products[1].pic = 'https://example.com/track.png';
    bad.products[2].id = 'x" onclick="window.__hit=1';
    bad.products[3].usd = '1; window.__hit=1';
    bad.products[4].cat = 'constructor';   // a word every object answers to, but not a section
    bad.products[5].cat = ['veg'];         // a list where a word belongs
    bad.cats[0].tint = 'red;background:url(https://example.com/x)';
    bad.cats[1].en = '<b>Fruits</b>';
    bad.market = { whatsapp: '"><script>window.__hit=1</script>', phone: 'javascript:alert(1)', instagram: 'a/b?c', areas: [{ id: 'z', en: '<i>x</i>', ar: '', feeUsd: '2' }], hours: { open: 'x', close: 3 } };
    bad.rate = 89500;
    const w = await world(bad);
    await w.shopGo('cat/veg');
    const state = await w.shop.evaluate(() => ({ hit: window.__hit, name: window.SOUSSA.products[0].en, imgs: document.querySelectorAll('#view img[src="x"], #view script').length,
      ids: window.SOUSSA.products.filter((p) => !/^[a-z0-9-]+$/.test(p.id)).length, outside: [...document.querySelectorAll('img')].filter((img) => /example\.com/.test(img.src)).length,
      tint: window.SOUSSA.cats[0].tint, cat: window.SOUSSA.cats[1].en }));
    expect(n, 'no code carried by a product name ran in the shop', state.hit, undefined);
    expect(n, 'the name is kept as plain words', state.name, 'Tomimg src=x onerror=window.__hit=1atoes');
    expect(n, 'no tag was made from it', state.imgs, 0);
    expect(n, 'an id that is not a plain word is dropped', state.ids, 0);
    expect(n, 'a picture from another site is not shown', state.outside, 0);
    expect(n, 'a colour that is not a colour is replaced', state.tint, '#EEF3EE');
    expect(n, 'tags are taken out of a section name', state.cat, 'bFruits/b');
    await w.shop.click('#tab [data-tab="me"]');
    await w.shop.waitForTimeout(350);
    expect(n, 'settings that do not fit are emptied', await w.shop.evaluate(() => [document.querySelectorAll('#view a[href^="tel:"]').length, document.querySelectorAll('#view a[href*="instagram.com"]').length,
      document.querySelector('#view a[href^="https://wa.me/"]').getAttribute('href').slice(0, 20)].join(' ')), '0 0 https://wa.me/?text=');
    expect(n, 'a product with a price that is not a number, or in a section that does not exist, is dropped', (await w.shop.evaluate(() => window.SOUSSA.products.length)), 165);
    expect(n, 'every product left sits in a real section', await w.shop.evaluate(() => window.SOUSSA.products.filter((p) => !window.SOUSSA.cats.some((c) => c.id === p.cat)).length), 0);
    const adminState = await w.admin.evaluate(() => ({ hit: window.__hit, bad: document.querySelectorAll('#main img[src="x"], #main script').length }));
    expect(n, 'nor in the admin panel', JSON.stringify(adminState), '{"bad":0}');
    expect(n, 'no page error on either side', w.errs.join(' | '), '');
    await w.ctx.close();
  });

  /* ---------- 7. the shop's own behaviour around a live change ---------- */
  await block('shop', async (n) => {
    const w = await world();
    // a change never lands under a cursor
    await w.shop.click('#tab [data-tab="home"]');
    await w.shop.evaluate(() => document.querySelector('[data-go="search"]').click());
    await w.shop.waitForTimeout(400);
    await w.shop.keyboard.type('toma', { delay: 10 });
    const next = JSON.parse(JSON.stringify(w.db.row.doc));
    next.products.find((p) => p.id === 'tomatoes').usd = 2;
    w.db.row = { stamp: w.db.row.stamp + 1, doc: next };
    await w.refresh();
    expect(n, 'while she types, the cursor stays in the search box', await w.shop.evaluate(() => document.activeElement.id), 'q');
    has(n, 'and the screen is not redrawn under her', await w.text(w.shop, '.pc:has([data-open="tomatoes"]) .pc-price'), '98,000');
    await w.shop.evaluate(() => document.activeElement.blur());
    await w.shop.waitForTimeout(300);
    has(n, 'once she leaves the box the new price is there', await w.text(w.shop, '.pc:has([data-open="tomatoes"]) .pc-price'), '179,000');
    // the next visit starts from the kept copy, even with no database
    w.db.down = true;
    await w.shop.reload({ waitUntil: 'domcontentloaded' });
    await w.shop.waitForTimeout(700);
    await w.shopGo('cat/veg');
    has(n, 'with no internet the shop opens on the market’s last prices, not the sample', await w.text(w.shop, '.pc:has([data-open="tomatoes"]) .pc-price'), '179,000');
    w.db.down = false;
    expect(n, 'no page error', w.errs.join(' | '), '');
    await w.ctx.close();

    // every home screen survives the removal of the products it names
    for (const look of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
      const thin = seed();
      thin.products = thin.products.filter((p) => !['tomatoes', 'choco-king', 'minced-beef', 'orange', 'pita', 'strawberries', 'cucumber'].includes(p.id));
      const v = await world(thin, { look: look });
      const home = await v.shop.evaluate(() => ({ route: document.getElementById('app').dataset.route, cards: document.querySelectorAll('#view button').length }));
      expect(n, 'look ' + look + ': home opens without its favourite products', home.route + ' ' + (home.cards > 0) + ' ' + v.errs.join('|'), 'home true ');
      await v.shop.click('#tab [data-tab="offers"]');
      await v.shop.waitForTimeout(300);
      expect(n, 'look ' + look + ': the offers screen too', (await v.shop.evaluate(() => document.getElementById('app').dataset.route)) + ' ' + v.errs.join('|'), 'offers ');
      await v.ctx.close();
    }
  });

  await browser.close();
  server.close();
  clearTimeout(watchdog);
  console.log(JSON.stringify({ checks, failed: fails.length, fails }, null, 1));
  process.exit(fails.length ? 1 : 0);
})();
