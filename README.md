# Soussa Fresh Market app

A shopping app for Soussa Fresh Market, a Lebanese market: groceries, vegetables, the butcher, chicken, fish, dairy and more. A shopper fills a basket and sends the order to the market on WhatsApp. It installs on a phone like an app and works without internet. On a computer it is laid out as a web shop.

The market runs it from an admin panel: add a product, change a price, set an offer, mark something out of stock, and every phone follows within about 20 seconds.

It runs on sample products and prices until the market enters its own. See "What is real and what is a stand-in".

- The app: https://ibrahimfneich.github.io/soussa-app/
- The admin panel: https://ibrahimfneich.github.io/soussa-app/admin.html (**open demo: no sign-in, anyone with the link can change the shop**)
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
- Seven looks (A to G) share every screen. Switch in the Account tab, on the welcome screen, in the strip above the shop on a wide screen, or with `#look-a` to `#look-g` at the end of the address.
- Look G, "The tray", is the one that moves. With "reduce motion" on, it is still.

## On a computer: the desktop layout

From a window 1000 px wide, the same app is drawn as a web shop. Phones and small tablets are not changed by it.

- **Top bar** in place of the tab bar: the search box, Offers, My orders, Saved, Account, the language, and a basket button with the number of products and the total.
- **Home**: the sections in one row, the offer of the week with two smaller ones, then rows of products.
- **Search**: typing in the top bar opens the results under it. The box is emptied on leaving them.
- **A product** opens as a dialog in the middle, the picture beside the choices.
- **The basket** slides in from the side over the screen that was open. Continue leads to the order, with the form on one side and the order, the sums and the send button on the other.
- **The seven looks** keep their colours, type, shapes and product card. Looks C and E list products in rows, so they show three and two in a row; the others show six. The phone home of each look (the tray of look G, the stories of look F) stays on the phone.
- **The strip above the shop** belongs to the prototype: the look, a switch between Desktop and Phone (the phone in its frame, for showing it on a laptop), and Start again. The choice of view is remembered.

The layout is in `desk.css`, which the page loads only from 1000 px. It applies while `<html>` has the class `desk`.

## The admin panel: `admin.html`

Three screens, in Arabic or English, made for a phone and wider on a computer.

| Screen | What the market does there |
|:--|:--|
| Products | Search and filter the shelf. Add a product with its names in both languages, section, unit and a picture from the phone. Change a price by typing it in L.L or in dollars (the other box follows). Set an offer with the price before it, mark out of stock, hide, delete, choose the main offer and the most ordered. |
| Sections | Add, rename, reorder, recolour, choose the picture, hide. A section can be deleted once it is empty. |
| Market | The dollar rate (every L.L price follows it), the WhatsApp number orders go to, phone, Instagram, the smallest delivered order, delivery areas with a fee each, opening hours. "Put the sample shop back" resets the demo. |

- Every save can be undone once, from the message that confirms it. A delete takes two taps.
- Two people saving at the same time cannot silently overwrite each other: the second is told, and sees the first one's change.
- A picture is made small in the browser before it is sent: a square of 600 pixels at most, under 280 KB.

**How it reaches the phones.** The whole shop (rate, sections, products, settings) is one document in one row of a small database (Supabase, Frankfurt). `live.js` reads it when the app opens, asks every 20 seconds whether it changed, and keeps the last copy on the phone, so the app still opens without internet on the market's last prices. `data.js` is only the starting sample.

**Nothing from the database is trusted.** `live.js` rebuilds the document field by field before the app or the admin panel uses it: names lose the characters that could carry code, ids must be plain words, prices must be numbers, colours must be colours, a picture must come from the shop's own picture store.

**It is an open demo.** There is no sign-in, and the admin link is in the app's Account tab while `demo` is `true`. Anyone can change products, prices and the number orders are sent to. The worst case: someone changes that number, and a visitor who then sends an order sends her name and address to a stranger. Before real shoppers use it, close it. That takes three things, listed in `db/schema.sql`: a sign-in in `admin.html`, a list of who is an admin, and the two "open demo" rules rewritten to check that list. Changing the rules to `to authenticated` alone is not enough, because anyone can make an account while sign-ups are open.

## The market's settings: `config.js`

The market now sets these in the admin panel's Market screen, and what it saves there wins. `config.js` holds the values the app starts with, and says where the live shop is. Every value may stay empty, and the app still works.

| Setting | What it does | When it is empty |
|:--|:--|:--|
| `whatsapp` | Orders open in the chat with this number | WhatsApp asks the shopper which chat to send to |
| `phone` | A "Call the market" row in Help | The row says the number is to be added |
| `instagram` | An Instagram row in Help | No row |
| `minOrderUsd` | The smallest basket for delivery; a smaller one cannot be sent for delivery | No minimum |
| `areas` | An area list on the order screen, with a delivery fee for each, added to the total | The shopper writes her address and the message says the market confirms the fee |
| `hours` | Opening hours in Help, and a note on the order screen when the market is closed | The app does not say open or closed |
| `demo` | `true` shows the note that products and prices are samples, and the link to the admin panel | |
| `liveUrl`, `liveKey` | Where the live shop is, and the public key that reads it | The app runs from `data.js` alone and there is no admin panel |

Only `instagram` is filled in today. The rest is not known yet. `liveKey` is a public key by design: it opens only what the database's own rules allow.

## What is real and what is a stand-in

| Real | Stand-in |
|:--|:--|
| The market's name and logo (its Instagram profile picture, 150 px, also used for the app icon) | Products and prices |
| "Soussa Offer", the Choco King box at 295,000 L.L and "6 pieces for 100,000 L.L", seen in the market's own reel | Product pictures: ingredient pictures from TheMealDB and TheCocktailDB |
| Its Instagram name | The dollar rate, 89,500 L.L, in `data.js` |
| | The market's WhatsApp number, phone, delivery areas, fees and hours: none yet |

Replace the stand-ins with the market's own photos, prices and settings before any real use: all of it can now be done from the admin panel.

## Files

| File | What it is |
|:--|:--|
| `index.html`, `app.css`, `app.js` | The app. No build step, no framework. |
| `desk.css` | The desktop layout, for windows from 1000 px wide. |
| `admin.html`, `admin.css`, `admin.js` | The admin panel. |
| `live.js` | Reads and writes the live shop, checks everything that comes from it, keeps the last copy on the phone. Used by both the app and the admin panel. |
| `db/schema.sql` | The database: one table with one row, the picture store, and the rules on who may read and write. |
| `config.js` | The settings the app starts with, and where the live shop is. |
| `data.js` | The sample catalogue, written by `tools/build_catalog.py`. |
| `manifest.webmanifest`, `sw.js`, `img/brand/icon-*.png` | What makes it installable and able to open without internet. |
| `img/p/` | One picture per product. |
| `looks.html`, `looks.css`, `looks.js` | The board of the first six looks. |
| `tools/build_catalog.py` | Rebuilds `data.js` and the pictures: `python3 -I tools/build_catalog.py <a cache folder>`. Needs Pillow and `cwebp`. |
| `tools/flow.cjs` | Uses the app like a shopper and checks what it does: the order and its message, kept orders, saved products, search, the back button, the settings, an old saved state, working offline. |
| `tools/admin.cjs` | The market and a shopper together: a change made in the admin panel shows in the shop. Prices, a new product with a picture, offers, out of stock, hidden, sections, settings, two people saving at once, a database that is down, and a catalogue full of hostile text. It talks to a stand-in database, never the live one. |
| `tools/typing.cjs` | Types into every text box of the phone layout with real taps and key presses, in every look. |
| `tools/desk.cjs` | Uses the desktop layout with real clicks and key presses, in every look: the top bar and its search, the product dialog, the basket drawer, the order in two columns, the strip, narrow and very wide windows. |
| `tools/walk.cjs` | Walks every screen of every look in both languages and saves pictures: `node tools/walk.cjs <a folder for the pictures>`. |

The five test scripts need Playwright and Node 18 or newer. None of them reads or writes the live shop. They look for Playwright where it sits on the machine they were written on; set `PLAYWRIGHT_MODULE` and `PLAYWRIGHT_BROWSER` to point elsewhere.

After replacing a picture under its old name, raise the number in `CACHE` at the top of `sw.js`: phones keep pictures by name.

## Privacy: what the app keeps and what leaves it

- Kept in the browser of the device, and nowhere else: the language, the look, the basket, the name, phone and address typed in, the orders sent, the saved products and the last searches. "Delete my data from this device" in the Account tab removes all of it.
- Sent by the app itself: nothing about the shopper. An order leaves only when the shopper presses send in WhatsApp. The app only asks the live shop for the catalogue.
- Others that see a visit: the fonts load from Google (`fonts.googleapis.com`, `fonts.gstatic.com`), the web host, GitHub Pages, logs the address of each visitor, and so does the database host, Supabase, each time the app asks for the catalogue.
- The admin panel keeps nothing about a person: it stores products, prices, pictures and the market's own contact details.

## Rights

No licence is granted: all rights reserved. The name and logo belong to Soussa Fresh Market. The product pictures belong to their owners and are here as stand-ins only.
