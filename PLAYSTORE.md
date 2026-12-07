# Play Store – Shelf & Share

Alles wat nodig is om de app in de Play Store te zetten. Kopieer de teksten in Play Console →
*Groei → Winkelvermelding → Hoofdvermelding* (en per taal via *Vertalingen beheren*).

## Vaste gegevens
- **App-naam (max. 30 tekens):** Shelf & Share – Board Games
- **Categorie:** Lifestyle (of Bordspellen) · **Inhoudsclassificatie:** iedereen (vragenlijst invullen)
- **Privacybeleid:** https://jitsevanhauwaert.github.io/spellenkast/app/privacy.html
- **Account verwijderen (link voor Google):** https://jitsevanhauwaert.github.io/spellenkast/app/privacy.html#nl
- **Contact-e-mail:** games.jitse.firebase@gmail.com
- **Webadres van de app:** https://jitsevanhauwaert.github.io/spellenkast/app/
- **Pakketnaam (voorstel, niet meer te wijzigen na de eerste upload):** io.github.jitsevanhauwaert.shelfshare

## Afbeeldingen (in `app/screens/`)
- **Schermafbeeldingen gsm** (780×1560): `nl-1…5`, `en-1…5`, `fr-1…5` – per taal uploaden bij de vertaling.
  Gemaakt met voorbeeldspellen uit de bibliotheek, zonder doosfoto's (auteursrecht van de uitgevers).
- **Banner / feature graphic** (1024×500): `feature-graphic.png` (bron: `banner.html`).
- **App-icoon** (512×512): `icons/icon-512.png`.

## Gegevensveiligheid (formulier in Play Console)
- Verzameld: naam, e-mailadres, gebruikers-id (account); door gebruiker gemaakte inhoud (kast, uitleenlijst, foto's).
- Doel: app-functionaliteit en accountbeheer. Niet gedeeld met derden, geen advertenties, geen analyse.
- Versleuteld onderweg: ja (HTTPS). Gebruiker kan verwijderen: ja, in de app (Mijn kast → Account verwijderen).

---

## Nederlands
**Korte beschrijving (max. 80 tekens)**
Je spellenkast op zak: kies samen een spel en leen spellen uit aan vrienden.

**Volledige beschrijving**
Wat spelen we vanavond? Shelf & Share helpt je kiezen uit je eigen kast met gezelschapsspellen.

• Help me kiezen: beantwoord een paar vragen (hoeveel spelers, hoeveel tijd, welke sfeer) en krijg de beste spellen uit je kast.
• Je kast op een QR-code: bezoekers scannen en kiezen zelf mee, zonder app of account.
• Gedeelde bibliotheek: voeg populaire spellen met één tik toe aan je kast.
• Vriendengroepen: zie elkaars spellen, vraag een spel te lenen en spreek een terugbrengdatum af.
• Leenoverzicht: altijd weten wat je uitleende of leende, met een seintje als iets te laat is.
• Snelle uitleg van de spelregels, favorieten en "al gespeeld".
• In het Nederlands, Engels en Frans.

Gratis tot 25 spellen. Met de volledige versie zet je onbeperkt spellen in je kast en maak je vriendengroepen.

## English
**Short description (max. 80 characters)**
Your board game shelf in your pocket: pick a game together and lend to friends.

**Full description**
What shall we play tonight? Shelf & Share helps you choose from your own board game collection.

• Help me choose: answer a few questions (players, time, mood) and get the best games from your shelf.
• Your shelf on a QR code: visitors scan it and help choose, no app or account needed.
• Shared library: add popular games to your shelf with one tap.
• Friends groups: see each other's games, ask to borrow one and agree on a return date.
• Lending overview: always know what you lent or borrowed, with a nudge when something is late.
• Quick rule summaries, favourites and "already played".
• Available in Dutch, English and French.

Free for up to 25 games. The full version gives you an unlimited shelf and friends groups.

## Français
**Description courte (max. 80 caractères)**
Ton armoire à jeux en poche : choisissez un jeu ensemble et prêtez à vos amis.

**Description complète**
À quoi on joue ce soir ? Shelf & Share t'aide à choisir parmi tes propres jeux de société.

• Aide-moi à choisir : réponds à quelques questions (joueurs, durée, ambiance) et découvre les meilleurs jeux de ton armoire.
• Ton armoire sur un QR code : tes invités scannent et choisissent avec toi, sans application ni compte.
• Bibliothèque partagée : ajoute des jeux populaires à ton armoire en un geste.
• Groupes d'amis : vois les jeux des autres, demande à en emprunter un et fixe une date de retour.
• Suivi des prêts : sache toujours ce que tu as prêté ou emprunté, avec un rappel en cas de retard.
• Règles en bref, favoris et « déjà joué ».
• En néerlandais, anglais et français.

Gratuit jusqu'à 25 jeux. La version complète offre une armoire illimitée et les groupes d'amis.

---

## Stappen (wie doet wat)
1. **Jitse:** Play Console-account maken met games.jitse.firebase@gmail.com (persoonlijk, 25 dollar, identiteitscontrole).
2. **Claude:** Android-pakket maken met PWABuilder (pwabuilder.com) voor https://jitsevanhauwaert.github.io/spellenkast/app/.
3. **Claude:** bestand `.well-known/assetlinks.json` online zetten op jitsevanhauwaert.github.io (koppelt app en website;
   nodig zodat de app zonder browserbalk opent). Daarvoor is een kleine extra repo `jitsevanhauwaert.github.io` nodig.
4. **Samen:** app uploaden naar een gesloten test, 12 testers uitnodigen, 14 dagen laten lopen.
5. **Jitse:** productie aanvragen in Play Console.
