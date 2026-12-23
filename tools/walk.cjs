// Walks the prototype in a hidden browser: every look, both languages, every screen.
const os = require('os');
const path = require('path');
// Playwright sits in nvm's node 16 global folder on the machine this was written on, and the
// installed browser build is newer than that copy expects, so both places can be set from outside.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || path.join(os.homedir(), '.nvm/versions/node/v16.20.2/lib/node_modules/playwright'));
const EXE = process.env.PLAYWRIGHT_BROWSER || path.join(os.homedir(), 'Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell');
const ROOT = path.resolve(__dirname, '..');
const out = process.argv[2];
const looks = (process.argv[3] || 'abcdefg').split('');
const langs = (process.argv[4] || 'en,ar').split(',');
const url = 'file://' + ROOT + '/index.html';

const check = () => {
  const app = document.getElementById('app').getBoundingClientRect();
  const bad = [];
  const view = document.getElementById('view');
  if (view.scrollWidth > view.clientWidth + 1) bad.push('view scrolls sideways ' + view.scrollWidth + '>' + view.clientWidth);
  const roots = ['#view', '#tab'];
  if (document.getElementById('app').classList.contains('sheet-open')) roots.push('#sheet');
  document.querySelectorAll(roots.map(r => r + ' *').join(',')).forEach(el => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const sc = el.closest('.plist.rail, .chips, .cats.home, .a-offer, .d-arch, .f-media, .usual-pics, .g-zone');
    if (sc && sc !== el) { const cs = getComputedStyle(sc); if (cs.overflowX !== 'visible' || cs.overflow !== 'visible') return; }
    if (getComputedStyle(el).position === 'absolute' && (r.width <= 2 || r.height <= 2)) return;
    if (r.left < app.left - 1.5 || r.right > app.right + 1.5) bad.push('outside: ' + el.tagName + '.' + String(el.className).slice(0, 30) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
  });
  // text that is cut inside its own box
  document.querySelectorAll('#view button, #view h1, #view h2, #view b, #view em, #tab em, #sheet button').forEach(el => {
    if (!el.offsetParent) return;
    const cs = getComputedStyle(el);
    if (cs.textOverflow === 'ellipsis') return;
    if (el.scrollWidth > el.clientWidth + 2 && cs.overflow !== 'visible') bad.push('cut text: ' + el.className + ' "' + el.textContent.slice(0, 20) + '"');
  });
  return [...new Set(bad)].slice(0, 10);
};

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: EXE });
  const report = {};
  for (const look of looks) for (const lang of langs) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    await ctx.route(/wa\.me|whatsapp/, r => r.abort());
    const page = await ctx.newPage();
    const key = look + '-' + lang;
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/wa\.me|ERR_FAILED|net::/.test(m.text())) errs.push('console ' + m.text()); });
    await page.goto(url + '#look-' + look, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    let n = 0;
    const snap = async (name) => {
      await page.waitForTimeout(look === 'g' ? 1150 : 450);   // look G opens a screen with a longer motion
      const bad = await page.evaluate(check);
      if (bad.length) errs.push(name + ': ' + bad.join(' | '));
      await page.screenshot({ path: `${out}/${key}-${String(++n).padStart(2, '0')}-${name}.png` });
    };
    // real taps and key presses: a direct fill hides fields that cannot take the cursor
    const typeIn = async (sel, text) => { await page.click(sel); await page.keyboard.type(text, { delay: 15 }); };
    // Most looks link to a section from the home screen; on look G the tray is turned to it first.
    const openCat = async (id) => {
      const direct = await page.$('#view [data-go="cat/' + id + '"]');
      if (!direct) {
        await page.evaluate((id) => document.querySelector('#view [data-dial-cat="' + id + '"]').click(), id);
        await page.waitForTimeout(1000);
      }
      await page.evaluate((id) => document.querySelector('#view [data-go="cat/' + id + '"]').click(), id);
    };
    const scroll = (y) => page.evaluate((y) => { document.getElementById('view').scrollTop = y; }, y);
    await snap('welcome');
    await page.click(`[data-pick-lang="${lang}"]`);
    await snap('home');
    await scroll(560); await snap('home2');
    await scroll(99999); await snap('home3');
    // sections page, then the vegetables section
    await openCat('veg');
    await snap('cat');
    await page.click('[data-add="tomatoes"]');
    await page.click('[data-inc="tomatoes"]');
    await page.click('[data-add="cucumber"]');
    await snap('cat-added');
    await page.click('[data-back]');
    await openCat('meat');
    await snap('meat');
    await page.click('[data-open="minced-beef"]');
    await snap('sheet');
    await page.click('[data-qty="0.75"]');
    await page.click('[data-opt="grind:coarse"]');
    await typeIn('#sh-note', lang === 'ar' ? 'بدون دهن، بكيسين' : 'No fat, in two bags');
    await page.evaluate(() => { document.getElementById('sheet').scrollTop = 9999; });
    await snap('sheet2');
    await page.click('[data-commit]');
    await page.click('[data-tab="offers"]');
    await snap('offers');
    await page.click('[data-add="choco-king"]');
    await page.click('[data-tab="cart"]');
    await snap('cart');
    await scroll(99999); await snap('cart2');
    await page.click('[data-go="order"]');
    await typeIn('#f-name', lang === 'ar' ? 'أم علي' : 'Um Ali');
    await typeIn('#f-area', lang === 'ar' ? 'شارع المدرسة، بناية الأمل، الطابق 3' : 'School street, Amal building, 3rd floor');
    await page.click('[data-when="t1"]');
    await snap('order');
    await scroll(99999); await snap('order2');
    const href = await page.getAttribute('#waLink', 'href');
    await page.evaluate(() => { const a = document.getElementById('waLink'); a.removeAttribute('target'); a.addEventListener('click', e => e.preventDefault()); a.click(); });
    await page.waitForTimeout(600);
    await snap('sent');
    await page.click('[data-tab="home"]');
    await page.click('[data-tab="me"]');
    await snap('me');
    await scroll(99999); await snap('me2');
    // search
    const hasSearchTab = await page.$('[data-tab="search"]');
    if (hasSearchTab) await page.click('[data-tab="search"]'); else { await page.click('[data-tab="home"]'); await page.evaluate(() => document.querySelector('[data-go="search"]').click()); }
    await page.waitForTimeout(350);
    await page.keyboard.type(lang === 'ar' ? 'خبز' : 'bread', { delay: 15 }); // the field already has the cursor
    await snap('search');
    const hasSections = await page.$('[data-tab="sections"]');
    if (hasSections) { await page.click('[data-tab="sections"]'); await snap('sections'); }
    // a new section, and a whole fish with its preparation choices
    await page.click('[data-tab="home"]');
    await openCat('fish');
    await snap('fish');
    await page.click('[data-open="sea-bass"]');
    await snap('fish-sheet');
    await page.evaluate(() => { document.getElementById('sheet').scrollTop = 9999; });
    await snap('fish-sheet2');
    report[key] = { errs, msg: decodeURIComponent(href.split('text=')[1]).slice(0, 600) };
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})().catch(e => { console.error('WALK FAILED', e); process.exit(1); });
