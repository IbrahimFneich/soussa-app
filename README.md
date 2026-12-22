# Soussa Fresh Market app (prototype)

A clickable prototype of a shopping app for Soussa Fresh Market, a Lebanese market: groceries, vegetables, the butcher, chicken, fish, dairy and more. It is a prototype, not the market's live shop: the products and prices are samples.

- Prototype: https://ibrahimfneich.github.io/soussa-app/
- The six looks side by side: https://ibrahimfneich.github.io/soussa-app/looks.html

## What it does

- Asks for Arabic or English on first open, keeps the choice, and can switch any time.
- 12 sections and 169 sample products, with search in both languages.
- A product opens as a sheet: weight in 250 g or 500 g steps, the butcher's cut or the fish counter's preparation, and a note.
- The basket becomes a ready WhatsApp message. Nothing is ordered until the shopper presses send in WhatsApp.
- Six looks (A to F) share every screen. Switch on the welcome screen, in the Account tab, beside the phone on a wide screen, or with `#look-a` to `#look-f` at the end of the address.

## What is real and what is a stand-in

| Real | Stand-in |
|:--|:--|
| The market's name and logo (its Instagram profile picture) | Products, prices, delivery times |
| "Soussa Offer", the Choco King box at 295,000 L.L and "6 pieces for 100,000 L.L", seen in the market's own reel | Product pictures: ingredient pictures from TheMealDB and TheCocktailDB |
| | The market's phone number: none yet, so WhatsApp asks which contact to send to |

Replace the stand-ins with the market's own photos, prices and number before any real use.

## Files

| File | What it is |
|:--|:--|
| `index.html`, `app.css`, `app.js` | The prototype. No build step, no framework. |
| `looks.html`, `looks.css`, `looks.js` | The six looks board. |
| `data.js` | The sample catalogue, written by `tools/build_catalog.py`. |
| `img/p/` | One picture per product. |
| `tools/build_catalog.py` | Rebuilds `data.js` and the pictures: `python3 -I tools/build_catalog.py <a cache folder>`. Needs Pillow and `cwebp`. |
| `tools/typing.cjs` | Types into every text box with real taps and key presses, in every look: `node tools/typing.cjs`. |
| `tools/walk.cjs` | Walks every screen of every look in both languages and saves pictures: `node tools/walk.cjs <a folder for the pictures>`. |

The two test scripts need Playwright. They look for it where it sits on the machine they were written on; set `PLAYWRIGHT_MODULE` and `PLAYWRIGHT_BROWSER` to point elsewhere.

## Privacy: what the page keeps and what leaves it

- Kept in the browser of the device, and nowhere else: the language, the look, the basket, the name and address typed on the order screen, and the last order.
- Sent by the page itself: nothing. An order leaves only when the shopper presses send in WhatsApp.
- Others that see a visit: the fonts load from Google (`fonts.googleapis.com`, `fonts.gstatic.com`), and the web host, GitHub Pages, logs the address of each visitor.

## Rights

No licence is granted: all rights reserved. The name and logo belong to Soussa Fresh Market. The product pictures belong to their owners and are here as stand-ins only.
