# Sharanya & Shail wedding site

Static site, no build step. Live at https://shailpatel25000.github.io/shail-sharanya-wedding/ (GitHub Pages, deploys from `main` about a minute after a push). Short link guests have: https://tinyurl.com/sharanyashail/ (keep the trailing slash; it shows the image preview in WhatsApp).

The owner is Shail. He makes the product calls. Keep replies short.

## Where things are

- `js/content.js` — all content: names, events, timings, venues, map links, dress codes, accommodation, contacts. Most edits happen only here.
- `js/app.js` — renders the one-page site from content.js. Hash picks the tab: bare URL = first event, `#sangeet`, `#wedding`, `#stay`.
- `js/cal.js` — the single "Add to calendar" button. iPhone gets Apple Calendar (webcal), everything else gets Google Calendar's own add-calendar link. Android's Calendar app silently drops plain .ics subscription links, which is why the calendar is hosted in Google.
- `css/site.css` — styles. Each event's colours come from its `palette` in content.js.
- `calendar/index.html` — shareable add-to-calendar page.
- `art/` — paintings, outfit images, share card, icons. `scripts/art.py` and `scripts/make-ics.js` regenerate art and `wedding.ics`.

## Rules for any change

1. Bump the `?v=N` query on the CSS/JS links in `index.html` and `calendar/index.html` on every change, or phones keep the old files.
2. After changing any timing or venue, run `node scripts/make-ics.js` and commit `wedding.ics`.
3. **Timings also live in a public Google Calendar** ("Sharanya & Shail wedding", owner shailpatel25000@gmail.com). That is what guests are subscribed to. A cloud session cannot edit it. Tell Shail which entry to change in the Google Calendar app (8 entries: Mehendi, Haldi, Sangeet, Sangeet performances, Sangeet open floor, Baraat, Varmala, Wedding ceremonies and dinner).
4. Names read "Sharanya & Shail" everywhere.
5. Push straight to `main` when Shail asks for a change to go live; the site has no review step. Commit as the GitHub no-reply author, never a personal or work email.
6. Check at phone width (about 375px) with no sideways scrolling before pushing.
