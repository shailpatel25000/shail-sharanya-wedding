/* ------------------------------------------------------------------
   All site content lives here. Edit this file, then run
   `node scripts/make-ics.js` so the calendar file matches.
   ------------------------------------------------------------------ */
window.WEDDING = {
  couple: { a: "Shail", b: "Sharanya" },
  city: "Ahmedabad",
  dateLine: "29 & 30 November 2026",
  invite: "Two days of celebration as we begin a lifetime together. We would love to have you there.",
  siteUrl: "https://shailpatel25000.github.io/shail-sharanya-wedding/",
  calendarFile: "wedding.ics",
  calendarName: "Sharanya & Shail wedding",
  // Public Google Calendar "Shail & Sharanya wedding" on shailpatel25000@gmail.com. Every phone subscribes to it,
  // so editing an entry there updates every guest. Keep it in step with the times on this page.
  googleCalendarId: "9c476cf2662f470b361dd713315e86e2ad83f5a093270152c089b598fd7dd878@group.calendar.google.com",
  weather: "Expect sunlit, warm days and crisp, cool evenings. Light wear works best by day, with a shawl or jacket for the night.",
  contact: [
    { name: "Shail", phone: "97277 37451" },
    { name: "Sharanya", phone: "89200 60302" },
  ],

  events: [
    {
      id: "mehendi",
      name: "Mehendi & Haldi",
      short: "Mehendi",
      dayLabel: "Sunday, 29 November",
      dateISO: "2026-11-29",
      start: "10:00 AM",
      end: "2:00 PM",
      venue: {
        name: "Gateway Hotel",
        address: "Sindhu Bhavan Road, Ahmedabad",
        lat: null, lng: null,
        mapsLink: "https://maps.app.goo.gl/gCFKSY9LTFXQ22Eu6",
      },
      dress: {
        theme: "Sunlit Boho",
        vibe: "Bright, cheerful and colourful",
        her: "Indo-Westerns, shararas and palazzo sets",
        him: "Koti kurtas and jacket kurtas",
        colours: { label: "Shades of sky blue or light pink", swatches: ["#b7cbda", "#7aacbb", "#df84a6", "#eab3be"] },
        image: "art/dress-mehendi.jpg",
      },
      about: "A relaxed morning of mehendi, haldi, music and lunch. Come early, stay for the food.",
      // calendar entries: each timing is its own entry so reminders fire for each
      cal: [
        { title: "Mehendi", from: "10:00 AM", to: "11:30 AM" },
        { title: "Haldi", from: "11:30 AM", to: "2:00 PM", note: "Lunch from 12:00 PM" },
      ],
      flow: [
        { t: "10:00 AM", title: "Mehendi" },
        { t: "11:30 AM", title: "Haldi" },
        { t: "12:00 PM", title: "Lunch" },
      ],
      art: "art/mehendi.jpg",
      // palette taken from the painting; wash = blurred copy used as page background
      wash: "art/mehendi-wash.jpg",
      palette: { bg: "#fbf3df", fg: "#5a3a16", accent: "#c9832a", accent2: "#7b8a3e", soft: "#f1e2bd" },
    },
    {
      id: "sangeet",
      name: "Sangeet",
      short: "Sangeet",
      dayLabel: "Sunday, 29 November",
      dateISO: "2026-11-29",
      start: "7:00 PM",
      end: "11:00 PM",
      venue: {
        name: "Saket 4 by FMS",
        address: "Rancharda, Near Shilaj, Ahmedabad",
        lat: null, lng: null,
        mapsLink: "https://maps.app.goo.gl/g1yKie9zu79Kzikv6",
      },
      dress: {
        theme: "Night on the Dancefloor",
        vibe: "Glamorous and chic",
        her: "Drape skirts, drape sarees and Indo-Western sets",
        him: "Suits and blazers",
        image: "art/dress-sangeet.jpg",
      },
      about: "An evening of dinner, performances by family and friends, and an open dance floor.",
      cal: [
        { title: "Sangeet", from: "7:00 PM", to: "8:15 PM", note: "Guests arrive. Dinner is served." },
        { title: "Sangeet performances", from: "8:15 PM", to: "9:15 PM" },
        { title: "Sangeet open floor", from: "9:15 PM", to: "11:00 PM" },
      ],
      flow: [
        { t: "7:00 PM", title: "Guests arrive", note: "Dinner" },
        { t: "8:15 PM", title: "Performances" },
        { t: "9:15 PM", title: "Open floor" },
      ],
      art: "art/sangeet.jpg",
      wash: "art/sangeet-wash.jpg",
      palette: { bg: "#1c2b47", fg: "#eef1f5", accent: "#d5a860", accent2: "#5b8def", soft: "#28395a" },
    },
    {
      id: "wedding",
      name: "Wedding",
      short: "Wedding",
      dayLabel: "Monday, 30 November",
      dateISO: "2026-11-30",
      start: "1:45 PM",
      end: "11:00 PM",
      venue: {
        name: "Vrundavan Party Plot",
        address: "Sindhu Bhavan Road, Ahmedabad",
        lat: null, lng: null,
        mapsLink: "https://maps.app.goo.gl/8Ci11omZoiikDXpn8",
      },
      // where the baraat sets off from, shown above the venue under "Getting there"
      departure: {
        label: "Baraat starts from",
        time: "1:45 PM",
        name: "Shail's home",
        address: "13 Samkeet Bungalows, B/h The Grand Bhagwati, Ahmedabad",
        mapsLink: "https://maps.app.goo.gl/dLTVkCaegWCueWpn9",
      },
      dress: {
        theme: "Sacred Mandap",
        vibe: "Classic, royal and traditional Indian",
        her: "Sarees and lehengas",
        him: "Sherwanis and bandhgalas",
        image: "art/dress-wedding.jpg",
      },
      about: "The baraat leaves from Shail's home at 1:45 PM and reaches the venue by 5:00 PM. Varmala, the wedding ceremonies, dinner and vidaai follow.",
      cal: [
        { title: "Baraat", from: "1:45 PM", to: "5:00 PM", location: "Shail's home, 13 Samkeet Bungalows, B/h The Grand Bhagwati, Ahmedabad",
          note: "Starts from Shail's home at 1:45 PM. Directions: https://maps.app.goo.gl/dLTVkCaegWCueWpn9. Arrives at Vrundavan Party Plot at 5:00 PM." },
        { title: "Varmala", from: "5:30 PM", to: "7:00 PM" },
        { title: "Wedding ceremonies and dinner", from: "7:00 PM", to: "11:00 PM", note: "Dinner from 7:00 PM. Vidaai at 11:00 PM." },
      ],
      flow: [
        { t: "1:45 PM",  title: "Baraat departs", note: "From Shail's home" },
        { t: "5:00 PM",  title: "Baraat arrives at the venue" },
        { t: "5:30 PM",  title: "Varmala" },
        { t: "7:00 PM",  title: "Wedding ceremonies", note: "Dinner is served from 7:00 PM" },
        { t: "11:00 PM", title: "Vidaai" },
      ],
      art: "art/wedding.jpg",
      wash: "art/wedding-wash.jpg",
      palette: { bg: "#f3e9d8", fg: "#5a1e14", accent: "#8c2f1d", accent2: "#5f7a2d", soft: "#e8d9c2" },
    },
  ],

  // Accommodation tab. Not an event, so it is left out of the calendar file.
  stay: {
    id: "stay",
    name: "Accommodation",
    chipLabel: "Stay",
    hotel: "Gateway Hotel",
    venue: {
      name: "Gateway Hotel",
      address: "Sindhu Bhavan Road, Ahmedabad",
      lat: null, lng: null,
      mapsLink: "https://maps.app.goo.gl/gCFKSY9LTFXQ22Eu6",
    },
    checkIn: "Whenever you arrive",
    checkOut: "Whenever you leave",
    checkNote: "No fixed times. All fair play.",
    art: "art/gateway.jpg",
    wash: "art/gateway-wash.jpg",
    // dusk palette from the hotel photo: teal sky, warm window light
    palette: { bg: "#132b33", fg: "#eef3f2", accent: "#e3b46a", accent2: "#30617c", soft: "#1c3a44" },
  },
};
