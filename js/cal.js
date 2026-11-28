/* Add-to-calendar helpers shared by the site and the /calendar/ share link.
   iPhone/iPad: the .ics link opens Apple's "Add All" sheet directly (no download step).
   Android: Google Calendar links, one per event, open the app with the event filled in; the guest taps Save.
   Anything else (computers): the .ics file, which Outlook / Apple Calendar / Google import. */
(function () {
  "use strict";
  var ua = navigator.userAgent || "";
  var isApple = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);

  // "1:45 PM" on "2026-11-30" in India time -> "20261130T081500Z"
  function utc(dateISO, t, addDays) {
    var m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(t).trim());
    var h = +m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0);
    var p = dateISO.split("-");
    var ms = Date.UTC(+p[0], +p[1] - 1, +p[2] + (addDays || 0), h, +m[2]) - 330 * 60 * 1000;
    return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  function googleLink(e, W, i) {
    var start = utc(e.dateISO, e.start), end = utc(e.dateISO, e.end);
    if (end <= start) end = utc(e.dateISO, e.end, 1);
    var page = W.siteUrl + (i === 0 ? "" : "#" + e.id);
    var details = e.flow.map(function (f) { return f.t + "  " + f.title + (f.note ? " (" + f.note + ")" : ""); }).join("\n") +
      (e.dress ? "\n\nDress code: " + e.dress.theme : "") +
      (e.venue.mapsLink ? "\nDirections: " + e.venue.mapsLink : "") +
      "\nDetails: " + page;
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(e.name + " - " + W.couple.a + " & " + W.couple.b) +
      "&dates=" + start + "/" + end +
      "&ctz=Asia%2FKolkata" +
      "&location=" + encodeURIComponent(e.venue.name + ", " + e.venue.address) +
      "&details=" + encodeURIComponent(details);
  }

  window.WeddingCal = { isApple: isApple, isAndroid: isAndroid, googleLink: googleLink };
})();
