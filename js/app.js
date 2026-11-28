/* One-page site rendered from window.WEDDING. The hash picks the selected tab (#sangeet, #wedding, #stay);
   no hash selects the first event. The selected event's palette and blurred painting become the page background. */
(function () {
  "use strict";
  var W = window.WEDDING;
  var root = document.getElementById("app");

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function dayNum(iso) { return iso.slice(8, 10); }
  function monShort(iso) { return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+iso.slice(5, 7) - 1]; }
  function paletteStyle(ev) {
    var p = ev.palette;
    return "--ev-bg:" + p.bg + ";--ev-fg:" + p.fg + ";--ev-accent:" + p.accent + ";--ev-accent2:" + p.accent2 + ";--ev-soft:" + p.soft;
  }
  var ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.2-.1-1-.4-2-1.2-.7-.7-1.2-1.5-1.4-1.7-.1-.2 0-.4.1-.5l.4-.4.2-.4c.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.4-.3z"/></svg>';
  var ICON_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M12 13v5M9.5 15.5h5"/></svg>';
  var ICON_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>';

  /* ---------- directions: one QR, one site, one Google Maps link on every platform.
     maps.app.goo.gl share links open the Google Maps app on Android and on iOS when it is installed, else the browser. ---------- */
  function mapLink(v) {
    if (typeof v.lat === "number" && typeof v.lng === "number") return "https://www.google.com/maps/dir/?api=1&destination=" + v.lat + "," + v.lng;
    return v.mapsLink || null;
  }
  function directionsButtons(v) {
    var L = mapLink(v);
    if (!L) return '<a class="btn p" aria-disabled="true">' + ICON_PIN + 'Location coming soon</a>';
    return '<a class="btn p" href="' + esc(L) + '" target="_blank" rel="noopener">' + ICON_PIN + 'Directions in Google Maps</a>';
  }

  /* ---------- timeline: time | rail of dots joined by a line | text ---------- */
  function timeline(items) {
    return '<ol class="tl">' + items.map(function (it) {
      return '<li class="row' + (it.cur ? ' cur' : '') + '"><span class="t tnum">' + esc(it.t) + '</span><span class="rail" aria-hidden="true"></span>' +
        '<span class="d">' + it.html + (it.note ? '<small>' + esc(it.note) + '</small>' : '') + '</span></li>';
    }).join("") + '</ol>';
  }

  /* ---------- dress code: theme, vibe and attire up front; the illustrated look in a collapsible ---------- */
  function dressBlock(e) {
    var d = e.dress;
    if (!d) return '<a class="btn s" aria-disabled="true">Coming soon</a>';
    var colours = d.colours ? '<dt>Colours</dt><dd>' + esc(d.colours.label) +
      '<span class="swatches" aria-hidden="true">' + d.colours.swatches.map(function (c) { return '<i style="background:' + esc(c) + '"></i>'; }).join("") + '</span></dd>' : '';
    return '<p class="dress-theme">' + esc(d.theme) + '</p>' +
      (d.vibe ? '<p class="dress-vibe">' + esc(d.vibe) + '</p>' : '') +
      '<dl class="attire">' +
        (d.her ? '<dt>For her</dt><dd>' + esc(d.her) + '</dd>' : '') +
        (d.him ? '<dt>For him</dt><dd>' + esc(d.him) + '</dd>' : '') +
        colours +
      '</dl>' +
      (d.image ? '<details class="fold"><summary>See the look<span class="chev" aria-hidden="true"></span></summary><div class="fold-body">' +
        '<img src="' + esc(d.image) + '" alt="Illustrated outfits for ' + esc(e.name) + '" loading="lazy"></div></details>' : '') +
      (W.weather ? '<p class="note">' + esc(W.weather) + '</p>' : '');
  }

  /* ---------- panels: one for an event, one for the accommodation tab ---------- */
  function eventPanel(sel) {
    return '<section class="panel event" aria-labelledby="ev-name">' +
      '<div class="art"><img src="' + esc(sel.art) + '" alt="' + esc(sel.name) + ' watercolour"></div>' +
      '<header class="evhead">' +
        '<p class="eyebrow">' + esc(sel.dayLabel) + '</p>' +
        '<h2 class="display" id="ev-name">' + esc(sel.name) + '</h2>' +
        '<p class="when tnum">' + esc(sel.start) + ' to ' + esc(sel.end) + ' <span>· ' + esc(sel.venue.name) + '</span></p>' +
      '</header>' +
      '<section class="block">' +
        '<h2 class="sec-title">Getting there</h2>' +
        '<p class="venue-name">' + esc(sel.venue.name) + '</p>' +
        '<p class="venue-addr">' + esc(sel.venue.address) + '</p>' +
        '<div class="btns">' + directionsButtons(sel.venue) + '</div>' +
      '</section>' +
      '<section class="block"><h2 class="sec-title">Dress code</h2>' + dressBlock(sel) + '</section>' +
      (sel.about ? '<section class="block about"><h2 class="sec-title">About</h2><p>' + esc(sel.about) + '</p></section>' : '') +
      '<section class="block">' +
        '<h2 class="sec-title">Flow of the event</h2>' +
        timeline(sel.flow.map(function (f) { return { t: f.t, html: esc(f.title), note: f.note, cur: true }; })) +
      '</section>' +
    '</section>';
  }

  function stayPanel(st) {
    var here = W.events.filter(function (e) { return e.venue.mapsLink && e.venue.mapsLink === st.venue.mapsLink; });
    return '<section class="panel event" aria-labelledby="ev-name">' +
      '<div class="art' + (st.artSmall ? ' art-small' : '') + '"><img src="' + esc(st.art) + '" alt="' + esc(st.hotel) + '"></div>' +
      '<header class="evhead">' +
        '<p class="eyebrow">' + esc(st.name) + '</p>' +
        '<h2 class="display" id="ev-name">' + esc(st.hotel) + '</h2>' +
        '<p class="when">' + esc(st.venue.address) + '</p>' +
      '</header>' +
      '<section class="block">' +
        '<h2 class="sec-title">Getting there</h2>' +
        '<div class="btns">' + directionsButtons(st.venue) + '</div>' +
      '</section>' +
      '<section class="block">' +
        '<h2 class="sec-title">Check-in and check-out</h2>' +
        '<dl class="stay-times">' +
          '<div><dt>Check-in</dt><dd>' + esc(st.checkIn) + '</dd></div>' +
          '<div><dt>Check-out</dt><dd>' + esc(st.checkOut) + '</dd></div>' +
        '</dl>' +
        (st.checkNote ? '<p class="note">' + esc(st.checkNote) + '</p>' : '') +
      '</section>' +
      (here.length ? '<section class="block"><h2 class="sec-title">At this hotel</h2><p>' +
        here.map(function (e) { return 'The <a class="inline" href="' + tabHref(e) + '">' + esc(e.name) + '</a> on ' + dayNum(e.dateISO) + ' ' + monShort(e.dateISO) + ' is held here.'; }).join(" ") +
      '</p></section>' : '') +
    '</section>';
  }

  /* add to calendar: iPhone gets Apple's "Add All" sheet, Android gets one Google Calendar link per event */
  function calendarCta() {
    var C = window.WeddingCal;
    if (C && C.isAndroid) {
      return '<details class="hero-cta calpick"><summary class="btn s cal">' + ICON_CAL + 'Add to Google Calendar</summary>' +
        '<div class="calpick-list"><p class="note">Tap each event, then Save.</p>' +
        W.events.map(function (e, i) {
          return '<a class="btn s" href="' + esc(C.googleLink(e, W, i)) + '" target="_blank" rel="noopener">' +
            '<span class="tnum">' + dayNum(e.dateISO) + ' ' + monShort(e.dateISO) + '</span> ' + esc(e.name) + '</a>';
        }).join("") + '</div></details>';
    }
    return W.calendarFile ? '<p class="hero-cta"><a class="btn s cal" href="' + esc(W.calendarFile) + '">' + ICON_CAL + 'Add all events to calendar</a></p>' : '';
  }

  /* first event lives at the bare URL so the QR link never depends on an event id */
  function tabHref(e) { return e === W.events[0] ? '#' : '#' + e.id; }

  /* ---------- render ---------- */
  function render(sel) {
    var evs = W.events;

    var html =
      '<div class="bgart" style="background-image:url(&quot;' + esc(sel.wash || sel.art) + '&quot;)"></div><div class="bgtint"></div>' +
      '<main class="wrap">' +
        '<header class="hero">' +
          '<p class="eyebrow">' + esc(W.dateLine) + ' <span class="dot">·</span> ' + esc(W.city) + '</p>' +
          '<h1 class="display">' + esc(W.couple.a) + ' <span class="amp">&amp;</span> ' + esc(W.couple.b) + '</h1>' +
          '<p class="lead">' + esc(W.invite) + '</p>' +
          calendarCta() +
        '</header>' +

        '<nav class="strip" aria-label="Events"><ul class="tabs">' +
          evs.map(function (e) {
            return '<li><a class="tab" href="' + tabHref(e) + '"' + (e.id === sel.id ? ' aria-current="true"' : '') + '>' +
              '<small class="tnum">' + dayNum(e.dateISO) + ' ' + monShort(e.dateISO) + '</small><b>' + esc(e.name) + '</b></a></li>';
          }).join("") +
          (W.stay ? '<li><a class="tab" href="#' + W.stay.id + '"' + (W.stay.id === sel.id ? ' aria-current="true"' : '') + '>' +
            '<small>' + esc(W.stay.chipLabel) + '</small><b>' + esc(W.stay.name) + '</b></a></li>' : '') +
        '</ul></nav>' +

        (sel === W.stay ? stayPanel(sel) : eventPanel(sel)) +

        '<footer>' +
          '<p class="eyebrow">Questions? Message us</p>' +
          '<ul class="contacts">' +
            (W.contact || []).map(function (c) { return '<li><a class="wa" href="https://wa.me/91' + esc(String(c.phone).replace(/\D/g, "")) + '" target="_blank" rel="noopener">' + ICON_WA + '<b>' + esc(c.name) + '</b></a></li>'; }).join("") +
          '</ul>' +
        '</footer>' +
      '</main>';

    document.documentElement.setAttribute("style", paletteStyle(sel));
    root.innerHTML = html;
    document.title = W.couple.a + " & " + W.couple.b + " · " + sel.name;
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute("content", sel.palette.bg);
  }

  var lastId = null;
  function route() {
    var id = (location.hash || "").replace(/^#\/?/, "");
    if (!id) id = W.events[0].id;
    var all = W.events.concat(W.stay ? [W.stay] : []);
    var sel = all.filter(function (e) { return e.id === id; })[0] || W.events[0];
    var hadRender = lastId !== null;
    var stripTop = hadRender ? (document.querySelector(".strip") || {}).offsetTop : 0;
    render(sel);
    // keep the strip in view when switching events after the first paint; initial load stays at the top
    if (hadRender && sel.id !== lastId) {
      var strip = document.querySelector(".strip");
      if (strip && window.scrollY > strip.offsetTop) window.scrollTo(0, strip.offsetTop);
    }
    // centre the selected chip in the strip, including on first load (e.g. a direct #stay link); never scrolls the page
    var tabs = document.querySelector(".tabs"), cur = document.querySelector('.tab[aria-current="true"]');
    if (tabs && cur) {
      var tr = tabs.getBoundingClientRect(), cr = cur.getBoundingClientRect();
      tabs.scrollLeft += (cr.left + cr.width / 2) - (tr.left + tr.width / 2);
    }
    lastId = sel.id;
  }

  window.addEventListener("hashchange", route);
  route();
})();
