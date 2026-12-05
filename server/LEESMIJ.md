# Betalen voor de volledige versie – controle-server

`worker.js` is een kleine Cloudflare Worker (gratis abonnement, 100.000 oproepen per dag).
Hij controleert elke aankoop bij Google Play en zet dan `premium/{uid}` in Firestore.
De app zelf mag dat nooit (zie de regel `premium` in `FIRESTORE-REGELS.md`: alleen de beheerder).

Waarom geen Firebase Cloud Functions? Die vragen het Blaze-abonnement met betaalkaart.
Een Cloudflare Worker is gratis en heeft geen kaart nodig.

## Hoe het werkt
1. De Android-app opent het betaalscherm van Google Play (`app/betalen.js`).
2. Na betaling stuurt de app het aankoopbewijs (`purchaseToken`) en het Firebase-inlogbewijs naar `/verify`.
3. De Worker controleert het inlogbewijs, vraagt Google of de aankoop betaald is,
   legt vast dat dit bewijs bij deze gebruiker hoort (`aankopen/{hash}`), schrijft `premium/{uid}`
   en bevestigt de aankoop bij Google. Zonder bevestiging betaalt Google na 3 dagen terug.
4. Nieuwe gsm of opnieuw geïnstalleerd? De app herstelt de aankoop zelf bij het opstarten
   (of met de knop "Aankoop herstellen").

In de gewone browser kan je niet kopen. Wie in de Android-app kocht, heeft de volledige versie
ook in de browser, omdat het aan het Google-account hangt.

## In te stellen (één keer, nadat de app in de Play Console staat)
1. **Product maken** – Play Console → Shelf & Share → Monetiseren → Producten → In-app-producten:
   product-ID `volledige_versie`, prijs kiezen, activeren.
   (Dit kan pas nadat een versie met de betaalfunctie is geüpload: het pakket van PWABuilder heeft die al.)
2. **Serviceaccount** – Google Cloud Console, project `spellenkast-e8fe4`:
   - API's: "Google Play Android Developer API" aanzetten.
   - IAM → Serviceaccounts → nieuw, bv. `betalen`. Rol: **Cloud Datastore User** (om Firestore te schrijven).
   - Sleutels → JSON-sleutel maken. **Dit bestand is geheim: nooit in een repo zetten.**
3. **Toegang in Play** – Play Console → Gebruikers en rechten → gebruiker uitnodigen met het e-mailadres
   van het serviceaccount, alleen voor Shelf & Share, rechten: "Financiële gegevens bekijken" en
   "Bestellingen en abonnementen beheren". Het kan tot 24 uur duren voor dit werkt.
4. **Worker** – gratis Cloudflare-account → Workers → nieuwe Worker `shelfshare-betalen`,
   de inhoud van `worker.js` erin plakken, en de variabelen uit `wrangler.toml` toevoegen.
   Daarna twee geheimen: `SA_EMAIL` (client_email uit de JSON) en `SA_KEY` (private_key uit de JSON).
5. **App koppelen** – in `app/betalen.js`: `PAY_URL` = het adres van de Worker
   (bv. `https://shelfshare-betalen.<naam>.workers.dev`). Versienummers ophogen en publiceren.
   Zodra de app publiek in de Play Store staat: `IN_STORE=true`.
6. **Testen** – Play Console → Instellingen → Licentietests: je eigen Gmail toevoegen.
   Dan kan je kopen zonder echt te betalen.

## Nog niet ingebouwd
- Terugbetalingen: wie geld terugkrijgt, houdt voorlopig de volledige versie. Beheerder kan
  `premium/{uid}` met de hand verwijderen. Later eventueel automatisch via "Voided Purchases API".
