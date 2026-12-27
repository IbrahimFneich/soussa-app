# Soussa Fresh Market app

A shopping app for Soussa Fresh Market, a Lebanese market: groceries, vegetables, the butcher, chicken, fish, dairy and more. A shopper fills a basket and sends the order to the market on WhatsApp. It installs on a phone like an app and works without internet.

It runs on sample products and prices until the market sends its own. See "What is real and what is a stand-in".

- The app: https://ibrahimfneich.github.io/soussa-app/
- The first six looks side by side: https://ibrahimfneich.github.io/soussa-app/looks.html
- The seventh look, the tray: https://ibrahimfneich.github.io/soussa-app/#look-g

## What it does

**Shopping**
- Asks for Arabic or English on first open, keeps the choice, and can switch any time.
- 12 sections and 169 sample products. Search works in both languages, matches every word typed, and remembers the last searches that led to a product.
- A product opens as a sheet: weight in 250 g or 500 g steps, the butcher's cut or the fish counter's preparation, a note, and a heart to save it.

**Ordering**
- Delivery or pick-up, and a time: as soon as possible, or a part of today or tomorrow. The parts on offer follow the clock.
- Name, phone (optional), address, what to do if a product is missing, a note, and cash in L.L or dollars.
- The order is not sent until it is complete: the missing boxes are marked and say what they need.
- The order becomes a numbered WhatsApp message. Nothing is ordered until the shopper presses send in WhatsApp.

**Afterwards**
- Every order sent is kept on the phone (the last 30): see it, send it again, or put it all back in the basket.
- Saved products, in their own list.
- The phone's back button and the swipe from the edge move inside the app and close an open sheet.

**As an app**
- Installs from the browser: Android offers it in the Account tab, and an iPhone is told the two taps in Safari.
- Opens without internet after the first visit. Pictures seen before are kept; one never seen leaves a quiet empty tile.

**Looks**
- Seven looks (A to G) share every screen. Switch in the Account tab, on the welcome screen, beside the phone on a wide screen, or with `#look-a` to `#look-g` at the end of the address.
- Look G, "The tray", is the one that moves. With "reduce motion" on, it is still.

## The market's settings: `config.js`

Everything the app needs to know about the market is in `config.js`. Every value may stay empty, and the app still works.

| Setting | What it does | When it is empty |
|:--|:--|:--|
| `whatsapp` | Orders open in the chat with this number | WhatsApp asks the shopper which chat to send to |
| `phone` | A "Call the market" row in Help | The row says the number is to be added |
| `instagram` | An Instagram row in Help | No row |
| `minOrderUsd` | The smallest basket for delivery; a smaller one cannot be sent for delivery | No minimum |
| `areas` | An area list on the order screen, with a delivery fee for each, added to the total | The shopper writes her address and the message says the market confirms the fee |
| `hours` | Opening hours in Help, and a note on the order screen when the market is closed | The app does not say open or closed |
| `demo` | `true` shows the note that products and prices are samples | |

Only `instagram` is filled in today. The rest is not known yet.

## What is real and what is a stand-in

| Real | Stand-in |
|:--|:--|
| The market's name and logo (its Instagram profile picture, 150 px, also used for the app icon) | Products and prices |
| "Soussa Offer", the Choco King box at 295,000 L.L and "6 pieces for 100,000 L.L", seen in the market's own reel | Product pictures: ingredient pictures from TheMealDB and TheCocktailDB |
| Its Instagram name | The dollar rate, 89,500 L.L, in `data.js` |
| | The market's WhatsApp number, phone, delivery areas, fees and hours: none yet |

Replace the stand-ins with the market's own photos, prices and settings before any real use.

## Files

| File | What it is |
|:--|:--|
| `index.html`, `app.css`, `app.js` | The app. No build step, no framework. |
| `config.js` | The market's settings. |
| `data.js` | The sample catalogue, written by `tools/build_catalog.py`. |
| `manifest.webmanifest`, `sw.js`, `img/brand/icon-*.png` | What makes it installable and able to open without internet. |
| `img/p/` | One picture per product. |
| `looks.html`, `looks.css`, `looks.js` | The board of the first six looks. |
| `tools/build_catalog.py` | Rebuilds `data.js` and the pictures: `python3 -I tools/build_catalog.py <a cache folder>`. Needs Pillow and `cwebp`. |
| `tools/flow.cjs` | Uses the app like a shopper and checks what it does: the order and its message, kept orders, saved products, search, the back button, the settings, an old saved state, working offline. |
| `tools/typing.cjs` | Types into every text box with real taps and key presses, in every look. |
| `tools/walk.cjs` | Walks every screen of every look in both languages and saves pictures: `node tools/walk.cjs <a folder for the pictures>`. |

The three test scripts need Playwright and Node 18 or newer. They look for Playwright where it sits on the machine they were written on; set `PLAYWRIGHT_MODULE` and `PLAYWRIGHT_BROWSER` to point elsewhere.

After replacing a picture under its old name, raise the number in `CACHE` at the top of `sw.js`: phones keep pictures by name.

## Privacy: what the app keeps and what leaves it

- Kept in the browser of the device, and nowhere else: the language, the look, the basket, the name, phone and address typed in, the orders sent, the saved products and the last searches. "Delete my data from this device" in the Account tab removes all of it.
- Sent by the app itself: nothing. An order leaves only when the shopper presses send in WhatsApp.
- Others that see a visit: the fonts load from Google (`fonts.googleapis.com`, `fonts.gstatic.com`), and the web host, GitHub Pages, logs the address of each visitor.

## Rights

No licence is granted: all rights reserved. The name and logo belong to Soussa Fresh Market. The product pictures belong to their owners and are here as stand-ins only.
