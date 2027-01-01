// The desktop layout, used the way a person does: real clicks and real key presses, never a direct fill.
// Every look, in a 1280 px window, then narrower and wider ones.
//   node tools/desk.cjs [folder] [looks]      for example: node tools/desk.cjs . ag
const os = require('os');
const path = require('path');
// Playwright sits in nvm's node 16 global folder on the machine this was written on, and the
// installed browser build is newer than that copy expects, so both places can be set from outside.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || path.join(os.homedir(), '.nvm/versions/node/v16.20.2/lib/node_modules/playwright'));
const EXE = process.env.PLAYWRIGHT_BROWSER || path.join(os.homedir(), 'Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell');
const ROOT = path.resolve(__dirname, '..');
const url = 'file://' + path.resolve(process.argv[2] || ROOT) + '/index.html';
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: EXE });
  const fails = [];
  let checks = 0;
  const expect = (key, name, got, want) => { checks++; if (got !== want) { fails.push(`${key} ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };
  for (const look of (process.argv[3] || 'abcdefg').split('')) {
    const key = 'desk-' + look;
    const lang = 'ceg'.includes(look) ? 'ar' : 'en';
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.route(/wa\.me|whatsapp/, (r) => r.abort());
    await ctx.route(/supabase\.co/, (r) => r.abort());   // the tests never read or write the live shop: the app then runs from data.js
    const page = await ctx.newPage();
    page.setDefaultTimeout(6000);
    const errs = [];
    try {
      page.on('pageerror', (e) => errs.push(e.message));
      await page.goto(url + '#look-' + look, { waitUntil: 'networkidle' });
      const ev = (fn, arg) => page.evaluate(fn, arg);
      const wait = (ms) => page.waitForTimeout(ms);
      const ok = (name, cond, detail) => expect(key, name + (cond ? '' : ' [' + (detail || '') + ']'), !!cond, true);
      const route = () => ev(() => document.getElementById('app').dataset.route);
      const focused = () => ev(() => document.activeElement && document.activeElement.id);
      const desk = () => ev(() => document.documentElement.classList.contains('desk'));
      const open = () => ev(() => document.getElementById('app').classList.contains('sheet-open'));
      const kind = () => ev(() => document.getElementById('sheet').className);
      const bag = () => ev(() => document.getElementById('dbagN').textContent + '|' + document.getElementById('dbagT').textContent);
      const count = async () => (await bag()).split('|')[0];
      const typeIn = async (sel, text) => { await page.click(sel); await page.keyboard.type(text, { delay: 25 }); };
      // nothing may stick out sideways: not the page, not the screen inside it, not the top bar
      const fits = () => ev(() => {
        const top = document.querySelector('.dtop-in');
        const view = document.getElementById('view');
        const out = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) { out.push('page'); }
        if (view.scrollWidth > view.clientWidth + 1) { out.push('screen'); }
        if (top && top.offsetParent && top.scrollWidth > top.clientWidth + 1) { out.push('top bar'); }
        return out.join(' and ');
      });
      // how many products the grid puts in a row (asked of the grid itself: look G's cards rise in one after the other)
      const perRow = (sel) => ev((s) => getComputedStyle(document.querySelector(s)).gridTemplateColumns.split(' ').length, sel);
      const cols = look === 'c' ? 3 : look === 'e' ? 2 : 6;

      // the welcome screen, then the desktop home
      expect(key, 'desktop layout is on', await desk(), true);
      expect(key, 'no top bar on the welcome screen', await ev(() => document.getElementById('dtop').hidden), true);
      await page.click(`#app [data-pick-lang="${lang}"]`);
      await wait(350);
      ok('top bar shows', await ev(() => { const box = document.getElementById('dtop').getBoundingClientRect(); return box.width > 900 && box.height > 60; }));
      expect(key, 'tab bar is gone', await ev(() => getComputedStyle(document.getElementById('tab')).display), 'none');
      expect(key, 'the shop fills the window', await ev(() => Math.round(document.getElementById('app').getBoundingClientRect().width)), 1280);
      expect(key, 'home has every section', await ev(() => document.querySelectorAll('#view .dstrip .dst').length), 12);
      expect(key, 'home has the offer and two small ones', await ev(() => document.querySelectorAll('#view .doffer').length + '+' + document.querySelectorAll('#view .dmini .pc').length), '1+2');
      expect(key, 'home has three rows of six products', await ev(() => Array.from(document.querySelectorAll('#view .dgrid'), (grid) => grid.children.length).join()), '6,6,6');
      expect(key, 'products in a row on the home', await perRow('#view .dgrid'), cols);
      expect(key, 'the phone home is not drawn', await ev(() => !!document.querySelector('#view .home')), false);
      expect(key, 'home fits the window', await fits(), '');

      // a click on empty space must not redraw the screen
      await ev(() => { document.getElementById('view').firstElementChild.setAttribute('data-mark', '1'); });
      await page.mouse.click(12, 300);
      expect(key, 'stray click keeps the screen', await ev(() => !!document.querySelector('#view [data-mark]')), true);

      // add from a card: the basket button in the top bar follows
      expect(key, 'basket button starts empty', await count(), '0');
      await page.click('#view .dgrid [data-add="cucumber"]');
      await wait(200);
      expect(key, 'basket button counts', await count(), '1');
      ok('basket button shows the total', /90,000/.test(await bag()), await bag());
      ok('the card shows its amount', await ev(() => !!document.querySelector('#view .dgrid [data-ctl="cucumber"] .stp')));

      // search from the top bar: type at once, the results open under it, the cursor stays in the box
      const word = lang === 'ar' ? 'خبز' : 'bread';
      await ev(() => { document.getElementById('dq').setAttribute('data-same', '1'); });
      await typeIn('#dq', word);
      await wait(250);
      expect(key, 'search typed', await page.inputValue('#dq'), word);
      expect(key, 'the box is not replaced under the cursor', await ev(() => document.getElementById('dq').hasAttribute('data-same')), true);
      expect(key, 'search opens the results', await route(), 'search');
      expect(key, 'search keeps the cursor', await focused(), 'dq');
      ok('search finds bread', await ev(() => document.querySelectorAll('#results .pc').length) > 0);
      expect(key, 'no second search box', await ev(() => !!document.getElementById('q')), false);
      await page.keyboard.type('zz', { delay: 25 });
      await wait(200);
      expect(key, 'search typed on', await page.inputValue('#dq'), word + 'zz');
      expect(key, 'search still has the cursor', await focused(), 'dq');
      expect(key, 'search says nothing found', await ev(() => !!document.querySelector('#results .none')), true);
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await wait(200);
      expect(key, 'results fit the window', await fits(), '');

      // a product opens as a dialog in the middle of the window
      await page.click('#results .pc-name');
      await wait(450);
      const dialog = await ev(() => { const box = document.getElementById('sheet').getBoundingClientRect(); return { cx: Math.round(box.left + box.width / 2), w: Math.round(box.width), top: Math.round(box.top), bottom: Math.round(box.bottom) }; });
      ok('product opens as a dialog in the middle', /k-product/.test(await kind()) && Math.abs(dialog.cx - 640) < 3 && dialog.w > 600 && dialog.w <= 900 && dialog.top > 30 && dialog.bottom < 860, JSON.stringify(dialog));
      ok('picture and details sit side by side', await ev(() => { const a = document.querySelector('#sheet .sh-hero').getBoundingClientRect(); const b = document.querySelector('#sheet .sh-body').getBoundingClientRect(); return a.right <= b.left + 1 || b.right <= a.left + 1; }));
      await typeIn('#sh-note', 'well done');
      expect(key, 'note typed in the dialog', await page.inputValue('#sh-note'), 'well done');
      await page.click('#sheet [data-commit]');
      await wait(450);
      expect(key, 'dialog adds to the basket', await count(), '2');
      expect(key, 'dialog closes', await open(), false);
      expect(key, 'search box keeps its words after the dialog', await page.inputValue('#dq'), word);
      await page.click('.dtop-logo');
      await wait(350);
      expect(key, 'logo goes home', await route(), 'home');
      expect(key, 'search box is emptied on leaving', await page.inputValue('#dq'), '');

      // a section: as many products in a row as the look takes
      await page.click('#view .dstrip [data-go="cat/meat"]');
      await wait(look === 'g' ? 900 : 450);
      expect(key, 'section opens', await route(), 'cat');
      expect(key, 'products in a row in a section', await perRow('#view .plist'), cols);
      expect(key, 'section fits the window', await fits(), '');

      // the basket drawer
      await page.click('.dbag');
      await wait(450);
      const drawer = await ev(() => { const box = document.getElementById('sheet').getBoundingClientRect(); return { left: Math.round(box.left), right: Math.round(box.right), h: Math.round(box.height), w: Math.round(box.width) }; });
      ok('basket opens as a drawer at the side', (await open()) && /k-cart/.test(await kind()) && (lang === 'ar' ? drawer.left === 0 : drawer.right === 1280) && drawer.h > 800 && drawer.w < 500, JSON.stringify(drawer));
      expect(key, 'drawer lists the basket', await ev(() => document.querySelectorAll('#sheet .line').length), 2);
      expect(key, 'the screen under the drawer stays', await route(), 'cat');
      const total = () => ev(() => document.querySelector('#sheet .tot b').textContent);
      const before = await total();
      const bagBefore = await bag();
      await page.click('#sheet [data-ctl="cucumber"] [data-inc]');
      await wait(200);
      ok('drawer total follows', (await total()) !== before, before);
      ok('basket button follows the drawer', (await bag()) !== bagBefore, bagBefore);
      ok('drawer keeps the cursor on the button', await ev(() => { const at = document.activeElement; return !!at && at.hasAttribute('data-inc') && !!at.closest('#sheet'); }));
      // a product opened from the drawer comes back to the drawer
      await page.click('#sheet .line-name');
      await wait(450);
      ok('product opens over the drawer', /k-product/.test(await kind()));
      await page.keyboard.press('Escape');
      await wait(450);
      ok('closing it returns to the drawer', /k-cart/.test(await kind()) && (await open()));
      await page.keyboard.press('Escape');
      await wait(450);
      expect(key, 'Escape closes the drawer', await open(), false);
      await page.click('.dbag');
      await wait(400);
      await ev(() => history.back());
      await wait(600);
      expect(key, 'the back button closes the drawer', await open(), false);
      expect(key, 'and stays on the screen', await route(), 'cat');

      // continue to the order: the form beside the order, and typing works
      await page.click('.dbag');
      await wait(400);
      await page.click('#sheet [data-go="order"]');
      await wait(450);
      expect(key, 'continue opens the order', await route(), 'order');
      expect(key, 'the drawer is closed', await open(), false);
      ok('order is in two columns', await ev(() => { const form = document.querySelector('#view .form').getBoundingClientRect(); const side = document.querySelector('#view .dorder-side').getBoundingClientRect(); return Math.abs(form.top - side.top) < 60 && (side.left >= form.right || side.right <= form.left); }));
      expect(key, 'order lists what is sent', await ev(() => document.querySelectorAll('#view .dlines li').length), 2);
      await typeIn('#f-name', 'Um Ali');
      expect(key, 'name typed', await page.inputValue('#f-name'), 'Um Ali');
      expect(key, 'name keeps the cursor', await focused(), 'f-name');
      await typeIn('#f-area', 'School street 3');
      expect(key, 'address typed', await page.inputValue('#f-area'), 'School street 3');
      const href = decodeURIComponent(await page.getAttribute('#waLink', 'href'));
      ok('message carries what was typed', ['Um Ali', 'School street 3', 'well done'].every((part) => href.includes(part)), href.slice(0, 160));
      expect(key, 'order fits the window', await fits(), '');
      await ev(() => history.back());
      await wait(600);
      expect(key, 'the back button leaves the order', await route(), 'cat');

      // the links of the top bar
      for (const tab of ['offers', 'orders', 'saved', 'me']) {
        await page.click(`.dnav [data-tab="${tab}"]`);
        await wait(look === 'g' ? 800 : 350);
        expect(key, tab + ' opens', await route(), tab);
        expect(key, tab + ' is marked in the top bar', await ev(() => { const on = document.querySelector('.dnav .on'); return on && on.getAttribute('data-tab'); }), tab);
        expect(key, tab + ' fits the window', await fits(), '');
      }
      expect(key, 'account is in two columns', await ev(() => new Set(Array.from(document.querySelectorAll('#view .me section'), (part) => Math.round(part.getBoundingClientRect().left))).size), 2);
      await typeIn('#m-name', '!');
      ok('account name typed', (await page.inputValue('#m-name')).includes('!'));
      expect(key, 'account name keeps the cursor', await focused(), 'm-name');

      // the strip: another look keeps the screen, Phone brings the phone back, and it is remembered
      const other = look === 'a' ? 'b' : 'a';
      await page.click(`.pbar [data-set-look="${other}"]`);
      await wait(300);
      expect(key, 'strip switches the look', await ev(() => document.getElementById('app').dataset.look), other);
      expect(key, 'the screen stays when the look changes', await route(), 'me');
      ok('strip names the look', await ev(() => document.getElementById('lookName').textContent.length > 3));
      await page.click(`.pbar [data-set-look="${look}"]`);
      await wait(300);
      await page.click('.pbar [data-view="phone"]');
      await wait(450);
      expect(key, 'Phone turns the desktop layout off', await desk(), false);
      expect(key, 'Phone shows the tab bar', await ev(() => getComputedStyle(document.getElementById('tab')).display !== 'none'), true);
      expect(key, 'Phone hides the top bar', await ev(() => document.getElementById('dtop').hidden), true);
      expect(key, 'Phone is a phone again', await ev(() => Math.round(document.getElementById('app').getBoundingClientRect().width)), 390);
      await page.reload({ waitUntil: 'networkidle' });
      await wait(350);
      expect(key, 'the view is remembered', await desk(), false);
      await page.click('.pbar [data-view="desk"]');
      await wait(450);
      expect(key, 'Desktop turns it on again', await desk(), true);
      expect(key, 'the home is the desktop one again', await ev(() => !!document.querySelector('#view .dhome')), true);

      // narrower and wider windows
      await page.setViewportSize({ width: 900, height: 860 });
      await wait(450);
      expect(key, 'a narrow window gets the phone layout', await desk(), false);
      expect(key, 'no view switch when too narrow', await ev(() => getComputedStyle(document.querySelector('.pbar-seg')).display), 'none');
      await page.setViewportSize({ width: 1000, height: 700 });
      await wait(450);
      expect(key, 'from 1000 px the desktop layout is back', await desk(), true);
      expect(key, 'home fits a 1000 px window', await fits(), '');
      ok('the search box keeps room in a 1000 px window', await ev(() => document.querySelector('.dfind').getBoundingClientRect().width >= 220), String(await ev(() => Math.round(document.querySelector('.dfind').getBoundingClientRect().width))));
      await page.click('#view .dstrip [data-go="cat/veg"]');
      await wait(look === 'g' ? 900 : 450);
      expect(key, 'a section fits a 1000 px window', await fits(), '');
      await page.click('.dtop-logo');
      await wait(350);
      await page.setViewportSize({ width: 1920, height: 1080 });
      await wait(450);
      const wideBox = await ev(() => { const box = document.querySelector('#view .dhome').getBoundingClientRect(); return { mid: Math.round((box.left + box.right) / 2), w: Math.round(box.width) }; });
      ok('the shop stays in the middle of a very wide window', Math.abs(wideBox.mid - 960) < 14 && wideBox.w <= 1310 && wideBox.w > 1200, JSON.stringify(wideBox));
      await page.setViewportSize({ width: 1280, height: 860 });
      await wait(450);

      // send the order, then order it again from My orders
      await page.click('.dbag');
      await wait(400);
      await page.click('#sheet [data-go="order"]');
      await wait(450);
      await page.click('#view [data-mode="pickup"]');
      await wait(250);
      await page.click('#waLink');
      await wait(1000);
      expect(key, 'sending shows the sent screen', await route(), 'sent');
      expect(key, 'the basket is empty after sending', await count(), '0');
      await page.click('.dnav [data-tab="orders"]');
      await wait(look === 'g' ? 800 : 350);
      expect(key, 'the order is kept', await ev(() => document.querySelectorAll('#view .ord').length), 1);
      await page.click('#view .ord');
      await wait(look === 'g' ? 900 : 450);
      await page.click('#view [data-again]');
      await wait(500);
      ok('order again opens the drawer with the products', (await open()) && /k-cart/.test(await kind()) && (await ev(() => document.querySelectorAll('#sheet .line').length)) === 2);
      expect(key, 'no page errors', errs.join(';'), '');
    } catch (e) { fails.push(key + ' stopped: ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify({ checks, failed: fails.length, fails }, null, 1));
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
