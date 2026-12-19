// Opdigtede testdata – samme datasæt som prototype v2 i roden af repoet.
// Udskift senere med kald til de rigtige API'er (se README).

(() => {
  const STD_INCLUDED = [
    { icon: "phone", text: "Tale og SMS/MMS i Danmark", value: "Fri" },
    { icon: "data", text: "Data i Danmark", value: "50 GB" },
    { icon: "globe", text: "Data i EU/EØS", value: "20 GB" },
    { icon: "signal", text: "Netværk", value: "5G" },
  ];
  const usage = (dk, sms, calls, spec, max = 50) => ({
    "2026-12": { label: "December 2026 (indtil i dag)", abon: max === 50 ? 50 : 100, extra: 0, dk, dkMax: max, eu: 0, euMax: 20, outMB: 0, outKr: 0,
      callsDK: calls, intlMin: 0, intlKr: 0, sms, mms: 0, buyN: 0, buyKr: 0, specMobile: spec, specFixed: "0 min", reset: "1. januar" },
    "2026-11": { label: "November 2026", abon: max === 50 ? 50 : 100, extra: 0, dk: Math.min(max, +(dk * 2.6).toFixed(1)), dkMax: max, eu: 1.8, euMax: 20, outMB: 0, outKr: 0,
      callsDK: sms ? "2 t 4 min" : "0 min", intlMin: 0, intlKr: 0, sms: sms ? sms + 9 : 0, mms: sms ? 1 : 0, buyN: 0, buyKr: 0, specMobile: sms ? "2 t 4 min 2 s" : "0 min", specFixed: "0 min", reset: "1. december" },
    "2026-10": { label: "Oktober 2026", abon: max === 50 ? 50 : 100, extra: 0, dk: Math.min(max, +(dk * 2.1).toFixed(1)), dkMax: max, eu: 0, euMax: 20, outMB: 0, outKr: 0,
      callsDK: sms ? "1 t 51 min" : "0 min", intlMin: 0, intlKr: 0, sms: sms ? sms + 4 : 0, mms: 0, buyN: 0, buyKr: 0, specMobile: sms ? "1 t 51 min 40 s" : "0 min", specFixed: "0 min", reset: "1. november" },
  });

  window.MOCK = {
    customer: {
      name: "Mads Jensen",
      initials: "MJ",
      email: "mads@eksempel.dk",
      phone: "+45 12 34 56 78",
      address: "Eksempelvej 1, 8000 Aarhus C",
      pwChanged: "Sidst ændret for 4 måneder siden",
    },

    company: { name: "eCare", address: "Postboks 0000, 0000 Demoby", phone: "00 00 00 00", email: "kundeservice@eksempel.dk" },

    subscriptions: [
      { id: "s1", status: "Aktiv", plan: "Fri tale og 50 GB inkl. 5G · Friends and Family", user: "Mads Jensen", short: "Mads",
        number: "12 34 56 78", price: 50, included: STD_INCLUDED, sim: { type: "Fysisk SIM", last4: "4821" },
        usage: usage(12.7, 11, "1 t 19 min", "1 t 19 min 17 s") },
      { id: "s2", status: "Aktiv", plan: "Fri tale og 50 GB inkl. 5G · Friends and Family", user: "Sofie", short: "Sofie",
        number: "23 45 67 89", price: 50, included: STD_INCLUDED, sim: { type: "eSIM", last4: "1177" },
        usage: usage(31.4, 64, "42 min", "42 min 9 s") },
      { id: "s3", status: "Aktiv", plan: "Fri tale og 50 GB inkl. 5G · Friends and Family", user: "Emil", short: "Emil",
        number: "34 56 78 90", price: 50, included: STD_INCLUDED, sim: { type: "Fysisk SIM", last4: "9035" },
        usage: usage(46.2, 128, "3 t 2 min", "3 t 2 min 44 s") },
      { id: "s4", status: "Aktiv", plan: "Datakort 100 GB inkl. 5G", user: "Datakort", short: "Datakort",
        number: "45 67 89 01", price: 100, dataOnly: true, sim: { type: "Fysisk SIM", last4: "6620" },
        included: [
          { icon: "data", text: "Data i Danmark", value: "100 GB" },
          { icon: "globe", text: "Data i EU/EØS", value: "20 GB" },
          { icon: "signal", text: "Netværk", value: "5G" },
        ],
        usage: usage(38.3, 0, "0 min", "0 min", 100) },
      { id: "s5", status: "Aktiv", plan: "Fri tale og 50 GB inkl. 5G · Friends and Family", user: "Ida", short: "Ida",
        number: "56 78 90 12", price: 50, included: STD_INCLUDED, sim: { type: "eSIM", last4: "3308" },
        usage: usage(8.9, 23, "55 min", "55 min 31 s") },
    ],

    plans: [
      { id: "p1", name: "Fri tale og 10 GB", price: 39 },
      { id: "p2", name: "Fri tale og 50 GB inkl. 5G · Friends and Family", price: 50 },
      { id: "p3", name: "Fri tale og 100 GB inkl. 5G", price: 99 },
      { id: "p4", name: "Fri tale og fri data inkl. 5G", price: 149 },
    ],
    planChangeFrom: "1. januar 2027",

    includedAddons: [{ title: "5G", text: "Inkluderet i abonnementet" }],
    addons: [
      { id: "a1", title: "20 GB ekstra data", text: "Til brug i Danmark og EU/EØS. Udløber ved månedsskifte.", price: 49, unit: "engangsbeløb", cta: "Køb 20 GB" },
      { id: "a2", title: "eSIM til dit smartwatch", text: "Ring, skriv og stream fra uret uden mobilen i lommen.", price: 29, unit: "pr. måned", cta: "Tilføj til abonnement" },
      { id: "a3", title: "Datadelingskort", text: "Del data fra dit abonnement med en tablet eller router.", price: 29, unit: "pr. måned", cta: "Tilføj til abonnement" },
    ],

    blocks: [
      { id: "dataudland", title: "Dataspærring i udlandet", text: "Blokerer mobildata uden for EU/EØS, så du undgår dyre regninger. Gratis.", on: false },
      { id: "satellit", title: "Spærring af satellitdata", text: "Blokerer forbindelse til satellitnet på færger og fly, hvor data er meget dyrt. Gratis.", on: true },
      { id: "indhold", title: "Spærring af betalings-SMS", text: "Blokerer køb via mobilregningen, f.eks. spil, konkurrencer og togbilletter. Gratis.", on: false },
      { id: "saldo", title: "Saldokontrol", text: "Spærrer udgående trafik, når saldoen når 0 kr. Opkald til 112 virker altid. Gratis.", on: false },
    ],
    services: [
      { id: "tlfsvar", title: "Telefonsvarer", text: "Tager dine opkald, når du ikke kan. Ring 00 00 00 00 for at aflytte. Gratis.", on: true },
      { id: "udltlf", title: "Opkald til og i udlandet", text: "Ring til udenlandske numre og brug mobilen i udlandet. Se priser under Udland. Gratis at have slået til.", on: true },
      { id: "skjul", title: "Skjul mit nummer", text: "Dem, du ringer til, kan ikke se dit nummer. Gælder ikke SMS. Gratis.", on: false },
    ],
    phonebook: [
      { id: "pub", title: "Offentlig", sub: "Nummer, navn og adresse vises" },
      { id: "num", title: "Hemmeligt nummer", sub: "Adressen vises, nummeret gør ikke" },
      { id: "adr", title: "Hemmelig adresse", sub: "Nummeret vises, adressen gør ikke" },
      { id: "all", title: "Hemmeligt nummer og adresse", sub: "Hverken nummer eller adresse vises på 118 og i telefonbøger" },
    ],
    phonebookDefault: "all",

    payMonths: [
      { key: "2026-12", month: "December 2026", status: "Betalt 1. dec.", short: "dec.", reportReady: "3. januar 2027" },
      { key: "2026-11", month: "November 2026", status: "Betalt 1. nov.", short: "nov." },
      { key: "2026-10", month: "Oktober 2026", status: "Betalt 1. okt.", short: "okt." },
    ],
    paymentMethods: ["Betalingsservice", "Betalingskort", "MobilePay"],
    paymentMethod: "Betalingsservice",

    // Udlandspriser (opdigtede). eu: true = som hjemme.
    roamFrom: {
      Albanien: { eu: false, in: { opk: 4.0, sms: 0, mms: 7.0, data: 90.0 } },
      Spanien: { eu: true },
      Sverige: { eu: true },
      Tyskland: { eu: true },
      USA: { eu: false, in: { opk: 6.0, sms: 0, mms: 7.0, data: 45.0 } },
      Thailand: { eu: false, in: { opk: 8.0, sms: 0, mms: 7.0, data: 60.0 } },
    },
    roamTo: {
      Ecuador: { opk: 24.0, sms: 2.5, mms: 7.0 },
      Danmark: { opk: 8.0, sms: 2.5, mms: 7.0 },
      Spanien: { opk: 8.0, sms: 2.5, mms: 7.0 },
      USA: { opk: 12.0, sms: 2.5, mms: 7.0 },
    },

    faq: [
      { q: "Hvordan skifter jeg abonnement?", a: "Vælg abonnementet, og tryk på \"Skift abonnement\" under Overblik. Skiftet sker fra næste måned." },
      { q: "Hvornår bliver jeg opkrævet?", a: "Du betaler forud den 1. i hver måned. Forbrug ud over abonnementet kommer på næste regning." },
      { q: "Hvordan skifter jeg til eSIM?", a: "Gå til Overblik → SIM-kort → Skift SIM-kort. eSIM er gratis og klar på få minutter." },
      { q: "Jeg har mistet min mobil. Hvad gør jeg?", a: "Gå til Overblik → SIM-kort → Spær SIM. Du kan spærre midlertidigt eller spærre og bestille nyt SIM." },
      { q: "Hvad koster det at bruge mobilen i udlandet?", a: "Se fanen Udland på dit abonnement. I EU/EØS bruger du mobilen som hjemme. Uden for EU/EØS kan data være meget dyrt – slå dataspærring til." },
    ],
  };
})();
