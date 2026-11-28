// Builds wedding.ics from js/content.js so the calendar always matches the site.
// Run from the repo root:  node scripts/make-ics.js
// One file, all events. iPhone opens it as "Add All"; Android hands it to the calendar app.
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const root = path.join(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "js/content.js"), "utf8"), ctx);
const W = ctx.window.WEDDING;

// "1:45 PM" on "2026-11-30" in India time -> 20261130T081500Z
function utcStamp(dateISO, t, dayOffset) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t.trim());
  if (!m) throw new Error("Bad time: " + t);
  let h = +m[1] % 12;
  if (/pm/i.test(m[3])) h += 12;
  const [y, mo, d] = dateISO.split("-").map(Number);
  const ms = Date.UTC(y, mo - 1, d + (dayOffset || 0), h, +m[2]) - 330 * 60 * 1000; // IST is UTC+5:30
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
const text = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

// fold lines to 75 octets as RFC 5545 asks
function fold(line) {
  const out = [];
  let buf = Buffer.from(line, "utf8");
  let first = true;
  while (buf.length > (first ? 75 : 74)) {
    let cut = first ? 75 : 74;
    while ((buf[cut] & 0xc0) === 0x80) cut--; // do not split a UTF-8 character
    out.push((first ? "" : " ") + buf.slice(0, cut).toString("utf8"));
    buf = buf.slice(cut);
    first = false;
  }
  out.push((first ? "" : " ") + buf.toString("utf8"));
  return out.join("\r\n");
}

const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const couple = `${W.couple.a} & ${W.couple.b}`;
const lines = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//shail-sharanya-wedding//site//EN",
  "CALSCALE:GREGORIAN",
  "METHOD:PUBLISH",
  `X-WR-CALNAME:${text(W.calendarName || couple + " wedding")}`,
  "X-WR-TIMEZONE:Asia/Kolkata",
  // subscribed calendars (Apple, Google) re-check the file; this asks for every 6 hours
  "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
  "X-PUBLISHED-TTL:PT6H",
];

// one calendar entry per timing in e.cal (falls back to the whole event)
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
let count = 0;
W.events.forEach((e, i) => {
  const page = W.siteUrl + (i === 0 ? "" : "#" + e.id);
  const maps = e.venue.mapsLink || "";
  (e.cal || [{ title: e.name, from: e.start, to: e.end }]).forEach((c) => {
    const start = utcStamp(e.dateISO, c.from);
    let end = utcStamp(e.dateISO, c.to);
    if (end <= start) end = utcStamp(e.dateISO, c.to, 1); // runs past midnight
    const desc = [
      c.note || "",
      e.dress ? `Dress code: ${e.dress.theme}` : "",
      maps ? `Directions: ${maps}` : "",
      `Details: ${page}`,
    ].filter(Boolean).join(String.fromCharCode(10));
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}-${slug(c.title)}-2026@shail-sharanya-wedding`,
      `DTSTAMP:${now}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${text(c.title)}`,
      `LOCATION:${text(c.location || e.venue.name + ", " + e.venue.address)}`,
      `DESCRIPTION:${text(desc)}`,
      `URL:${page}`,
      "STATUS:CONFIRMED",
      "TRANSP:OPAQUE",
      "END:VEVENT"
    );
    count++;
  });
});
lines.push("END:VCALENDAR");

const out = path.join(root, W.calendarFile || "wedding.ics");
fs.writeFileSync(out, lines.map(fold).join("\r\n") + "\r\n", "utf8");
console.log("wrote", path.relative(root, out), count, "entries");
