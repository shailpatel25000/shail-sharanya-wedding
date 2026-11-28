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
  `X-WR-CALNAME:${text(couple + " wedding")}`,
  "X-WR-TIMEZONE:Asia/Kolkata",
];

W.events.forEach((e, i) => {
  const start = utcStamp(e.dateISO, e.start);
  let end = utcStamp(e.dateISO, e.end);
  if (end <= start) end = utcStamp(e.dateISO, e.end, 1); // runs past midnight
  const page = W.siteUrl + (i === 0 ? "" : "#" + e.id);
  const maps = e.venue.mapsLink || "";
  const desc = [
    ...e.flow.map((f) => `${f.t}  ${f.title}${f.note ? " (" + f.note + ")" : ""}`),
    "",
    e.dress ? `Dress code: ${e.dress.theme}` : "",
    maps ? `Directions: ${maps}` : "",
    `Details: ${page}`,
  ].filter((x, k, a) => x !== "" || (k > 0 && a[k - 1] !== "")).join("\n");
  lines.push(
    "BEGIN:VEVENT",
    `UID:${e.id}-2026@shail-sharanya-wedding`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${text(e.name + " - " + couple)}`,
    `LOCATION:${text(e.venue.name + ", " + e.venue.address)}`,
    `DESCRIPTION:${text(desc)}`,
    `URL:${page}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "END:VEVENT"
  );
});
lines.push("END:VCALENDAR");

const out = path.join(root, W.calendarFile || "wedding.ics");
fs.writeFileSync(out, lines.map(fold).join("\r\n") + "\r\n", "utf8");
console.log("wrote", path.relative(root, out), W.events.map((e) => `${e.id} ${utcStamp(e.dateISO, e.start)}`).join(", "));
