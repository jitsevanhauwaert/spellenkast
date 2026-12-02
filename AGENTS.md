# De spellenkast – spelletjeskiezer

Instructies voor elke AI-agent die in deze repo werkt. Lees ook de algemene skill `werkwijze-jitse`.
Repo is openbaar (GitHub Pages): https://jitsevanhauwaert.github.io/spellenkast/

## Wat is dit
Webapp (PWA) om een gezelschapsspel te kiezen uit Jitse zijn kast. Bezoekers openen hem via de QR-code.
- **Help me kiezen**: vragen tot er hoogstens 10 spellen overblijven.
- **Alle spellen**: zoeken en filteren op spelers, duur, soort, leeftijd.
- **Beheer** (alleen Jitse): 5× tikken op het dobbelsteenlogo of `#beheer`; werkt met een
  fine-grained GitHub-token (alleen deze repo, Contents read/write) dat alleen op het toestel blijft.

## Bestanden
- `data/games.json` – lijst met spellen (~100). Velden o.a. `nr, naam, spelers, tijd, pmin, pmax, tmin,
  tmax, age, soort, mechanismen, beschrijving, coop, teams, vibe, img, regels`. Houd die velden aan.
- `img/sNNN.jpg` – doosfoto's, recht van voren, genummerd volgens `nr`.
- `index.html`, `app.js`, `app.css` – de app (geen bouwstap, geen frameworks).
- `sw.js` – offline werken. `manifest.webmanifest`, `icons/`, `qr.svg`.

## Belangrijk bij elke wijziging aan app.js of app.css
Verhoog **op drie plaatsen hetzelfde nummer**, anders zien gsm's de oude versie:
`const V='sk-vN'` en `app.js?v=N`/`app.css?v=N` in `sw.js`, en `?v=N` in `index.html`.
(Begin dec 2026: versie 9.) Alleen `data/games.json` aanpassen hoeft dat niet: die wordt eerst vers opgehaald.

## Publiceren
Push naar de standaardbranch → GitHub Pages zet het online (`.nojekyll` blijft staan).

## Logboek
- 2026-11-30 – alle dozen recht van voren; foto's voor Schuif af en Yamb.
