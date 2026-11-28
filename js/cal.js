/* Add-to-calendar, shared by the site and the /calendar/ share link.
   It works like the Formula 1 calendar: guests subscribe once to wedding.ics and every entry appears;
   if a timing changes later, their calendar picks it up on its next refresh.
   The phone is detected from the browser and the guest sees one button for their calendar:
     iPhone/iPad  -> Apple Calendar subscription (webcal://), fallback link: Google Calendar
     Android      -> the calendar file (one-time import),     fallback link: each entry on its own
     computer     -> Google Calendar subscription,            fallback link: the file for Apple Calendar / Outlook */
(function () {
  "use strict";
  var ua = navigator.userAgent || "";
  var isApple = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

  // "1:45 PM" on "2026-11-30" in India time -> "20261130T081500Z"
  function utc(dateISO, t, addDays) {
    var m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(t).trim());
    var h = +m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0);
    var p = dateISO.split("-");
    var ms = Date.UTC(+p[0], +p[1] - 1, +p[2] + (addDays || 0), h, +m[2]) - 330 * 60 * 1000;
    return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  function icsUrl(W) { return W.siteUrl + (W.calendarFile || "wedding.ics"); }
  function webcalUrl(W) { return icsUrl(W).replace(/^https?:/, "webcal:"); }
  function googleSubscribeUrl(W) { return "https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(webcalUrl(W)); }

  // every calendar entry across the events, in order
  function entries(W) {
    var out = [];
    W.events.forEach(function (e, i) {
      (e.cal || [{ title: e.name, from: e.start, to: e.end }]).forEach(function (c) { out.push({ c: c, e: e, i: i }); });
    });
    return out;
  }

  function googleEventUrl(x, W) {
    var c = x.c, e = x.e;
    var start = utc(e.dateISO, c.from), end = utc(e.dateISO, c.to);
    if (end <= start) end = utc(e.dateISO, c.to, 1);
    var page = W.siteUrl + (x.i === 0 ? "" : "#" + e.id);
    var details = (c.note ? c.note + "\n\n" : "") + (e.dress ? "Dress code: " + e.dress.theme + "\n" : "") +
      (e.venue.mapsLink ? "Directions: " + e.venue.mapsLink + "\n" : "") + "Details: " + page;
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(c.title + " - " + W.couple.a + " & " + W.couple.b) +
      "&dates=" + start + "/" + end + "&ctz=Asia%2FKolkata" +
      "&location=" + encodeURIComponent(c.location || (e.venue.name + ", " + e.venue.address)) +
      "&details=" + encodeURIComponent(details);
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M12 13v5M9.5 15.5h5"/></svg>';
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* One primary button for this phone, plus one quiet fallback link.
     Android: the Google Calendar app accepts a subscription link, says "saved" and adds nothing (tested 28 Nov),
     so Android gets the calendar file instead; opening it adds every entry (tested on Shail's phone). */
  function ctaHTML(W) {
    var n = entries(W).length;
    var primary, fallback, sub;
    if (isApple) {
      primary = '<a class="btn p cal" href="' + esc(webcalUrl(W)) + '">' + ICON + 'Add to Apple Calendar</a>';
      sub = 'All ' + n + ' timings in one go. Updates if anything changes.';
      fallback = '<a class="cal-alt" href="' + esc(googleSubscribeUrl(W)) + '" target="_blank" rel="noopener">I use Google Calendar</a>';
    } else if (isAndroid) {
      primary = '<a class="btn p cal" href="' + esc(icsUrl(W)) + '">' + ICON + 'Add to calendar</a>';
      sub = 'All ' + n + ' timings in one go. Tap Open when it downloads.';
      fallback = '<details class="cal-each"><summary class="cal-alt">Add entries one at a time instead</summary><div class="cal-list">' +
        entries(W).map(function (x) {
          return '<a class="btn s" href="' + esc(googleEventUrl(x, W)) + '" target="_blank" rel="noopener"><span class="tnum">' +
            x.e.dateISO.slice(8, 10) + ' ' + MON[+x.e.dateISO.slice(5, 7) - 1] + ' · ' + esc(x.c.from) + '</span>' + esc(x.c.title) + '</a>';
        }).join("") + '</div></details>';
    } else {
      primary = '<a class="btn p cal" href="' + esc(googleSubscribeUrl(W)) + '" target="_blank" rel="noopener">' + ICON + 'Add to Google Calendar</a>';
      sub = 'All ' + n + ' timings in one go. Updates if anything changes.';
      fallback = '<a class="cal-alt" href="' + esc(icsUrl(W)) + '">Apple Calendar or Outlook</a>';
    }
    return '<div class="cal-cta">' + primary + '<p class="cal-sub">' + sub + '</p>' + fallback + '</div>';
  }

  window.WeddingCal = { isApple: isApple, isAndroid: isAndroid, entries: entries, ctaHTML: ctaHTML,
    googleEventUrl: googleEventUrl, googleSubscribeUrl: googleSubscribeUrl, webcalUrl: webcalUrl };
})();
