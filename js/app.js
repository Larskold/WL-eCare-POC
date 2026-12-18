(() => {
  "use strict";
  const D = window.MOCK;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $("#view");
  const navbar = $("#navbar");

  // ---------- Lokal tilstand (gemmes i browseren) ----------
  const STORE = "ecare-demo";
  const state = Object.assign(
    { names: {}, planOf: {}, addons: {}, payMethod: D.paymentMethod, notify: true, marketing: false, installHidden: false },
    JSON.parse(localStorage.getItem(STORE) || "{}")
  );
  const save = () => localStorage.setItem(STORE, JSON.stringify(state));

  // ---------- Hjælpere ----------
  const kr = (n) => n.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " kr.";
  const gb = (n) => n.toLocaleString("da-DK", { maximumFractionDigits: 1 }) + " GB";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sub = (id) => D.subscriptions.find((s) => s.id === id);
  const userName = (s) => state.names[s.id] || s.user;
  const planName = (s) => { const p = D.plans.find((p) => p.id === state.planOf[s.id]); return p ? p.name : s.plan; };
  const planPrice = (s) => { const p = D.plans.find((p) => p.id === state.planOf[s.id]); return p ? p.price : s.price; };
  const monthLabel = (key) => {
    const [y, m] = key.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString("da-DK", { month: "long", year: "numeric" });
  };

  // ---------- Ikoner (egne, enkle streg-ikoner) ----------
  const P = {
    layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5" opacity=".5"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4V5Z"/>',
    data: '<path d="M7 17V11M12 17V7M17 17v-4"/><rect x="3" y="3" width="18" height="18" rx="3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z"/>',
    signal: '<path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
    download: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    home: '<path d="m3 11 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z"/>',
    share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  };
  const icon = (n, extra = "") =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${P[n] || ""}</svg>`;
  document.querySelectorAll("[data-icon]").forEach((el) => (el.outerHTML = icon(el.dataset.icon)));

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- Bottom sheet ----------
  function sheet(title, bodyHTML, onMount, { action } = {}) {
    const root = $("#sheet-root");
    root.innerHTML = `
      <div class="sheet-backdrop"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grabber"></div>
        <div class="sheet-head">
          <button data-close>Annuller</button>
          <h2>${esc(title)}</h2>
          ${action ? `<button data-action>${esc(action)}</button>` : "<span style='width:68px'></span>"}
        </div>
        ${bodyHTML}
      </div>`;
    const close = () => {
      root.querySelector(".sheet").classList.add("closing");
      root.querySelector(".sheet-backdrop").classList.add("closing");
      setTimeout(() => (root.innerHTML = ""), 200);
    };
    root.querySelector(".sheet-backdrop").onclick = close;
    root.querySelector("[data-close]").onclick = close;
    onMount && onMount(root.querySelector(".sheet"), close);
    return close;
  }

  // ---------- Navigationslinje ----------
  function setNav({ title, back }) {
    $("#nav-title").textContent = title;
    const b = $("#nav-back");
    if (back) {
      b.hidden = false;
      b.innerHTML = icon("back") + `<span>${esc(back.label)}</span>`;
      b.onclick = () => (location.hash = back.href);
    } else {
      b.hidden = true;
    }
  }
  addEventListener("scroll", () => navbar.classList.toggle("scrolled", scrollY > 30), { passive: true });
  $("#avatar").textContent = D.customer.initials;

  // ---------- Installations-hint (kun iPhone i Safari, ikke installeret) ----------
  const isStandalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installHint = () =>
    !isStandalone && isIOS && !state.installHidden
      ? `<div class="install">${icon("share")}<div>Tryk på <b>Del</b> og vælg <b>Føj til hjemmeskærm</b> for at installere appen.</div><button id="hide-install" aria-label="Skjul">✕</button></div>`
      : "";

  // ---------- Skærme ----------
  function subCard(s, link = true) {
    const active = s.status === "Aktiv";
    const inner = `
      <div class="card-row">
        <span class="pill ${active ? "green" : "gray"}">${esc(s.status)}</span>
        ${link ? `<span class="chev">${icon("chev")}</span>` : ""}
      </div>
      <div class="plan" style="margin-top:12px">${esc(planName(s))}</div>
      <div class="owner">${esc(userName(s))}${link ? "" : `<button id="rename" aria-label="Omdøb">${icon("pencil")}</button>`}</div>
      <dl class="kv">
        <div><dt>Telefonnummer</dt><dd>${esc(s.number)}</dd></div>
        <div><dt>Abonnementspris</dt><dd>${kr(planPrice(s))}/md</dd></div>
      </dl>`;
    return link ? `<a class="card" href="#/abonnement/${s.id}/overblik">${inner}</a>` : `<div class="card">${inner}</div>`;
  }

  function screenSubscriptions() {
    setNav({ title: "Abonnementer" });
    const total = D.subscriptions.filter((s) => s.status === "Aktiv").reduce((a, s) => a + planPrice(s), 0);
    view.innerHTML = `
      <h1 class="large-title">Abonnementer</h1>
      ${installHint()}
      ${D.subscriptions.map((s) => subCard(s)).join("")}
      <p class="footnote">I alt for aktive abonnementer: <b>${kr(total)}/md</b></p>
      <a class="btn secondary" href="#/abonnementer" id="new-sub">Bestil nyt abonnement</a>
      <p class="demo-banner">Demo med opdigtede data</p>`;
    const h = $("#hide-install");
    if (h) h.onclick = () => { state.installHidden = true; save(); render(); };
    $("#new-sub").onclick = (e) => { e.preventDefault(); planSheet(null); };
  }

  const TABS = [
    ["overblik", "Overblik"],
    ["forbrug", "Forbrug"],
    ["tilkob", "Tilkøb"],
    ["udland", "Udland"],
  ];

  function screenSubscription(id, tab = "overblik", extra) {
    const s = sub(id);
    if (!s) return (location.hash = "#/abonnementer");
    setNav({ title: userName(s), back: { label: "Tilbage", href: "#/abonnementer" } });
    const seg = `<div class="segmented" role="tablist">${TABS.map(
      ([k, l]) => `<a role="tab" href="#/abonnement/${id}/${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</a>`
    ).join("")}</div>`;
    let body = "";
    if (tab === "overblik") body = tabOverview(s);
    else if (tab === "forbrug") body = tabUsage(s, extra);
    else if (tab === "tilkob") body = tabAddons(s);
    else body = tabRoaming();
    view.innerHTML = subCard(s, false) + seg + body;

    $("#rename").onclick = () => renameSheet(s);
    wireTab(s, tab);
  }

  function tabOverview(s) {
    return `
      <div class="caption">Dine funktioner</div>
      <div class="list">${s.features.map((f) => `<div class="feat">${icon(f.icon)}<span>${esc(f.text)}</span></div>`).join("")}
      ${Object.keys(state.addons[s.id] || {}).map((aid) => {
        const a = D.addons.find((x) => x.id === aid);
        return `<div class="feat">${icon("plus")}<span class="grow">${esc(a.title)}</span><span class="val">${a.price} ${a.unit}</span></div>`;
      }).join("")}
      </div>
      <button class="btn" id="change-plan">Skift abonnement</button>`;
  }

  function tabUsage(s, monthKey) {
    const months = Object.keys(s.usage).sort().reverse();
    const key = months.includes(monthKey) ? monthKey : months[0];
    const u = s.usage[key];
    const meter = (label, used, max) => {
      const pct = max ? Math.min(100, (used / max) * 100) : 0;
      return `<div class="card">
        <div class="meter-head"><b>${label}</b><span class="val" style="color:var(--text2);font-size:15px">${max ? Math.round(pct) + " %" : "Ikke inkluderet"}</span></div>
        <div class="big" style="margin-top:6px">${gb(used)} <small>brugt af ${gb(max)}</small></div>
        <div class="bar"><i class="${pct >= 90 ? "warn" : ""}" style="width:0" data-w="${pct}"></i></div>
      </div>`;
    };
    return `
      <div class="list plain">
        <label style="display:flex;justify-content:space-between;align-items:center">
          <span>Periode</span>
          <select class="ios" id="month">${months.map((m) => `<option value="${m}" ${m === key ? "selected" : ""}>${monthLabel(m)}</option>`).join("")}</select>
        </label>
        <div><span class="grow">Forbrug inkl. abonnement</span><b>${kr(u.total)}</b></div>
      </div>
      ${meter("Data i Danmark", u.dk, u.dkMax)}
      ${meter("Data i EU", u.eu, u.euMax)}
      <div class="stat-grid">
        <div class="card"><div class="lbl">Tale</div><div class="big">${u.minutes} <small>min</small></div></div>
        <div class="card"><div class="lbl">SMS/MMS</div><div class="big">${u.sms} <small>stk.</small></div></div>
      </div>`;
  }

  function tabAddons(s) {
    const owned = state.addons[s.id] || {};
    return `<h2 class="section-title">Tilkøb til dit abonnement</h2>` + D.addons.map((a) => `
      <div class="card">
        <span class="pill ${owned[a.id] ? "green" : "gray"}">${owned[a.id] ? "Tilkøbt" : "Kan tilkøbes"}</span>
        <div style="font-size:20px;font-weight:700;margin-top:10px">${esc(a.title)}</div>
        <div style="color:var(--text2);font-size:15px;margin-top:4px">${esc(a.text)}</div>
        <div class="price">${a.price},00 <small>${a.unit}</small></div>
        ${owned[a.id]
          ? `<button class="btn secondary" data-remove="${a.id}">Fjern tilkøb</button>`
          : `<button class="btn" data-buy="${a.id}">Tilføj</button>`}
      </div>`).join("");
  }

  function tabRoaming(country = "", contact = "Danmark") {
    return `
      <h2 class="section-title">Udlandspriser</h2>
      <div class="list plain">
        <label style="display:flex;justify-content:space-between;align-items:center"><span>Hvor er du?</span>
          <select class="ios" id="c-where"><option value="">Vælg land</option>${D.countries.map((c) => `<option ${c === country ? "selected" : ""}>${c}</option>`).join("")}</select></label>
        <label style="display:flex;justify-content:space-between;align-items:center"><span>Hvem ringer du til?</span>
          <select class="ios" id="c-to">${D.countries.map((c) => `<option ${c === contact ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      </div>
      <div id="roam-result"></div>`;
  }

  function roamResult() {
    const where = $("#c-where").value, to = $("#c-to").value;
    const out = $("#roam-result");
    if (!where) return (out.innerHTML = `<p class="footnote">Vælg et land for at se priserne.</p>`);
    const z1 = D.zones[where], z2 = D.zones[to];
    const worst = ["DK", "EU", "Z1", "Z2", "Z3"];
    const z = worst[Math.max(worst.indexOf(z1), worst.indexOf(z2))];
    const p = D.zonePrices[z];
    out.innerHTML = `
      <div class="caption">Priser i ${esc(where)} → ${esc(to)}</div>
      <div class="list plain">
        <div><span class="grow">Opkald</span><span class="val">${p.call}</span></div>
        <div><span class="grow">SMS</span><span class="val">${p.sms}</span></div>
        <div><span class="grow">Data</span><span class="val">${p.data}</span></div>
      </div>
      <p class="footnote">Opdigtede priser til demo.</p>`;
  }

  function wireTab(s, tab) {
    if (tab === "overblik") $("#change-plan").onclick = () => planSheet(s);
    if (tab === "forbrug") {
      $("#month").onchange = (e) => screenSubscription(s.id, "forbrug", e.target.value);
      requestAnimationFrame(() => view.querySelectorAll(".bar i").forEach((i) => (i.style.width = i.dataset.w + "%")));
    }
    if (tab === "tilkob") {
      view.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => buySheet(s, D.addons.find((a) => a.id === b.dataset.buy))));
      view.querySelectorAll("[data-remove]").forEach((b) => (b.onclick = () => {
        delete (state.addons[s.id] || {})[b.dataset.remove]; save(); render(); toast("Tilkøb fjernet");
      }));
    }
    if (tab === "udland") {
      $("#c-where").onchange = roamResult;
      $("#c-to").onchange = roamResult;
      roamResult();
    }
  }

  function renameSheet(s) {
    sheet("Navn på abonnement", `<input type="text" id="nm" value="${esc(userName(s))}" maxlength="40" autocomplete="off"><p class="footnote">Navnet vises kun for dig.</p>`,
      (el, close) => {
        const inp = $("#nm", el);
        setTimeout(() => inp.focus(), 300);
        $("[data-action]", el).onclick = () => {
          const v = inp.value.trim();
          if (v) { state.names[s.id] = v; save(); }
          close(); render(); toast("Navn gemt");
        };
      }, { action: "Gem" });
  }

  function planSheet(s) {
    const current = s ? (state.planOf[s.id] || (D.plans.find((p) => p.name === s.plan) || {}).id) : null;
    let pick = current;
    sheet(s ? "Skift abonnement" : "Nyt abonnement", `
      <div class="list">${D.plans.map((p) => `
        <button data-plan="${p.id}"><span class="grow">${esc(p.name)}<div class="sub">${kr(p.price)}/md</div></span>
        <span class="check" ${p.id === pick ? "" : "hidden"}>${icon("check")}</span></button>`).join("")}
      </div>
      <p class="footnote">${s ? "Skiftet gælder fra næste måned." : "Demo: der oprettes ikke noget rigtigt abonnement."}</p>`,
      (el, close) => {
        el.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => {
          pick = b.dataset.plan;
          el.querySelectorAll(".check").forEach((c) => (c.hidden = true));
          $(".check", b).hidden = false;
        }));
        $("[data-action]", el).onclick = () => {
          if (!pick) return toast("Vælg et abonnement");
          if (s) { state.planOf[s.id] = pick; save(); render(); toast("Abonnement skiftet"); }
          else toast("Bestilling sendt (demo)");
          close();
        };
      }, { action: s ? "Skift" : "Bestil" });
  }

  function buySheet(s, a) {
    sheet("Bekræft tilkøb", `
      <div class="card">
        <div style="font-weight:600">${esc(a.title)}</div>
        <div class="price">${a.price},00 <small>${a.unit}</small></div>
        <div class="sub" style="color:var(--text2);font-size:15px;margin-top:6px">Tilføjes til ${esc(userName(s))} (${esc(s.number)})</div>
      </div>
      <button class="btn" id="confirm">Bekræft køb</button>`,
      (el, close) => {
        $("#confirm", el).onclick = () => {
          (state.addons[s.id] = state.addons[s.id] || {})[a.id] = true;
          save(); close(); render(); toast("Tilkøb tilføjet");
        };
      });
  }

  function screenPayments(year) {
    setNav({ title: "Betaling" });
    const years = Object.keys(D.payments).sort().reverse();
    const y = years.includes(String(year)) ? String(year) : years[0];
    view.innerHTML = `
      <h1 class="large-title">Betaling</h1>
      <div class="list plain">
        <label style="display:flex;justify-content:space-between;align-items:center"><span>År</span>
          <select class="ios" id="year">${years.map((v) => `<option ${v === y ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        <button id="pm"><span class="grow">Betalingsform</span><span class="val">${esc(state.payMethod)}</span><span class="chev">${icon("chev")}</span></button>
      </div>
      ${D.payments[y].map((m) => `
        <div class="caption" style="display:flex;justify-content:space-between;align-items:center;text-transform:none;font-size:15px">
          <b style="color:var(--text);text-transform:capitalize">${esc(m.month)}</b>
          <span class="pill green">${esc(m.status)}</span>
        </div>
        <div class="list plain">${m.lines.map((l) => `
          <div class="pay-row"><span class="dot"></span><span>${l.date}</span><span class="amt">${kr(l.amount)}</span>
          <button data-dl="${l.date}|${l.amount}" aria-label="Hent faktura">${icon("download")}</button></div>`).join("")}
          <div class="pay-row"><b>I alt</b><b class="amt">${kr(m.lines.reduce((a, l) => a + l.amount, 0))}</b><span style="width:22px"></span></div>
        </div>`).join("")}`;
    $("#year").onchange = (e) => screenPayments(e.target.value);
    $("#pm").onclick = payMethodSheet;
    view.querySelectorAll("[data-dl]").forEach((b) => (b.onclick = () => downloadInvoice(...b.dataset.dl.split("|"))));
  }

  function downloadInvoice(date, amount) {
    const txt = `DEMO-FAKTURA\n\nKunde: ${D.customer.name}\nKundenr.: ${D.customer.customerNo}\nDato: ${date}\nBeløb: ${kr(Number(amount))}\n\nDette er opdigtede data til en proof of concept.\n`;
    const url = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `faktura-${date}.txt` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Faktura hentet");
  }

  function payMethodSheet() {
    const opts = ["Betalingsservice", "Betalingskort", "MobilePay"];
    let pick = state.payMethod;
    sheet("Betalingsform", `<div class="list">${opts.map((o) => `
      <button data-o="${o}"><span class="grow">${o}</span><span class="check" ${o === pick ? "" : "hidden"}>${icon("check")}</span></button>`).join("")}</div>
      <p class="footnote">Demo: ingen rigtige betalingsoplysninger.</p>`,
      (el, close) => {
        el.querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => {
          pick = b.dataset.o;
          el.querySelectorAll(".check").forEach((c) => (c.hidden = true));
          $(".check", b).hidden = false;
        }));
        $("[data-action]", el).onclick = () => { state.payMethod = pick; save(); close(); render(); toast("Betalingsform gemt"); };
      }, { action: "Gem" });
  }

  function screenHelp() {
    setNav({ title: "Hjælp" });
    view.innerHTML = `
      <h1 class="large-title">Hjælp</h1>
      ${D.faq.map((f) => `<details><summary>${esc(f.q)}${icon("chev")}</summary><p>${esc(f.a)}</p></details>`).join("")}
      <div class="caption">Kontakt</div>
      <div class="list">
        <button data-demo="Opkald (demo)"><span class="ico" style="background:var(--green)">${icon("phone")}</span><span class="grow">Ring til kundeservice</span><span class="chev">${icon("chev")}</span></button>
        <button data-demo="Chat (demo)"><span class="ico" style="background:var(--accent)">${icon("chat")}</span><span class="grow">Skriv til os</span><span class="chev">${icon("chev")}</span></button>
        <button data-demo="E-mail (demo)"><span class="ico" style="background:#5856d6">${icon("mail")}</span><span class="grow">Send en e-mail</span><span class="chev">${icon("chev")}</span></button>
      </div>`;
    view.querySelectorAll("[data-demo]").forEach((b) => (b.onclick = () => toast(b.dataset.demo)));
  }

  function screenProfile() {
    setNav({ title: "Profil" });
    const c = D.customer;
    view.innerHTML = `
      <h1 class="large-title">Profil</h1>
      <div class="list">
        <div><span class="avatar" style="width:56px;height:56px;font-size:22px">${esc(c.initials)}</span>
          <span class="grow"><div style="font-size:20px;font-weight:600">${esc(c.name)}</div><div class="sub">Kundenr. ${esc(c.customerNo)}</div></span></div>
      </div>
      <div class="caption">Kontaktoplysninger</div>
      <div class="list plain">
        <div><span class="grow">E-mail</span><span class="val">${esc(c.email)}</span></div>
        <div><span class="grow">Telefon</span><span class="val">${esc(c.phone)}</span></div>
        <div><span class="grow">Adresse</span><span class="val">${esc(c.address)}</span></div>
      </div>
      <div class="caption">Notifikationer</div>
      <div class="list">
        <label><span class="ico" style="background:var(--red)">${icon("bell")}</span><span class="grow">Besked ved 80 % dataforbrug</span>
          <span class="switch"><input type="checkbox" id="n1" ${state.notify ? "checked" : ""}><span></span></span></label>
        <label><span class="ico" style="background:#ff9500">${icon("mail")}</span><span class="grow">Tilbud og nyheder</span>
          <span class="switch"><input type="checkbox" id="n2" ${state.marketing ? "checked" : ""}><span></span></span></label>
      </div>
      <div class="list">
        <button id="reset"><span class="ico" style="background:#8e8e93">${icon("reset")}</span><span class="grow">Nulstil demo-data</span></button>
        <button id="logout"><span class="grow danger" style="text-align:center">Log ud</span></button>
      </div>
      <p class="demo-banner">eCare POC · opdigtede data</p>`;
    $("#n1").onchange = (e) => { state.notify = e.target.checked; save(); };
    $("#n2").onchange = (e) => { state.marketing = e.target.checked; save(); };
    $("#reset").onclick = () => { localStorage.removeItem(STORE); location.hash = "#/abonnementer"; location.reload(); };
    $("#logout").onclick = () => toast("Log ud (demo)");
  }

  // ---------- Router ----------
  let lastDepth = 0;
  function render() {
    const parts = (location.hash || "#/abonnementer").slice(2).split("/");
    const route = parts[0];
    const depth = route === "abonnement" ? 1 : 0;
    view.classList.toggle("push", depth > lastDepth);
    if (depth !== lastDepth || route !== render.last) scrollTo(0, 0);
    lastDepth = depth;
    render.last = route;

    const tabKey = route === "abonnement" ? "abonnementer" : route;
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tabKey));

    if (route === "abonnement") screenSubscription(parts[1], parts[2]);
    else if (route === "betaling") screenPayments();
    else if (route === "hjaelp") screenHelp();
    else if (route === "profil") screenProfile();
    else screenSubscriptions();
    navbar.classList.toggle("scrolled", scrollY > 30);
  }
  addEventListener("hashchange", render);
  render();

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
