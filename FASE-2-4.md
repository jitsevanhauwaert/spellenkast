# Shelf & Share – fase 2, 3 en 4 (concept/testbranch)

## Wat verandert
- Favorieten, gespeelde spellen en verlanglijst worden privé per account gesynchroniseerd. Expliciete losse array-wijzigingen voorkomen dat één toestel een hele lijst van een ander toestel overschrijft. De offline wachtrij blijft per account lokaal staan en wordt bij verbinding verwerkt. Uitloggen wist de lokale accountkopie; bij wachtende wijzigingen vraagt de app bevestiging. Oude toestelvoorkeuren kunnen expliciet geïmporteerd worden; automatische migratie gebeurt alleen voor een herkende eigenaar en lege cloudvoorkeuren.
- Zichtbaarheid: link (oude standaard), vrienden of privé. Bij vriendenmodus gebruikt de app een afzonderlijke groepskopie van de publieke kastvelden. Firestore weigert toegang voor niet-leden, bij privéstand of als die kopie niet meer exact overeenkomt met de huidige kast. De QR-knop voor de volledige kast wordt bij vrienden- en privémodus uitgeschakeld. Een privékast kan geen nieuwe leenaanvragen ontvangen.
- Samen stemmen: 2–10 beschikbare spellen, link of QR, deelnemers stemmen éénmaal per Firebase-identiteit en kunnen hun keuze wijzigen tot de host afsluit. Tellingen zijn alleen zichtbaar voor de organisator; de winnaar wordt via dezelfde link gedeeld. Een link is zes uur geldig. Anonieme authenticatie betekent geen zichtbaar Google-account voor gasten. Dit is geen fraudebestendig publiek stemsysteem (een gast kan een andere browser/account gebruiken).
- Barcodes: gratis eigen GTIN-index. Geen externe commerciële spelendatabase. Controlecijfer valideert de code; onbekende codes kunnen gekoppeld worden aan een spel in de eigen kast. Camerascanning alleen indien de browser de Barcode Detection API ondersteunt; handmatige invoer werkt ook zonder camera. Camerabeelden blijven lokaal.
- Verlanglijst vanuit de gedeelde bibliotheek en speldetails, met beschikbare vriendenspellen indien bekend. Aanraders uit de eigen beschikbare spellen op basis van favorieten, categorie, sfeer en nog niet gespeeld (geen betaalde AI).
- Welkomstscherm voor een lege kast, feedbacklink, versienummer. NL/EN/FR interface.

## Publiceren, in deze volgorde (niet automatisch)
1. Controleer GitHub Actions **App en beveiliging testen**: Node/Python-tests, Chromium-test met nagebootste Firebase en Firestore-regels op het demo-project. Los elke mislukking eerst op.
2. Firebase Console → Authentication → Sign-in method → Anonymous inschakelen voor gaststemmen. Google-login voor gewone accounts blijft hetzelfde. 
3. Firebase Console → Firestore Database → Rules: publiceer de exacte inhoud van `firestore.rules` (maak vooraf een kopie van de huidige live regels; vergelijk die met de versie in de repo). De beveiliging van een privékast mag niet alleen in de interface zitten. Publiceer regels vóór de app. Deze wijziging veroorzaakt geen betalende Firebase-dienst.
4. Merge de app-PR pas na expliciet akkoord; controleer GitHub Pages-deployment. Test twee echte Google-accounts, privacy, stemmen met een anonieme gast, offline herstel, barcode en uitleenaanvraag op Android.
5. Controleer de Play Console-gegevensveiligheid en het privacybeleid voor de nieuwe gegevensverwerking vóór productie. Het huidige testpakket hoeft voor PWA-codewijzigingen niet opnieuw gebouwd te worden.

## Grenzen
De bestaande bibliotheek moet groeien met door gebruikers bevestigde barcodes. Niet iedere browser ondersteunt camerascanning. De stemronde is niet afdoende beschermd tegen iemand die opzettelijk veel nieuwe anonieme accounts maakt. Verouderde of mislukte vriendenkastkopieën zijn niet leesbaar; de app probeert opnieuw te synchroniseren bij verbinding of wijziging. Alleen de host kan zijn stemronde verwijderen, ook na afloop. Nog geen uitgebreider logboek met scores en speeldata; dat kan later.
