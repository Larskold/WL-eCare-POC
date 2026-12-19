# eCare PWA

Proof of concept på en selvbetjeningsapp til mobilkunder. Den er bygget som en web-app (PWA), der kan lægges på iPhonens hjemmeskærm og føles som en iOS-app.

**Al data er opdigtet.** Appen kalder ingen API'er. Testdata ligger i `js/data.js`. Valg, du træffer i appen, gemmes kun i browseren.

## Skærme

- **Abonnementer:** Liste over abonnementer med status, nummer og pris.
- **Abonnement:** Fanerne Overblik, Forbrug, Tilkøb og Udland. Her kan du omdøbe abonnementet, skifte abonnement, købe tilkøb og slå udlandspriser op.
- **Betaling:** Betalinger pr. år og måned, download af faktura (demo) og skift af betalingsform.
- **Hjælp:** FAQ og kontaktmuligheder.
- **Profil:** Kontaktoplysninger, notifikationer og nulstilling af demo-data.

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

Kør `python3 -m http.server` i roden af repoet og åbn http://localhost:8000/pwa/.

Ingen build-step. Projektet er ren HTML, CSS og JS.
