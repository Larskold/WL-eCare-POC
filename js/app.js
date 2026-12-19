(() => {
  "use strict";
  const D = window.MOCK;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => el.querySelectorAll(s);
  const view = $("#view");
  const navbar = $("#navbar");

  // ---------- Lokal tilstand (gemmes i browseren) ----------
  const STORE = "ecare-demo-v2";
  const state = Object.assign(
    {
      names: {}, planOf: {}, addons: {}, svc: {}, pb: {}, sim: {}, blocked: {},
      payMethod: D.paymentMethod, email: D.customer.email, phone: D.customer.phone,
      twofa: false, marketing: true, notify: true, installHidden: false, loggedIn: false,
    },
    JSON.parse(localStorage.getItem(STORE) || "{}")
  );
  const save = () => localStorage.setItem(STORE, JSON.stringify(state));

  // ---------- Hjælpere ----------
  const kr = (n) => Number(n).toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " kr.";
  const num = (n, d = 1) => Number(n).toLocaleString("da-DK", { maximumFractionDigits: d });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sub = (id) => D.subscriptions.find((s) => s.id === id);
  const userName = (s) => state.names[s.id] || s.user;
  const curPlan = (s) => D.plans.find((p) => p.id === state.planOf[s.id]);
  const planName = (s) => (curPlan(s) || {}).name || s.plan;
  const planPrice = (s) => (curPlan(s) || {}).price || s.price;
  const simType = (s) => state.sim[s.id] || s.sim.type;
  const svcOn = (s, id) => {
    const v = (state.svc[s.id] || {})[id];
    if (v !== undefined) return v;
    return [...D.blocks, ...D.services].find((x) => x.id === id).on;
  };
  const setSvc = (s, id, on) => { (state.svc[s.id] = state.svc[s.id] || {})[id] = on; save(); };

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
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
    sim: '<path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><rect x="9" y="11" width="7" height="6" rx="1"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    warn: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
    home: '<path d="m3 11 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z"/>',
  };
  const icon = (n) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
  $$("[data-icon]").forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
  const chev = `<span class="chev">${icon("chev")}</span>`;

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  // ---------- Download af demo-dokument ----------
  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
      const sh = root.querySelector(".sheet");
      if (!sh) return;
      sh.classList.add("closing");
      root.querySelector(".sheet-backdrop").classList.add("closing");
      setTimeout(() => (root.innerHTML = ""), 200);
    };
    root.querySelector(".sheet-backdrop").onclick = close;
    root.querySelector("[data-close]").onclick = close;
    onMount && onMount(root.querySelector(".sheet"), close);
    return close;
  }

  // Valgliste med flueben (iOS-stil)
  function choiceSheet({ title, intro = "", options, selected, action = "Gem", footnote = "", onSave }) {
    let pick = selected;
    sheet(title, `
      ${intro ? `<p class="sheet-intro">${intro}</p>` : ""}
      <div class="list">${options.map((o) => `
        <button data-opt="${o.id}"><span class="grow">${esc(o.title)}${o.badge ? ` <span class="pill green">${esc(o.badge)}</span>` : ""}${o.sub ? `<div class="sub">${esc(o.sub)}</div>` : ""}</span>
        ${o.right ? `<span class="val">${esc(o.right)}</span>` : ""}
        <span class="check" ${o.id === pick ? "" : "hidden"}>${icon("check")}</span></button>`).join("")}
      </div>
      ${footnote ? `<p class="footnote">${footnote}</p>` : ""}`,
      (el, close) => {
        $$("[data-opt]", el).forEach((b) => (b.onclick = () => {
          pick = b.dataset.opt;
          $$(".check", el).forEach((c) => (c.hidden = true));
          $(".check", b).hidden = false;
        }));
        $("[data-action]", el).onclick = () => {
          if (!pick) return toast("Vælg en mulighed");
          close();
          onSave(pick);
        };
      }, { action });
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

  const alertBox = (kind, ic, html) => `<div class="alert ${kind}">${icon(ic)}<div>${html}</div></div>`;

  // ---------- Abonnementer (liste) ----------
  function subCard(s, link = true) {
    const blocked = state.blocked[s.id];
    const status = blocked ? "Spærret" : s.status;
    const inner = `
      <div class="card-row">
        <span class="pill ${blocked ? "red" : "green"}">${esc(status)}</span>
        ${link ? chev : ""}
      </div>
      <div class="plan" style="margin-top:12px">${esc(planName(s))}</div>
      <div class="owner">${esc(userName(s))}${link ? "" : `<button id="rename" aria-label="Omdøb">${icon("pencil")}</button>`}</div>
      <dl class="kv">
        <div><dt>Telefonnummer</dt><dd>${esc(s.number)}</dd></div>
        <div><dt>Abonnementspris</dt><dd>${kr(planPrice(s))}/md.</dd></div>
      </dl>`;
    return link ? `<a class="card" href="#/abonnement/${s.id}/overblik">${inner}</a>` : `<div class="card">${inner}</div>`;
  }

  // Kompakt header på selve abonnementssiden (fylder ca. halvt så meget)
  function subHeader(s) {
    const blocked = state.blocked[s.id];
    return `
      <div class="card sub-head">
        <div class="card-row">
          <div class="owner">${esc(userName(s))}<button id="rename" aria-label="Omdøb">${icon("pencil")}</button></div>
          <span class="pill ${blocked ? "red" : "green"}">${blocked ? "Spærret" : esc(s.status)}</span>
        </div>
        <div class="sub-meta"><b>${esc(s.number)}</b> · ${kr(planPrice(s))}/md.</div>
        <div class="sub">${esc(planName(s))}</div>
      </div>`;
  }

  function screenSubscriptions() {
    setNav({ title: "Abonnementer" });
    const total = D.subscriptions.reduce((a, s) => a + planPrice(s), 0);
    view.innerHTML = `
      <h1 class="large-title">Abonnementer</h1>
      ${installHint()}
      ${D.subscriptions.map((s) => subCard(s)).join("")}
      <p class="footnote">${D.subscriptions.length} abonnementer · i alt <b>${kr(total)}/md.</b></p>
      <button class="btn secondary" id="new-sub">Bestil nyt abonnement</button>
      <p class="demo-banner">Demo med opdigtede data</p>`;
    const h = $("#hide-install");
    if (h) h.onclick = () => { state.installHidden = true; save(); render(); };
    $("#new-sub").onclick = () => planSheet(null);
  }

  // ---------- Ét abonnement ----------
  const TABS = [["overblik", "Overblik"], ["forbrug", "Forbrug"], ["tilkob", "Tilkøb"], ["udland", "Udland"]];
  const ui = { month: {}, roam: { from: "Albanien", to: "Ecuador" } };

  function screenSubscription(id, tab = "overblik") {
    const s = sub(id);
    if (!s) return (location.hash = "#/abonnementer");
    if (tab === "indstillinger") return screenSettings(s);
    if (!TABS.some(([k]) => k === tab)) tab = "overblik";
    setNav({ title: userName(s), back: { label: "Tilbage", href: "#/abonnementer" } });
    const seg = `<div class="segmented" role="tablist">${TABS.map(
      ([k, l]) => `<a role="tab" href="#/abonnement/${id}/${k}" class="${k === tab ? "on" : ""}" aria-selected="${k === tab}">${l}</a>`
    ).join("")}</div>`;
    const body = { overblik: tabOverview, forbrug: tabUsage, tilkob: tabAddons, udland: tabRoaming }[tab](s);
    view.innerHTML = subHeader(s) + seg + body;
    $("#rename").onclick = () => renameSheet(s);
    ({ overblik: wireOverview, forbrug: wireUsage, tilkob: wireAddons, udland: wireRoaming })[tab](s);
  }

  // ----- Overblik -----
  const toggleRow = (s, x) => `
    <label class="tgl"><span class="grow"><div>${esc(x.title)}</div><div class="sub">${esc(x.text)}</div></span>
      <span class="switch"><input type="checkbox" data-svc="${x.id}" ${svcOn(s, x.id) ? "checked" : ""}><span></span></span></label>`;

  function tabOverview(s) {
    const blocked = state.blocked[s.id];
    const pb = D.phonebook.find((p) => p.id === (state.pb[s.id] || D.phonebookDefault));
    return `
      ${blocked ? alertBox("risk", "lock", `<b>SIM-kortet er spærret${blocked === "new" ? ", og nyt SIM er bestilt" : ""}.</b> Ingen kan bruge abonnementet. <a href="#" id="unblock">Ophæv spærring</a>`) : ""}
      ${!svcOn(s, "dataudland") ? alertBox("warn", "warn", `<b>Dataspærring i udlandet er slået fra.</b> Uden for EU/EØS kan data koste op til 90,00 kr./MB. <a href="#" id="enable-block">Slå spærring til</a>`) : ""}

      <div class="caption">Det er inkluderet</div>
      <div class="list">${s.included.map((f) => `<div class="feat">${icon(f.icon)}<span class="grow">${esc(f.text)}</span><span class="val">${esc(f.value)}</span></div>`).join("")}</div>
      <button class="btn secondary" id="change-plan">Skift abonnement</button>

      <div class="caption">SIM-kort</div>
      <div class="list">
        <div><span class="ico" style="background:#8e8e93">${icon("sim")}</span><span class="grow">${esc(simType(s))}<div class="sub">${blocked ? "Spærret" : "Aktivt"}</div></span>
          <span class="pill ${blocked ? "red" : "green"}">${blocked ? "Spærret" : "Aktiv"}</span></div>
        <button id="sim-codes"><span class="ico" style="background:#5856d6">${icon("key")}</span><span class="grow">PIN, PUK og SIM-kortnummer</span>${chev}</button>
        <button id="sim-change"><span class="ico" style="background:var(--accent)">${icon("sim")}</span><span class="grow">Skift SIM-kort</span><span class="val">${simType(s) === "eSIM" ? "" : "eSIM gratis"}</span>${chev}</button>
        <button id="sim-block"><span class="ico" style="background:var(--red)">${icon("lock")}</span><span class="grow danger">Spær SIM-kort</span>${chev}</button>
      </div>

      <div class="caption">Spærringer og tjenester</div>
      <div class="list">
        <a href="#/abonnement/${s.id}/indstillinger"><span class="ico" style="background:var(--red)">${icon("shield")}</span>
          <span class="grow">Spærringer</span><span class="val">${countOn(s, D.blocks)} af ${D.blocks.length} slået til</span>${chev}</a>
        <a href="#/abonnement/${s.id}/indstillinger"><span class="ico" style="background:var(--green)">${icon("phone")}</span>
          <span class="grow">Tjenester</span><span class="val">${countOn(s, D.services)} af ${D.services.length} slået til</span>${chev}</a>
        <button id="phonebook"><span class="ico" style="background:#ff9500">${icon("book")}</span>
          <span class="grow">Telefonbog og 118</span><span class="val">${esc(pb.title)}</span>${chev}</button>
      </div>`;
  }

  const countOn = (s, list) => list.filter((x) => svcOn(s, x.id)).length;

  // ----- Underside: Spærringer og tjenester -----
  function screenSettings(s) {
    setNav({ title: "Spærringer og tjenester", back: { label: "Tilbage", href: `#/abonnement/${s.id}/overblik` } });
    view.innerHTML = `
      <h1 class="large-title" style="font-size:28px">Spærringer og tjenester</h1>
      <p class="footnote" style="margin:-6px 0 4px">${esc(userName(s))} · ${esc(s.number)}</p>
      <div class="caption">Spærringer</div>
      <div class="list toggles">${D.blocks.map((x) => toggleRow(s, x)).join("")}</div>
      <div class="caption">Tjenester</div>
      <div class="list toggles">${D.services.map((x) => toggleRow(s, x)).join("")}</div>`;
    scrollTo(0, 0);
    $$("[data-svc]", view).forEach((c) => (c.onchange = () => {
      setSvc(s, c.dataset.svc, c.checked);
      toast(`${[...D.blocks, ...D.services].find((x) => x.id === c.dataset.svc).title} er slået ${c.checked ? "til" : "fra"}`);
    }));
  }

  function wireOverview(s) {
    const en = $("#enable-block");
    if (en) en.onclick = (e) => { e.preventDefault(); setSvc(s, "dataudland", true); render(); toast("Dataspærring i udlandet er slået til"); };
    const ub = $("#unblock");
    if (ub) ub.onclick = (e) => { e.preventDefault(); delete state.blocked[s.id]; save(); render(); toast("Spærring ophævet"); };
    $("#change-plan").onclick = () => planSheet(s);
    $("#sim-codes").onclick = () => sheet("PIN, PUK og SIM-kortnummer", `
      <div class="list plain">
        <div><span class="grow">PIN</span><span class="val mono">••••</span></div>
        <div><span class="grow">PUK</span><span class="val mono">••••••••</span></div>
        <div><span class="grow">SIM-kortnummer</span><span class="val mono">••••••••••••${esc(s.sim.last4)}</span></div>
      </div>
      <p class="footnote">Koderne vises først efter ny bekræftelse med MitID.</p>
      <button class="btn" id="mitid">Bekræft med MitID</button>`,
      (el, close) => ($("#mitid", el).onclick = () => { close(); toast("MitID er ikke koblet på demoen"); }));
    $("#sim-change").onclick = () => choiceSheet({
      title: "Skift SIM-kort",
      intro: `Nuværende: <b>${esc(simType(s))}</b>`,
      options: [
        { id: "eSIM", title: "eSIM", badge: "Anbefalet", sub: "Klar på få minutter", right: "Gratis" },
        { id: "Fysisk SIM", title: "Nyt fysisk SIM", sub: "Sendes med posten, 2–4 hverdage", right: "99,00 kr." },
      ],
      selected: "eSIM", action: "Bekræft",
      onSave: (v) => { state.sim[s.id] = v; save(); render(); toast(v === "eSIM" ? "eSIM er på vej – tjek din email" : "Nyt SIM-kort er bestilt"); },
    });
    $("#sim-block").onclick = () => choiceSheet({
      title: "Spær SIM-kort",
      intro: "Har du mistet mobilen? Spær SIM-kortet, så ingen kan bruge dit abonnement.",
      options: [
        { id: "new", title: "Spær og bestil nyt SIM", sub: "eSIM gratis med det samme · fysisk SIM 99,00 kr." },
        { id: "temp", title: "Spær midlertidigt", sub: "Fundet mobilen igen? Kontakt kundeservice for at genåbne." },
      ],
      selected: "new", action: "Spær",
      onSave: (v) => { state.blocked[s.id] = v; save(); render(); toast("SIM-kortet er spærret"); },
    });
    $("#phonebook").onclick = () => choiceSheet({
      title: "Visning på 118",
      intro: "Vælg, hvad der må vises på 118 og i telefonbøger.",
      options: D.phonebook, selected: state.pb[s.id] || D.phonebookDefault,
      onSave: (v) => { state.pb[s.id] = v; save(); render(); toast("Visning gemt"); },
    });
  }

  // ----- Forbrug -----
  function tabUsage(s) {
    const months = Object.keys(s.usage).sort().reverse();
    const key = months.includes(ui.month[s.id]) ? ui.month[s.id] : months[0];
    const u = s.usage[key];
    const monthName = u.label.split(" ")[0].toLowerCase();
    const meter = (label, used, max, note) => {
      const pct = max ? Math.min(100, (used / max) * 100) : 0;
      return `
        <div class="meter">
          <div class="meter-head"><b>${label}</b><span><b>${num(used)} GB</b> <span class="muted">af ${num(max)} GB</span></span></div>
          <div class="bar"><i class="${pct >= 90 ? "warn" : ""}" style="width:0" data-w="${pct}"></i></div>
          <div class="sub" style="margin-top:4px">${note}</div>
        </div>`;
    };
    return `
      <div class="list plain">
        <label style="display:flex;justify-content:space-between;align-items:center"><span>Periode</span>
          <select class="ios" id="month">${months.map((m) => `<option value="${m}" ${m === key ? "selected" : ""}>${esc(s.usage[m].label)}</option>`).join("")}</select></label>
        <div style="display:block">
          <div class="card-row"><span>Samlet i ${monthName}</span><span class="big">${kr(u.abon + u.extra)}</span></div>
          <div class="sub">Abonnement ${kr(u.abon)} + forbrug uden for abonnementet ${kr(u.extra)}</div>
        </div>
      </div>

      <div class="caption">Data</div>
      <div class="card">
        ${meter("Danmark", u.dk, u.dkMax, `${num(Math.max(0, u.dkMax - u.dk))} GB tilbage · nulstilles ${u.reset}`)}
        ${meter("EU/EØS", u.eu, u.euMax, `Trækkes også fra dine ${u.dkMax} GB i Danmark`)}
        <div class="meter-head" style="margin-top:16px"><b>Uden for EU/EØS</b><span><b>${num(u.outMB, 0)} MB</b> <span class="muted">· ${kr(u.outKr)}</span></span></div>
      </div>

      ${s.dataOnly ? "" : `
      <div class="caption">Tale og beskeder</div>
      <div class="list plain">
        <div><span class="grow">Opkald i Danmark</span><span class="val">${esc(u.callsDK)} · Fri</span></div>
        <div><span class="grow">Opkald til og i udlandet</span><span class="val">${u.intlMin} min · ${kr(u.intlKr)}</span></div>
        <div><span class="grow">SMS</span><span class="val">${u.sms} stk. · Fri</span></div>
        <div><span class="grow">MMS</span><span class="val">${u.mms} stk. · Fri</span></div>
        <div><span class="grow">Køb via mobilregning</span><span class="val">${u.buyN} stk. · ${kr(u.buyKr)}</span></div>
      </div>
      <button class="btn secondary" id="spec">Se specifikation</button>`}`;
  }

  function wireUsage(s) {
    $("#month").onchange = (e) => { ui.month[s.id] = e.target.value; render(); };
    requestAnimationFrame(() => $$(".bar i", view).forEach((i) => (i.style.width = i.dataset.w + "%")));
    const sp = $("#spec");
    if (sp) sp.onclick = () => {
      const key = ui.month[s.id] || Object.keys(s.usage).sort().reverse()[0];
      const u = s.usage[key];
      sheet(`Opkald · ${u.label.replace(" (indtil i dag)", "").toLowerCase()}`, `
        <div class="list plain">
          <div><span class="grow">Til mobilnumre</span><span class="val">${esc(u.specMobile)} · ${kr(0)}</span></div>
          <div><span class="grow">Til fastnetnumre</span><span class="val">${esc(u.specFixed)} · ${kr(0)}</span></div>
          <div><b class="grow">I alt</b><b>${kr(u.intlKr)}</b></div>
        </div>
        <p class="footnote">Fri tale i Danmark. Der betales kun for opkald til udlandet og særnumre.</p>`);
    };
  }

  // ----- Tilkøb -----
  function tabAddons(s) {
    const owned = state.addons[s.id] || {};
    const ownedList = D.addons.filter((a) => owned[a.id]);
    const available = D.addons.filter((a) => !owned[a.id]);
    return `
      <div class="caption">Dine tilkøb</div>
      <div class="list">
        ${D.includedAddons.map((a) => `<div><span class="ico" style="background:var(--green)">${icon("signal")}</span><span class="grow">${esc(a.title)}<div class="sub">${esc(a.text)}</div></span><span class="pill green">Aktiv</span></div>`).join("")}
        ${ownedList.map((a) => `<div><span class="ico" style="background:var(--accent)">${icon("plus")}</span><span class="grow">${esc(a.title)}<div class="sub">${kr(a.price)} ${esc(a.unit)}</div></span><button class="link" data-remove="${a.id}">Fjern</button></div>`).join("")}
      </div>
      ${available.length ? `<h2 class="section-title">Flere tilkøb til dit abonnement</h2>` : ""}
      ${available.map((a) => `
        <div class="card">
          <span class="pill outline">Kan tilkøbes</span>
          <div style="font-size:20px;font-weight:700;margin-top:10px">${esc(a.title)}</div>
          <div style="color:var(--text2);font-size:15px;margin-top:4px">${esc(a.text)}</div>
          <div class="card-row" style="margin-top:8px"><span class="price">${kr(a.price)}</span><span class="muted">${esc(a.unit)}</span></div>
          <button class="btn" data-buy="${a.id}">${esc(a.cta)}</button>
        </div>`).join("")}`;
  }

  function wireAddons(s) {
    $$("[data-buy]", view).forEach((b) => (b.onclick = () => buySheet(s, D.addons.find((a) => a.id === b.dataset.buy))));
    $$("[data-remove]", view).forEach((b) => (b.onclick = () => {
      delete (state.addons[s.id] || {})[b.dataset.remove]; save(); render(); toast("Tilkøb fjernet");
    }));
  }

  function buySheet(s, a) {
    sheet("Bekræft tilkøb", `
      <div class="card">
        <div style="font-weight:600">${esc(a.title)}</div>
        <div class="card-row" style="margin-top:6px"><span class="price">${kr(a.price)}</span><span class="muted">${esc(a.unit)}</span></div>
        <div class="sub" style="margin-top:6px">Tilføjes til ${esc(userName(s))} (${esc(s.number)}) og opkræves på næste regning.</div>
      </div>
      <button class="btn" id="confirm">Bekræft køb</button>`,
      (el, close) => {
        $("#confirm", el).onclick = () => {
          (state.addons[s.id] = state.addons[s.id] || {})[a.id] = true;
          save(); close(); render(); toast("Tilkøb tilføjet");
        };
      });
  }

  // ----- Udlandspriser -----
  function tabRoaming() {
    const { from, to } = ui.roam;
    return `
      <div class="list plain">
        <label style="display:flex;justify-content:space-between;align-items:center"><span>Hvor er du?</span>
          <select class="ios" id="c-from">${Object.keys(D.roamFrom).map((c) => `<option ${c === from ? "selected" : ""}>${c}</option>`).join("")}</select></label>
        <label style="display:flex;justify-content:space-between;align-items:center"><span>Hvem kontakter du?</span>
          <select class="ios" id="c-to">${Object.keys(D.roamTo).map((c) => `<option ${c === to ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      </div>
      <div id="roam-result"></div>`;
  }

  function roamResult(s) {
    const { from: f, to: t } = ui.roam;
    const z = D.roamFrom[f];
    const out = $("#roam-result");
    if (z.eu) {
      out.innerHTML = alertBox("ok", "check", `<b>${esc(f)} er i EU/EØS.</b> Du bruger mobilen som hjemme. Data trækkes fra dine 20 GB i EU/EØS.`);
      return;
    }
    const p = D.roamTo[t];
    const perGB = z.in.data * 1024;
    const spOn = svcOn(s, "dataudland");
    out.innerHTML = `
      ${alertBox("risk", "warn", `<b>${esc(f)} er uden for EU/EØS</b> og ikke inkluderet i dit abonnement.`)}
      <div class="caption">Når du kontakter ${esc(t)} fra ${esc(f)}</div>
      <div class="list plain">
        <div><span class="grow">Opkald</span><span class="val">${kr(p.opk)}/min.</span></div>
        <div><span class="grow">SMS</span><span class="val">${kr(p.sms)}/stk.</span></div>
        <div><span class="grow">MMS</span><span class="val">${kr(p.mms)}/stk.</span></div>
      </div>
      <div class="caption">Når du er i ${esc(f)}</div>
      <div class="list plain">
        <div><span class="grow">Modtag opkald</span><span class="val">${kr(z.in.opk)}/min.</span></div>
        <div><span class="grow">Modtag SMS</span><span class="val">${z.in.sms ? kr(z.in.sms) + "/stk." : "Gratis"}</span></div>
        <div><span class="grow">Modtag MMS</span><span class="val">${kr(z.in.mms)}/stk.</span></div>
        <div><span class="grow">Data</span><span class="val">${kr(z.in.data)}/MB</span></div>
      </div>
      ${alertBox("warn", "warn", `${kr(z.in.data)}/MB svarer til ca. <b>${perGB.toLocaleString("da-DK")} kr. pr. GB</b>. Én times video kan koste flere tusinde kroner.<br>
        ${spOn ? "✓ Din dataspærring er slået til." : `<a href="#" id="ud-sp">Slå dataspærring i udlandet til</a>`}`)}
      <button class="btn secondary" id="terms">Se betingelser for ${esc(f)}</button>`;
    const a = $("#ud-sp");
    if (a) a.onclick = (e) => { e.preventDefault(); setSvc(s, "dataudland", true); roamResult(s); toast("Dataspærring i udlandet er slået til"); };
    $("#terms").onclick = () => toast("Betingelser vises her (demo)");
  }

  function wireRoaming(s) {
    $("#c-from").onchange = (e) => { ui.roam.from = e.target.value; roamResult(s); };
    $("#c-to").onchange = (e) => { ui.roam.to = e.target.value; roamResult(s); };
    roamResult(s);
  }

  // ----- Sheets til abonnement -----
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
    choiceSheet({
      title: s ? "Skift abonnement" : "Nyt abonnement",
      intro: s ? "Vælg det abonnement, du vil skifte til." : "Vælg et abonnement.",
      options: D.plans.map((p) => ({ id: p.id, title: p.name, right: `${kr(p.price)}/md.` })),
      selected: current, action: s ? "Skift" : "Bestil",
      footnote: s ? `Skiftet træder i kraft ${D.planChangeFrom}.` : "Demo: der oprettes ikke noget rigtigt abonnement.",
      onSave: (v) => {
        if (s) { state.planOf[s.id] = v; save(); render(); toast("Abonnement skiftet"); }
        else toast("Bestilling sendt (demo)");
      },
    });
  }

  // ---------- Betaling ----------
  const openMonths = new Set();
  function screenPayments() {
    setNav({ title: "Betaling" });
    view.innerHTML = `
      <h1 class="large-title">Betaling</h1>
      <div class="list">
        <button id="pm"><span class="grow"><div class="sub">Betalingsform</div>${esc(state.payMethod)}</span><span class="link">Skift</span></button>
      </div>
      ${D.payMonths.map((m) => {
        const total = D.subscriptions.reduce((a, s) => a + s.price, 0);
        const open = openMonths.has(m.key);
        return `
        <div class="card">
          <div class="card-row"><b style="font-size:20px">${esc(m.month)}</b><span class="pill green">${esc(m.status)}</span></div>
          <div class="card-row" style="margin-top:6px"><span class="sub">${D.subscriptions.length} abonnementer</span><span class="big">${kr(total)}</span></div>
          <button class="btn secondary" data-toggle="${m.key}">${open ? "Skjul betalinger" : "Vis betalinger"}</button>
          ${open ? `<div class="pays">${D.subscriptions.map((s) => `
            <div class="pay">
              <div class="grow"><b>${esc(s.short)}</b><div class="sub">${esc(s.number)} · Abonnement ${esc(m.short)}</div></div>
              <span class="amt">${kr(s.price)}</span>
              <button class="link small" data-receipt="${m.key}|${s.id}">Kvittering</button>
            </div>`).join("")}</div>` : ""}
          ${m.reportReady
            ? `<button class="btn" disabled>Forbrugsopgørelse – klar ${esc(m.reportReady)}</button>`
            : `<button class="btn" data-report="${m.key}">Hent forbrugsopgørelse</button>`}
        </div>`;
      }).join("")}`;
    $("#pm").onclick = () => choiceSheet({
      title: "Betalingsform",
      options: D.paymentMethods.map((o) => ({ id: o, title: o })),
      selected: state.payMethod,
      footnote: "Demo: ingen rigtige betalingsoplysninger.",
      onSave: (v) => { state.payMethod = v; save(); render(); toast("Betalingsform gemt"); },
    });
    $$("[data-toggle]", view).forEach((b) => (b.onclick = () => {
      const k = b.dataset.toggle;
      openMonths.has(k) ? openMonths.delete(k) : openMonths.add(k);
      const y = scrollY; render(); scrollTo(0, y);
    }));
    $$("[data-receipt]", view).forEach((b) => (b.onclick = () => {
      const [mk, sid] = b.dataset.receipt.split("|");
      const s = sub(sid), m = D.payMonths.find((x) => x.key === mk);
      download(`kvittering-${mk}-${s.short.toLowerCase()}.txt`,
        `DEMO-KVITTERING\n\nKunde: ${D.customer.name}\nAbonnement: ${s.short} (${s.number})\nPeriode: ${m.month}\nBeløb: ${kr(s.price)}\nStatus: ${m.status}\n\nOpdigtede data til en proof of concept.\n`);
      toast("Kvittering hentet");
    }));
    $$("[data-report]", view).forEach((b) => (b.onclick = () => {
      const m = D.payMonths.find((x) => x.key === b.dataset.report);
      const lines = D.subscriptions.map((s) => `${s.short.padEnd(10)} ${s.number}  ${kr(s.price)}`).join("\n");
      download(`forbrugsopgoerelse-${m.key}.txt`, `DEMO-FORBRUGSOPGØRELSE · ${m.month}\n\n${lines}\n\nI alt: ${kr(D.subscriptions.reduce((a, s) => a + s.price, 0))}\n\nOpdigtede data til en proof of concept.\n`);
      toast("Forbrugsopgørelse hentet");
    }));
  }

  // ---------- Hjælp ----------
  function screenHelp() {
    setNav({ title: "Hjælp" });
    const c = D.company;
    view.innerHTML = `
      <h1 class="large-title">Hjælp</h1>
      ${D.faq.map((f) => `<details class="faq"><summary>${esc(f.q)}${icon("chev")}</summary><p>${esc(f.a)}</p></details>`).join("")}
      <div class="caption">Kontakt</div>
      <div class="list">
        <button data-demo="Opkald (demo)"><span class="ico" style="background:var(--green)">${icon("phone")}</span><span class="grow">Ring til kundeservice<div class="sub">${esc(c.phone)}</div></span>${chev}</button>
        <button data-demo="Chat (demo)"><span class="ico" style="background:var(--accent)">${icon("chat")}</span><span class="grow">Skriv til os</span>${chev}</button>
        <button data-demo="E-mail (demo)"><span class="ico" style="background:#5856d6">${icon("mail")}</span><span class="grow">Send en email<div class="sub">${esc(c.email)}</div></span>${chev}</button>
      </div>
      <div class="card feedback">
        <b style="font-size:17px">Hvad synes du om selvbetjeningen?</b>
        <div class="sub">Det tager 30 sekunder.</div>
        <button class="btn" id="feedback">Giv feedback</button>
      </div>
      <p class="footnote" style="text-align:center"><b>${esc(c.name)}</b> · ${esc(c.address)}<br>Tlf. ${esc(c.phone)} · ${esc(c.email)}</p>`;
    $$("[data-demo]", view).forEach((b) => (b.onclick = () => toast(b.dataset.demo)));
    $("#feedback").onclick = feedbackSheet;
  }

  function feedbackSheet() {
    let score = 0;
    sheet("Feedback", `
      <p class="sheet-intro"><b>Hvor tilfreds er du med selvbetjeningen?</b></p>
      <div class="scores">${Array.from({ length: 10 }, (_, i) => `<button data-score="${i + 1}">${i + 1}</button>`).join("")}</div>
      <div class="card-row sub" style="margin:4px 2px 0"><span>Meget utilfreds</span><span>Meget tilfreds</span></div>
      <p class="sheet-intro" style="margin-top:16px">Hvorfor? (valgfrit)</p>
      <textarea id="fb-text" rows="4"></textarea>`,
      (el, close) => {
        $$("[data-score]", el).forEach((b) => (b.onclick = () => {
          score = +b.dataset.score;
          $$("[data-score]", el).forEach((x) => x.classList.toggle("on", x === b));
        }));
        $("[data-action]", el).onclick = () => {
          if (!score) return toast("Vælg et tal fra 1 til 10");
          close(); toast("Tak for din feedback");
        };
      }, { action: "Send" });
  }

  // ---------- Profil ----------
  function screenProfile() {
    setNav({ title: "Profil" });
    const c = D.customer;
    view.innerHTML = `
      <h1 class="large-title">Profil</h1>
      <div class="list">
        <div><span class="avatar" style="width:56px;height:56px;font-size:22px">${esc(c.initials)}</span>
          <span class="grow"><div style="font-size:20px;font-weight:600">${esc(c.name)}</div><div class="sub">${esc(c.address)}</div></span></div>
      </div>
      <p class="footnote" style="margin-top:-4px">${icon("lock").replace("<svg", '<svg class="inline"')} Navn og adresse hentes automatisk fra CPR-registeret. Flytter du, opdateres adressen af sig selv.</p>

      <div class="caption">Kontaktoplysninger</div>
      <div class="list">
        <button id="edit-email"><span class="grow"><div>Email</div><div class="sub">Bruges til login og kvitteringer</div></span><span class="val">${esc(state.email)}</span>${chev}</button>
        <button id="edit-phone"><span class="grow">Kontaktnummer</span><span class="val">${esc(state.phone)}</span>${chev}</button>
      </div>

      <div class="caption">Sikkerhed</div>
      <div class="list">
        <button id="edit-pw"><span class="ico" style="background:#8e8e93">${icon("key")}</span><span class="grow">Adgangskode<div class="sub">${esc(c.pwChanged)}</div></span>${chev}</button>
        <label><span class="ico" style="background:var(--green)">${icon("shield")}</span><span class="grow">Totrinsbekræftelse<div class="sub">Kode via SMS eller MitID ved login</div></span>
          <span class="switch"><input type="checkbox" id="twofa" ${state.twofa ? "checked" : ""}><span></span></span></label>
      </div>

      <div class="caption">Notifikationer</div>
      <div class="list">
        <label><span class="ico" style="background:var(--red)">${icon("bell")}</span><span class="grow">Besked ved 80 % dataforbrug</span>
          <span class="switch"><input type="checkbox" id="notify" ${state.notify ? "checked" : ""}><span></span></span></label>
      </div>

      <div class="caption">Markedsføring</div>
      <div class="list">
        <label><span class="ico" style="background:#ff9500">${icon("mail")}</span><span class="grow">Nyheder og tilbud<div class="sub">Via email, telefon og SMS</div></span>
          <span class="switch"><input type="checkbox" id="marketing" ${state.marketing ? "checked" : ""}><span></span></span></label>
      </div>
      <details class="inline-help"><summary>Hvad siger jeg ja til?</summary>
        <p>Vi må kontakte dig med nyheder, gode råd og tilbud om bredbånd og telefoni og bruge dit forbrug til at målrette tilbud. Du kan altid slå det fra her. <a href="#" id="privacy">Læs persondatameddelelsen</a>.</p></details>

      <div class="list" style="margin-top:24px">
        <button id="reset"><span class="ico" style="background:#8e8e93">${icon("reset")}</span><span class="grow">Nulstil demo-data</span></button>
        <button id="logout"><span class="grow danger" style="text-align:center">Log ud</span></button>
      </div>
      <p class="demo-banner">eCare POC · opdigtede data</p>`;

    $("#twofa").onchange = (e) => { state.twofa = e.target.checked; save(); toast(e.target.checked ? "Totrinsbekræftelse slået til" : "Totrinsbekræftelse slået fra"); };
    $("#notify").onchange = (e) => { state.notify = e.target.checked; save(); };
    $("#marketing").onchange = (e) => { state.marketing = e.target.checked; save(); };
    $("#privacy").onclick = (e) => { e.preventDefault(); toast("Persondatameddelelse (demo)"); };
    $("#edit-email").onclick = () => sheet("Rediger email", `
      <div class="list plain"><div><span class="grow">Nuværende</span><span class="val">${esc(state.email)}</span></div></div>
      <input type="email" id="em" placeholder="navn@domæne.dk" autocomplete="off">
      <p class="footnote">Vi sender et link til den nye adresse. Ændringen gælder også dit login.</p>`,
      (el, close) => ($("[data-action]", el).onclick = () => {
        const v = $("#em", el).value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return toast("Skriv en gyldig email");
        close(); toast("Bekræftelseslink sendt til " + v);
      }), { action: "Send" });
    $("#edit-phone").onclick = () => sheet("Rediger kontaktnummer", `
      <div class="list plain"><div><span class="grow">Nuværende</span><span class="val">${esc(state.phone)}</span></div></div>
      <input type="tel" id="tl" placeholder="+45 12 34 56 78" autocomplete="off">`,
      (el, close) => ($("[data-action]", el).onclick = () => {
        const v = $("#tl", el).value.trim();
        if (v.replace(/\D/g, "").length < 8) return toast("Skriv et gyldigt nummer");
        state.phone = v; save(); close(); render(); toast("Kontaktnummer gemt");
      }), { action: "Gem" });
    $("#edit-pw").onclick = () => sheet("Skift adgangskode", `
      <input type="password" id="pw0" placeholder="Nuværende adgangskode" autocomplete="current-password">
      <input type="password" id="pw1" placeholder="Ny adgangskode" autocomplete="new-password" style="margin-top:8px">
      <p class="footnote" id="pwhint">Mindst 12 tegn. En sætning er nemmest at huske, f.eks. "Kaffe-på-Strøget-om-morgenen".</p>`,
      (el, close) => {
        const p1 = $("#pw1", el), hint = $("#pwhint", el);
        p1.oninput = () => {
          const n = p1.value.length;
          hint.textContent = n >= 12 ? "✓ God længde" : `Mindst 12 tegn (${n}/12). En sætning er nemmest at huske.`;
          hint.classList.toggle("ok", n >= 12);
        };
        $("[data-action]", el).onclick = () => {
          if (!$("#pw0", el).value) return toast("Skriv din nuværende adgangskode");
          if (p1.value.length < 12) return toast("Den nye adgangskode er for kort");
          close(); toast("Adgangskode skiftet (demo)");
        };
      }, { action: "Gem" });
    $("#reset").onclick = () => { localStorage.removeItem(STORE); location.hash = "#/abonnementer"; location.reload(); };
    $("#logout").onclick = () => { state.loggedIn = false; save(); location.hash = "#/login"; };
  }

  // ---------- Login (dummy) ----------
  // Felterne læses aldrig. Login sender bare videre til appen.
  const eye = (off) => off
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="m3 3 18 18"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';

  function loginFooter() {
    const c = D.company;
    return `
      <footer class="login-foot">
        <div class="login-logo small">${icon("signal")}<span>${esc(c.name)}</span></div>
        <p>${esc(c.address)}<br>Tlf.: ${esc(c.phone)}<br>E-mail: ${esc(c.email)}</p>
        <h3>Åbningstider</h3>
        <p>Mandag–torsdag: 9:00–16:00<br>Fredag: 9:00–15:00<br>Weekend og helligdage: Lukket</p>
        <h3>Kundeservice</h3>
        <p><a href="#/login" data-demo>Kontakt</a><br><a href="#/login" data-demo>Produkter og priser</a><br><a href="#/login" data-demo>Betingelser</a></p>
        <h3>Hjælp</h3>
        <p><a href="#/login" data-demo>Spørgsmål og svar</a><br><a href="#/login" data-demo>Dækning</a></p>
        <p class="demo-banner">Demo – ingen rigtig login. Der gemmes eller sendes intet.</p>
      </footer>`;
  }

  function finishLogin() {
    state.loggedIn = true; save();
    location.hash = "#/abonnementer";
  }

  function screenLogin(mode) {
    setNav({ title: "" });
    view.innerHTML = mode === "kode" ? `
      <div class="login">
        <button class="login-back" id="lg-back">${icon("back")}<span>Tilbage</span></button>
        <div class="login-logo">${icon("signal")}<span>eCare</span></div>
        <h1 class="login-title">Login</h1>
        <p class="login-sub">Velkommen til din selvbetjening</p>
        <form id="lg-form" autocomplete="off" novalidate>
          <input class="login-input" type="text" placeholder="Brugernavn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Brugernavn">
          <div class="login-pw">
            <input class="login-input" id="lg-pw" type="password" placeholder="Adgangskode" autocomplete="off" aria-label="Adgangskode">
            <button type="button" id="lg-eye" aria-label="Vis adgangskode">${eye(true)}</button>
          </div>
          <a href="#/login/kode" class="login-link" id="lg-forgot">Bestil ny adgangskode</a>
          <button class="btn login-btn" type="submit" id="lg-submit">Login</button>
          <p class="login-hint">Demo: skriv hvad som helst – eller ingenting.</p>
        </form>
      </div>${loginFooter()}` : `
      <div class="login">
        <div class="login-logo">${icon("signal")}<span>eCare</span></div>
        <h1 class="login-title">Login</h1>
        <p class="login-sub">Velkommen til din selvbetjening</p>
        <button class="login-option" id="lg-mitid"><span class="mitid-mark">${icon("person")}</span><span>Login med MitID</span></button>
        <a class="login-option" href="#/login/kode">Login med brugernavn og adgangskode</a>
      </div>${loginFooter()}`;

    $$("[data-demo]", view).forEach((a) => (a.onclick = (e) => { e.preventDefault(); toast("Ikke en del af demoen"); }));
    if (mode === "kode") {
      $("#lg-back").onclick = () => (location.hash = "#/login");
      const pw = $("#lg-pw");
      $("#lg-eye").onclick = () => { const show = pw.type === "password"; pw.type = show ? "text" : "password"; $("#lg-eye").innerHTML = eye(!show); };
      $("#lg-forgot").onclick = (e) => { e.preventDefault(); toast("Link til ny adgangskode (demo)"); };
      $("#lg-form").onsubmit = (e) => {
        e.preventDefault();
        $$("input", view).forEach((i) => (i.value = "")); // intet gemmes
        const b = $("#lg-submit"); b.disabled = true; b.innerHTML = '<span class="spinner light"></span>';
        setTimeout(finishLogin, 700);
      };
    } else {
      $("#lg-mitid").onclick = (e) => {
        const b = e.currentTarget;
        if (b.dataset.busy) return;
        b.dataset.busy = 1; b.innerHTML = '<span class="spinner"></span>';
        setTimeout(finishLogin, 1500);
      };
    }
  }

  // ---------- Router ----------
  let lastDepth = 0;
  function render() {
    const parts = (location.hash || "#/abonnementer").slice(2).split("/");
    const route = parts[0];
    if (!state.loggedIn && route !== "login") { history.replaceState(null, "", "#/login"); return render(); }
    if (state.loggedIn && route === "login") { history.replaceState(null, "", "#/abonnementer"); return render(); }
    document.body.classList.toggle("logged-out", route === "login");
    const depth = route === "abonnement" ? (parts[2] === "indstillinger" ? 2 : 1) : 0;
    const key = parts.slice(0, 2).join("/");
    view.classList.toggle("push", depth > lastDepth);
    if (key !== render.last) scrollTo(0, 0);
    lastDepth = depth;
    render.last = key;

    const tabKey = route === "abonnement" ? "abonnementer" : route;
    $$(".tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tabKey));

    if (route === "login") screenLogin(parts[1]);
    else if (route === "abonnement") screenSubscription(parts[1], parts[2]);
    else if (route === "betaling") screenPayments();
    else if (route === "hjaelp") screenHelp();
    else if (route === "profil") screenProfile();
    else screenSubscriptions();
    navbar.classList.toggle("scrolled", scrollY > 30);
  }
  addEventListener("hashchange", () => { $("#sheet-root").innerHTML = ""; render(); });
  render();

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
