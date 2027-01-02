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
  Een uitbreiding heeft extra veld `uitbreidingVan` met het `nr` van het basisspel. Zonder dat veld is
  het een gewoon spel. In beheer kies je dat bij "Uitbreiding van".
- `img/sNNN.jpg` – doosfoto's, recht van voren, genummerd volgens `nr`.
- `index.html`, `app.js`, `app.css` – de app (geen bouwstap, geen frameworks).
- `sw.js` – offline werken. `manifest.webmanifest`, `icons/`, `qr.svg`.

## Uitbreidingen
Uitbreidingen staan standaard niet tussen de keuzes (niet in "Alle spellen", niet in de vragenlijst,
niet in "Verras me"). Met de knop **Uitbreidingen ook tonen** of **Uitbreidingen ook meetellen** komen
ze erbij. In het detailscherm van een basisspel zie je zijn uitbreidingen; bij een uitbreiding staat
"Uitbreiding van ...". De gekozen stand blijft op het toestel bewaard (`sk_exp`).

## Belangrijk bij elke wijziging aan app.js of app.css
Verhoog **op drie plaatsen hetzelfde nummer**, anders zien gsm's de oude versie:
`const V='sk-vN'` en `app.js?v=N`/`app.css?v=N` in `sw.js`, en `?v=N` in `index.html`.
(Dec 2026: versie 13.) Alleen `data/games.json` aanpassen hoeft dat niet: die wordt eerst vers opgehaald.

## Publiceren
Push naar de standaardbranch → GitHub Pages zet het online (`.nojekyll` blijft staan).

## Meergebruikersversie "Shelf & Share" (map `app/`, in opbouw)
Internationale naam: **Shelf & Share – Board Games**. Aparte app op https://jitsevanhauwaert.github.io/spellenkast/app/ waarin iedereen met een Google-account een
eigen kast maakt. Zelfde look en code als de gewone app: `app/app.js` is een aangepaste kopie van `app.js`,
`app/online.js` bevat de brug naar Firebase (`window.SK`); `app/start.js` start online of offline en `app/kern.js` deelt de vertaal- en cachelogica. De gewone app hierboven blijft ongewijzigd werken.
- Firebase-project `spellenkast-e8fe4` op account games.jitse.firebase@gmail.com (= beheerder).
- Regels: zie `FIRESTORE-REGELS.md`. Gratis = max. 25 spellen; `premium/{uid}` geeft onbeperkt.
- Beheerder: in "Mijn kast" onderaan Profiel "Mijn lijst … in de bibliotheek zetten" (leest `data/games.json`).
- Doosfoto's uit `img/` tonen enkel in de kast van wie het spel toevoegde; andere gebruikers zien initialen.
- Pas je `app.js` aan, overweeg dan of `app/app.js` hetzelfde nodig heeft.
- Vriendengroepen (`app/vrienden.js`): groep maken = volledige versie; vrienden worden lid via de
  uitnodigingslink `?g=<id>` (gratis). Lenen: vriend vraagt, eigenaar antwoordt Ja (met terugbrengdatum,
  standaard 3 weken) of Nee, later "Is terug". Overzicht "Lenen" in de Vrienden-tab; te laat = rood + knop Herinneren.
  Schakelaar "Ook spellen van vrienden" in Alle spellen en Help me kiezen (bewaard als `sk_vr`): spellen van
  vrienden zitten dan tijdelijk mee in G met `_eig`; gebruik `OWN()` voor enkel de eigen kast.
- Talen (`app/i18n.js`): Nederlands, Engels, Frans. Vertaalt schermteksten terwijl ze verschijnen.
  **Nieuwe tekst in de app? Voeg hem toe aan de tabel W (vaste zin) of P (zin met getal/naam).**
  `data/vertalingen.json` bevat EN/FR-vertalingen voor de 147 bibliotheekspellen en de 103 spellen uit de persoonlijke lijst, inclusief beschrijvingen, thema, soort, mechanismen en alle 400 bestaande spelregelpunten. Titels worden vertaald waar passend.
  `data/vertaling-bronnen.json` koppelt gecontroleerde vertalingen aan de exacte originele tekst. `data/auto-vertalingen.json` bevat afzonderlijke automatische voorstellen; zie VERTALINGEN.md.
  Gebruik `SK.spelNaam`/`SK.spelTekst` enkel voor weergave, niet voor opslaan. Onbekende spellen en ontbrekende vertalingen behouden de originele tekst.
- Betalen (`app/betalen.js` + `server/`): volledige versie via Google Play Billing (Digital Goods API, alleen in
  de Android-app). Een Cloudflare Worker (`server/worker.js`) controleert de aankoop en schrijft `premium/{uid}`;
  de app zelf nooit. Instellen: zie `server/LEESMIJ.md`. Zolang `PAY_URL` leeg is, zegt de app "komt binnenkort".
- Bibliotheek: `data/bibliotheek.json` (147 populaire spellen, eigen beschrijvingen, geen BoardGameGeek-data).
  Beheerder zet ze in Firebase met "Populaire spellen in de bibliotheek zetten" onderaan Profiel.
  Aanvullen: `nr` vanaf 200001, zelfde velden als `games.json`.

## Openstaande wensen
- Fase 1 live (02/01/2027); echte vertaalworkflow nog controleren. 
- Fase 2–4 live na expliciet akkoord; Firebase-regels en anonieme auth geactiveerd, GitHub Pages deployment geslaagd. Praktijktest met echte Android-gebruikers blijft nodig.
- Controleer de echte Android-camera, aankoop- en uitleenstromen vóór productie.
- Later: uitgebreider spelhistoriek/scorebord, extra talen en eventueel native Android als de PWA-beperkingen het verantwoorden.

## Logboek
- 2027-01-02 – Feedback tester: bibliotheek stopte bij F door stille .slice(0,80). In aparte testbranch: volledige catalogus, 40 kaarten per stap met teller, beginletter en zoeken over alle spellen; nieuwe Home, Mijn kast, Kiezen, Vrienden, Profiel-tabs, gegroepeerde toevoegknop, aparte beheer- en profielpagina. Cache ss-v10, NL/EN/FR, geen Firebase-regelwijziging. Wacht op browsertest en akkoord om live te zetten.
- 2027-01-02 – Fase 2–4 gepubliceerd na akkoord (Firestore-regels vergeleken met vorige live versie en gepubliceerd; anonieme aanmelding ingeschakeld; Spark behouden; PR #4 gemerged, Pages geslaagd, live URL met nieuwe scripts gecontroleerd).
- 2027-01-02 – Fase 1 gepubliceerd na akkoord (Pages deployment succesvol). Fase 2–4 voorbereid op testbranch: synchronisatie met per-veld arraywijzigingen en offline wachtrij; kast link/vrienden/privé met serverregels en actuele groepskopieën; tijdelijke stemlink met anonieme gastauth en hosttellingen; gratis gedeelde GTIN-index (camera + handmatig); wishlist en uitlegbare aanraders; instappagina, feedbacklink en versienummer. Cache ss-v9. Lokale node/Python-mocks geslaagd; echte Chromium- en Firebase-emulatortest via GitHub Actions, echte Android-praktijktest en werkende anonieme auth nog verifiëren. Niet live gezet.
- 2027-01-01 – Fase 1 voorbereid: eigen kast en vriendenspellen per benodigde ID, gedeelde bibliotheek pas ophalen bij gebruik; offline leesbare lokale kopie zonder privéfoto’s/leennamen, uitschakelbaar; duidelijke foutmeldingen NL/EN/FR; Argos-voorstellen met bronvingerafdrukken en afzonderlijke review-PR. Cache ss-v8. Tests met mock-Firebase en vertaalbronnen; fysieke Android- en echte workflowtest nog open. Niet live gezet.
- 2027-01-01 – Op feedback uit de gesloten Play Store-test ook spelregels, thema's, spelsoorten, mechanismen en beschrijvingen van de persoonlijke lijst vertaald (250 spellen totaal, 400 regelpunten per taal); cacheversie ss-v7. Test omvat de daadwerkelijk gerenderde Agricola-detailkaart en alle vertaalrecords. Firebase-gegevens blijven origineel. Open: praktijktest Android, toekomstige zelf toegevoegde spellen hebben nog geen vertalingen.
- 2027-01-01 – Vertalingen van 147 bibliotheekspellen gekoppeld in Shelf & Share, enkel weergave; taalkeuze en zoekfunctie behouden oorspronkelijke Firebase-gegevens. Cacheversie ss-v6. Automatische controle: `node tests/vertalingen.mjs`. Gepubliceerd op main na akkoord; feedback Android verwerkt in volgende wijziging.
- 2026-12-07 – Play Console klaar en ingediend: app-inhoud (doelgroep 13+, gegevensveiligheid, inlog voor Google =
  jitse518@gmail.com met premium `review-google`), winkelvermelding EN/NL/FR (icoon en banner gelabeld als AI),
  gesloten test "Alpha" (BE/NL/FR, lijst "Testers Shelf & Share", feedback games.jitse.firebase@gmail.com), versie 1
  (1.0.0.0). assetlinks.json bevat nu ook de vingerafdruk van Play App Signing (78:F0:…). Open: 12 testers × 14 dagen,
  daarna productie aanvragen; betalen (product, serviceaccount, Cloudflare).
- 2026-12-07 – Play Console: app aangemaakt (Shelf & Share – Board Games, id 4972361332062130722). Ingevuld: privacybeleid,
  geen advertenties, inhoudsclassificatie (PEGI 3), geen advertentie-ID, geen overheid/financieel/gezondheid,
  gegevensveiligheid (concept). Drankspellen (`drink:true`) tonen enkel nog aan wie ze toevoegde (index.html), voor de
  leeftijdsclassificatie. Ankers in privacy.html: #verwijderen/#delete/#supprimer. Open: testaccount voor Google (inlog),
  doelgroep, winkelvermelding, gesloten test.
- 2026-12-07 – gratis grens van 15 naar 25 spellen (app.js FREE, i18n, betalen.js, regels `validKast`, PLAYSTORE.md).
- 2026-12-07 – veiligheidscontrole voor Play: regels strenger (lijst van alle kasten niet meer opvraagbaar,
  spellen van gebruikers alleen gekende velden met max. lengtes, bij lid worden/vertrekken enkel je eigen
  naam aanpassen). App: knop "Fout of ongepaste inhoud melden" bij spellen van anderen, gebruiksregels in
  privacy.html (+ aankopen), zin bij inloggen. Betalen staat mee op main maar is nog uit (PAY_URL leeg).
- 2026-12-05 – betalen voor de volledige versie gebouwd: scherm "Volledige versie" (knop in Mijn kast, bij de
  grens van 15 en bij groep maken), kopen/herstellen via Google Play, controle-server `server/worker.js`
  (getest met nagebootste Google/Firebase). Open: product `volledige_versie` in Play Console, serviceaccount,
  Cloudflare-account, `PAY_URL` invullen. Nog niet op main.
- 2026-12-05 – Android-pakket (TWA) gemaakt met PWABuilder: package `io.github.jitsevanhauwaert.shelfshare`,
  Google Play billing aan, nieuwe sleutel (alias `shelfshare`). De zip met `.aab`, `.apk`, `signing.keystore`
  en wachtwoord staat alleen bij Jitse (Downloads) – NOOIT in een repo zetten. `assetlinks.json` staat in de
  aparte repo `jitsevanhauwaert.github.io` op `/.well-known/assetlinks.json` (met `.nojekyll`). Na de eerste
  upload in de Play Console de vingerafdruk van Play App Signing daaraan toevoegen.
- 2026-12-05 – eigen icoon voor Shelf & Share (stapel spellendozen, bovenste schuift door): bron `app/icons/icon.svg`, PNG's in `app/icons/`, ook als logo in de app en in de banner.
- 2026-12-05 – app/sw.js (eigen service worker voor app/), schermafbeeldingen NL/EN/FR en banner in app/screens/, manifest met screenshots. PWABuilder: 0 fouten. Play-account 'Digiroots' wacht op identiteitscontrole.
- 2026-12-05 – Play Store voorbereid: app/manifest.webmanifest (installeerbaar), app/privacy.html (NL/EN/FR),
  "Account verwijderen" onderaan Mijn kast (verplicht voor Play), winkelteksten in PLAYSTORE.md.
  Open: Jitse maakt Play Console-account; daarna pakket via PWABuilder, assetlinks, gesloten test (12 testers, 14 dagen).
- 2026-12-05 – Mijn kast: bovenaan 'Ingelogd als … · Uitloggen'; Google vraagt bij inloggen altijd welk account.
- 2026-12-05 – delen makkelijker: vriendenspellen in Alle spellen en Help me kiezen (eigenaar + leenknop),
  leenoverzicht met terugbrengdatum en herinnering. Regel: `tot` mag bij antwoord.
- 2026-12-05 – Shelf & Share: vriendengroepen met uitnodigingslink en leenaanvragen, Engels en Frans,
  147 populaire spellen voor de bibliotheek, naam Shelf & Share (ook in Firebase). Regels bijgewerkt.
  Open: betalen voor de volledige versie, Play Store.
- 2026-12-05 – start meergebruikersversie in `app/` (Firebase, Google-login, bibliotheek, limiet 15,
  QR per kast). `sw.js` laat `app/` en Firebase voortaan via het netwerk lopen. Open: betalen voor de
  volledige versie, Play Store.
- 2026-12-04 – foto's uit beheer krijgen dezelfde studiolook als de vaste doosfoto's: 600×600,
  wazige donkere achtergrond, schaduw en een zachte weerspiegeling onder de doos. Versie 13.
- 2026-12-04 – zoeken kijkt ook in mechanismen en beschrijving; "gespeeld" markeren (op het toestel
  bewaard, filter Al gespeeld/Nog niet gespeeld); beheer zet "soort" automatisch op "Uitbreiding" als
  je een basisspel kiest. Versie 12.
- 2026-12-04 – favorieten (hartje, op het toestel bewaard) en sorteren naam/duur/spelers/nieuwste.
  Favorieten wegen ook mee in "Help me kiezen". Versie 11.
- 2026-12-04 – Streaking Kittens (nr. 106) toegevoegd als uitbreiding van Exploding Kittens: Classic.
- 2026-12-04 – uitbreidingen: veld `uitbreidingVan`, standaard verborgen met schakelaar, detailscherm
  toont basis en uitbreidingen, beheer heeft "Uitbreiding van". Bestaande 5 uitbreidingen gekoppeld.
  Versie 10.
- 2026-11-30 – alle dozen recht van voren; foto's voor Schuif af en Yamb.
