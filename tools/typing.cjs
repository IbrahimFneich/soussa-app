// Types the way a person does: real taps and real key presses, never a direct fill.
// Covers every text box of the phone layout, in every look: on a phone, and in the phone frame that a
// wide window shows when the strip above it says Phone. The desktop layout has its own test, desk.cjs.
const os = require('os');
const path = require('path');
// Playwright sits in nvm's node 16 global folder on the machine this was written on, and the
// installed browser build is newer than that copy expects, so both places can be set from outside.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || path.join(os.homedir(), '.nvm/versions/node/v16.20.2/lib/node_modules/playwright'));
const EXE = process.env.PLAYWRIGHT_BROWSER || path.join(os.homedir(), 'Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell');
const ROOT = path.resolve(__dirname, '..');
const url = 'file://' + (process.argv[2] || ROOT) + '/index.html';
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: EXE });
  const fails = [];
  let checks = 0;
  const expect = (key, name, got, want) => { checks++; if (got !== want) fails.push(`${key} ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
  for (const [size, vp] of [['phone', { width: 390, height: 844 }], ['wide', { width: 1280, height: 860 }]]) {
    for (const look of (process.argv[3] || 'abcdefg').split('')) {
      const key = size + '-' + look;
      const ctx = await browser.newContext({ viewport: vp, hasTouch: size === 'phone' });
      await ctx.route(/wa\.me|whatsapp/, r => r.abort());
      await ctx.route(/supabase\.co/, r => r.abort());   // the tests never read or write the live shop: the app then runs from data.js
      const page = await ctx.newPage();
      page.setDefaultTimeout(6000);
      const errs = [];
      try {
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(url + '#look-' + look, { waitUntil: 'networkidle' });
      if (size === 'wide') { await page.click('.pbar [data-view="phone"]'); await page.waitForTimeout(300); }
      const lang = look === 'c' || look === 'e' || look === 'g' ? 'ar' : 'en';
      await page.click(`#app [data-pick-lang="${lang}"]`);
      await page.waitForTimeout(350);
      const word = lang === 'ar' ? 'خبز' : 'bread';
      const typeIn = async (sel, text) => { await page.click(sel); await page.keyboard.type(text, { delay: 25 }); };
      const focused = () => page.evaluate(() => document.activeElement && document.activeElement.id);

      // a tap on empty space must not redraw the screen
      await page.evaluate(() => { document.getElementById('view').firstElementChild.setAttribute('data-mark', '1'); });
      await page.mouse.click(vp.width / 2, size === 'wide' ? 92 : 30);   // the same spot of the app: in a wide window the phone sits under the strip
      expect(key, 'stray tap keeps the screen', await page.evaluate(() => !!document.querySelector('#view [data-mark]')), true);

      // search: arrive with the cursor in the field, type at once, then tap and type more
      await (await page.$('#view [data-go="search"], #tab [data-tab="search"]')).click();
      await page.waitForTimeout(400);
      expect(key, 'search focus on open', await focused(), 'q');
      await page.keyboard.type(word, { delay: 25 });
      expect(key, 'search typed at once', await page.inputValue('#q'), word);
      expect(key, 'search finds bread', await page.evaluate(() => document.querySelectorAll('#results .pc').length) > 0, true);
      await page.click('#view .pc-name');           // look at a result
      await page.click('#sheet [data-close]');
      await page.waitForTimeout(450);
      await page.click('#q');
      await page.keyboard.press('End');
      await page.keyboard.type('zz', { delay: 25 });
      expect(key, 'search typed after a tap', await page.inputValue('#q'), word + 'zz');
      expect(key, 'search keeps the cursor', await focused(), 'q');
      expect(key, 'search says nothing found', await page.evaluate(() => !!document.querySelector('#results .none')), true);

      // the note in the product sheet
      await page.click('#tab [data-tab="home"]');
      if (!(await page.$('#view [data-go="cat/meat"]'))) {   // look G: turn the tray to the butcher first
        await page.evaluate(() => document.querySelector('#view [data-dial-cat="meat"]').click());
        await page.waitForTimeout(1000);
      }
      await page.evaluate(() => document.querySelector('#view [data-go="cat/meat"]').click());
      await page.waitForTimeout(look === 'g' ? 1000 : 400);
      await page.click('[data-open="minced-beef"]');
      await page.waitForTimeout(450);
      await typeIn('#sh-note', 'no fat');
      expect(key, 'note typed', await page.inputValue('#sh-note'), 'no fat');
      await page.click('#sheet [data-commit]');
      await page.waitForTimeout(450);

      // name and address on the order screen
      await page.click('#tab [data-tab="cart"]');
      expect(key, 'note kept in basket', await page.evaluate(() => document.querySelector('.line-txt small').textContent.includes('no fat')), true);
      await page.click('#view [data-go="order"]');
      await page.waitForTimeout(400);
      await typeIn('#f-name', 'Um Ali');
      expect(key, 'name typed', await page.inputValue('#f-name'), 'Um Ali');
      expect(key, 'name keeps the cursor', await focused(), 'f-name');
      await typeIn('#f-area', 'School street 3');
      expect(key, 'address typed', await page.inputValue('#f-area'), 'School street 3');
      await typeIn('#f-phone', '03 123 456');
      expect(key, 'phone typed', await page.inputValue('#f-phone'), '03 123 456');
      expect(key, 'phone keeps the cursor', await focused(), 'f-phone');
      await typeIn('#f-note', 'ring twice');
      expect(key, 'order note typed', await page.inputValue('#f-note'), 'ring twice');
      const href = decodeURIComponent(await page.getAttribute('#waLink', 'href'));
      expect(key, 'message carries what was typed', ['Um Ali', 'School street 3', 'no fat', '03 123 456', 'ring twice'].every((part) => href.includes(part)), true);

      // the same two boxes in Account, then the look buttons
      await page.click('#view [data-back]');
      await page.click('#tab [data-tab="me"]');
      await typeIn('#m-name', '!');
      expect(key, 'account name typed', (await page.inputValue('#m-name')).includes('!'), true);
      await typeIn('#m-area', '!');
      expect(key, 'account address typed', (await page.inputValue('#m-area')).includes('!'), true);
      expect(key, 'account address keeps the cursor', await focused(), 'm-area');
      const other = look === 'a' ? 'b' : 'a';
      await page.click(`#view [data-set-look="${other}"]`);
      await page.waitForTimeout(300);
      expect(key, 'look button still switches', await page.evaluate(() => document.getElementById('app').dataset.look), other);
      if (size === 'wide') {
        await page.click(`.pbar [data-set-look="${look}"]`);
        expect(key, 'strip look button switches', await page.evaluate(() => document.getElementById('app').dataset.look), look);
      }
      expect(key, 'no page errors', errs.join(';'), '');
      } catch (e) { fails.push(key + ' stopped: ' + String(e.message).split('\n')[0]); }
      await ctx.close();
    }
  }
  await browser.close();
  console.log(JSON.stringify({ checks, failed: fails.length, fails }, null, 1));
})().catch(e => { console.error('FAILED', e); process.exit(1); });
