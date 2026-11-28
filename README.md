# De spellenkast

Een kleine app om een gezelschapsspel te kiezen uit de kast van Jitse.
Te openen via https://jitsevanhauwaert.github.io/spellenkast/ of de QR-code.

- **Help me kiezen**: vragen tot er hoogstens 10 spellen overblijven.
- **Alle spellen**: zoeken en filteren op spelers, duur, soort en leeftijd.
- Werkt offline en is te installeren als app op je gsm.

## Op je gsm zetten

- **Android (Chrome)**: open de link → menu (⋮) → *App installeren* of *Toevoegen aan startscherm*.
- **iPhone (Safari)**: open de link → deelknop → *Zet op beginscherm*.

## Beheer (alleen voor Jitse)

Tik vijf keer snel op het oranje dobbelsteenlogo, of open de link met `#beheer` erachter.
De eerste keer vraagt de app een persoonlijke GitHub-sleutel:

1. Ga naar GitHub → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens* → *Generate new token*.
2. Naam: `spellenkast`, vervaldatum naar keuze.
3. *Repository access*: *Only select repositories* → `spellenkast`.
4. *Permissions* → *Repository permissions* → *Contents*: **Read and write**.
5. Kopieer de sleutel en plak hem in de app.

De sleutel blijft alleen op dat toestel. In het beheer kun je spellen toevoegen, aanpassen, verwijderen,
foto's uploaden en de **QR-code tonen** aan je bezoekers.

## Bestanden

- `data/games.json` – de lijst met spellen (kan ook rechtstreeks op GitHub aangepast worden)
- `img/` – doosfoto's
- `index.html`, `app.js`, `app.css` – de app
- `sw.js`, `manifest.webmanifest`, `icons/` – installeren en offline werken
- `qr.svg` – QR-code naar de app
