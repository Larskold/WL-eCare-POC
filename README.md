# WL-eCare-POC

Proof of concept på en selvbetjeningsapp til mobilkunder.

| Version | Link (GitHub Pages) | Mappe |
|---|---|---|
| **eCare-app (PWA)** – kan installeres på iPhone | https://larskold.github.io/wl-ecare-poc/ | roden |
| Prototype v2 – Unotel-stil | https://larskold.github.io/wl-ecare-poc/v2/ | `/v2/` |

Begge bruger de samme opdigtede demodata. Ingen rigtige kunder eller API'er.

eCare-appen er en web-app (PWA), der kan lægges på iPhonens hjemmeskærm og føles som en iOS-app.

**Al data er opdigtet.** Appen kalder ingen API'er. Testdata ligger i `js/data.js`. Valg, du træffer i appen, gemmes kun i browseren.

## Skærme

Samme sider og demodata som prototype v2 i `/v2/` – bare i iOS-stil.

- **Login (dummy):** "Login med MitID" eller brugernavn og adgangskode. Begge sender bare videre. Felterne læses og gemmes ikke. "Log ud" under Profil fører tilbage hertil.
- **Abonnementer:** 5 abonnementer med status, nummer og pris.
- **Abonnement → Overblik:** Advarsel om dataspærring, det er inkluderet, skift abonnement, SIM-kort (PIN/PUK, skift til eSIM, spær SIM), spærringer, tjenester, telefonbog og 118.
- **Abonnement → Forbrug:** Periode, samlet beløb, data i DK, EU/EØS og uden for EU/EØS, tale og beskeder, specifikation.
- **Abonnement → Tilkøb:** Dine tilkøb og flere tilkøb (20 GB ekstra, eSIM til ur, datadelingskort).
- **Abonnement → Udland:** Priser efter land, EU/EØS-tjek, kr. pr. GB-advarsel og genvej til dataspærring.
- **Betaling:** Betalingsform, måneder med betalinger pr. abonnement, kvitteringer og forbrugsopgørelse.
- **Hjælp:** FAQ, kontakt og feedback (1–10).
- **Profil:** Navn og adresse (CPR), email, kontaktnummer, adgangskode, totrinsbekræftelse, notifikationer, markedsføring.

## Installer på iPhone

1. Åbn linket i **Safari**.
2. Tryk på **Del**, og vælg **Føj til hjemmeskærm**.
3. Åbn appen fra ikonet. Den kører i fuld skærm og virker også offline.

## Tilpasning

- **Brandfarve:** Ret `--accent` øverst i `css/app.css`.
- **Data:** Ret `js/data.js`.
- **Ikon:** Udskift filerne i `icons/`.
- **Rigtige API'er senere:** Erstat opslagene i `window.MOCK` med `fetch`-kald.

## Lokal test

Kør `python3 -m http.server` og åbn http://localhost:8000.

Ingen build-step. Projektet er ren HTML, CSS og JS.
