// Opdigtede testdata. Ingen rigtige kunder, numre eller priser.
// Udskift senere med kald til de rigtige API'er (se README).

window.MOCK = {
  customer: {
    name: "Mette Hansen",
    initials: "MH",
    email: "mette.hansen@example.com",
    phone: "12 34 56 78",
    address: "Testvej 1, 1234 Demoby",
    customerNo: "100200300",
  },

  subscriptions: [
    {
      id: "s1",
      status: "Aktiv",
      plan: "Fri tale og 50 GB inkl. 5G",
      user: "Mette Hansen",
      number: "12 34 56 78",
      price: 149,
      features: [
        { icon: "phone", text: "Fri tale" },
        { icon: "chat", text: "Fri SMS/MMS" },
        { icon: "data", text: "50 GB data i Danmark" },
        { icon: "globe", text: "20 GB data i EU" },
        { icon: "signal", text: "5G-hastighed" },
      ],
      usage: {
        "2026-12": { total: 149, dk: 12.7, dkMax: 50, eu: 0, euMax: 20, minutes: 214, sms: 87 },
        "2026-11": { total: 178, dk: 41.2, dkMax: 50, eu: 3.4, euMax: 20, minutes: 356, sms: 112 },
        "2026-10": { total: 149, dk: 28.9, dkMax: 50, eu: 0, euMax: 20, minutes: 298, sms: 95 },
      },
    },
    {
      id: "s2",
      status: "Aktiv",
      plan: "Fri tale og 20 GB",
      user: "Oliver",
      number: "87 65 43 21",
      price: 99,
      features: [
        { icon: "phone", text: "Fri tale" },
        { icon: "chat", text: "Fri SMS/MMS" },
        { icon: "data", text: "20 GB data i Danmark" },
        { icon: "globe", text: "10 GB data i EU" },
      ],
      usage: {
        "2026-12": { total: 99, dk: 18.1, dkMax: 20, eu: 0, euMax: 10, minutes: 88, sms: 402 },
        "2026-11": { total: 99, dk: 19.6, dkMax: 20, eu: 0, euMax: 10, minutes: 102, sms: 377 },
        "2026-10": { total: 129, dk: 20, dkMax: 20, eu: 1.2, euMax: 10, minutes: 95, sms: 351 },
      },
    },
    {
      id: "s3",
      status: "Opsagt",
      plan: "Data 10 GB (tablet)",
      user: "iPad",
      number: "11 22 33 44",
      price: 49,
      features: [{ icon: "data", text: "10 GB data i Danmark" }],
      usage: {
        "2026-10": { total: 49, dk: 2.3, dkMax: 10, eu: 0, euMax: 0, minutes: 0, sms: 0 },
      },
    },
  ],

  plans: [
    { id: "p1", name: "Fri tale og 10 GB", price: 79 },
    { id: "p2", name: "Fri tale og 20 GB", price: 99 },
    { id: "p3", name: "Fri tale og 50 GB inkl. 5G", price: 149 },
    { id: "p4", name: "Fri tale og fri data inkl. 5G", price: 199 },
  ],

  addons: [
    { id: "a1", title: "eSIM til dit smartwatch", text: "Ring, skriv og stream fra håndleddet – uden mobilen i lommen.", price: 29, unit: "kr./md" },
    { id: "a2", title: "Ekstra 10 GB", text: "Løber du tør for data? Få 10 GB ekstra resten af måneden.", price: 39, unit: "kr. engang" },
    { id: "a3", title: "Udlandspakke Verden", text: "5 GB data og 60 minutter i over 50 lande uden for EU.", price: 99, unit: "kr./30 dage" },
  ],

  payments: {
    2026: [
      { month: "december 2026", status: "Betalt", lines: [
        { date: "2026-12-01", amount: 149 }, { date: "2026-12-01", amount: 99 } ] },
      { month: "november 2026", status: "Betalt", lines: [
        { date: "2026-11-01", amount: 178 }, { date: "2026-11-01", amount: 99 } ] },
      { month: "oktober 2026", status: "Betalt", lines: [
        { date: "2026-10-01", amount: 149 }, { date: "2026-10-01", amount: 129 }, { date: "2026-10-01", amount: 49 } ] },
    ],
    2025: [
      { month: "december 2025", status: "Betalt", lines: [
        { date: "2025-12-01", amount: 149 }, { date: "2025-12-01", amount: 99 }, { date: "2025-12-01", amount: 49 } ] },
    ],
  },
  paymentMethod: "Betalingsservice",

  countries: ["Danmark", "Sverige", "Norge", "Tyskland", "Spanien", "Storbritannien", "USA", "Thailand"],
  // Opdigtede priser: zone pr. land
  zones: { Danmark: "DK", Sverige: "EU", Norge: "EU", Tyskland: "EU", Spanien: "EU", Storbritannien: "Z1", USA: "Z2", Thailand: "Z3" },
  zonePrices: {
    DK: { call: "Inkluderet", sms: "Inkluderet", data: "Inkluderet" },
    EU: { call: "Inkluderet", sms: "Inkluderet", data: "Inkluderet (EU-kvote)" },
    Z1: { call: "2,00 kr./min", sms: "1,00 kr.", data: "10,00 kr./MB" },
    Z2: { call: "4,00 kr./min", sms: "2,00 kr.", data: "20,00 kr./MB" },
    Z3: { call: "8,00 kr./min", sms: "3,00 kr.", data: "40,00 kr./MB" },
  },

  faq: [
    { q: "Hvordan skifter jeg abonnement?", a: "Vælg abonnementet, og tryk på \"Skift abonnement\" under Overblik. Skiftet sker fra næste måned." },
    { q: "Hvornår bliver jeg opkrævet?", a: "Du betaler forud den 1. i hver måned. Forbrug ud over abonnementet kommer på næste regning." },
    { q: "Hvordan aktiverer jeg eSIM?", a: "Køb eSIM under Tilkøb. Du får en QR-kode, som du scanner under Indstillinger → Mobilnetværk." },
    { q: "Hvad koster det at bruge mobilen i udlandet?", a: "Se priserne under Udland på dit abonnement. I EU bruger du dit abonnement som hjemme." },
  ],
};
