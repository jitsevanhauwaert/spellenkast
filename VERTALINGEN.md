# Shelf & Share – gratis vertaalvoorstellen en offline werking

## Gratis vertalen
- Handmatig gecontroleerd: `data/vertalingen.json`. Niet automatisch wijzigen.
- `data/vertaling-bronnen.json`: SHA-256 per exact bronveld. Zelfs een wijziging met hetzelfde aantal regelpunten maakt een oude vertaling ongeldig.
- `data/auto-vertalingen.json`: vertaalvoorstellen uit Argos Translate voor Nederlands, Engels en Frans. De app kiest eerst een passende gecontroleerde vertaling, daarna een passende automatische vertaling, anders de originele tekst.
- De workflow **Gratis vertaalvoorstellen** gebruikt de openbare Firebase-collectie `games` en verwerkt alleen beschrijving, thema, soort, mechanismen en regels. Geen spelnamen vertalen. Geen accounts, leenpersonen, foto's of gebruikers-id's in het vertaalbestand. Onzekere brontaal en gewijzigde getallen worden overgeslagen.
- De workflow is begrensd tot 70 nieuwe veldvertalingen per uitvoering en maximaal 4000 openbare catalogusrecords per opvraging. Geen betalende vertaal-API en geen serviceaccount. Argos downloadt taalmodellen op de GitHub-runner.
- Nieuwe voorstellen worden op de aparte branch `automation/vertalingen` bewaard. Als GitHub Actions zelf een pull request mag openen, verschijnt dit automatisch; anders bevat het taakoverzicht een link om het handmatig te openen. Controleer en merge het voorstel vóór publicatie. Er wordt nooit rechtstreeks naar main geschreven.

## Eenmalig na akkoord op fase 1
1. GitHub → spellenkast → Settings → Actions → General. Normale Actions moeten toegestaan zijn. De instelling waarmee Actions pull requests mogen aanmaken én goedkeuren hoeft niet ingeschakeld te worden: zonder deze instelling blijft de review handmatig. Geen extra token nodig.
2. Actions → Gratis vertaalvoorstellen → Run workflow (op main). Controleer het taakoverzicht en het reviewvoorstel. Bij een waarschuwing over ontbrekende PR-rechten staat daar de link om het voorstel te openen. Als er geen nieuwe tekst is, komt er geen voorstel.
3. Bij een open vertaal-PR wacht de volgende uitvoering. Een nog niet verwerkte voorstelbranch wordt hergebruikt, nooit overschreven. Verwijder de automation/vertalingen-branch na het mergen van de PR (zeker bij squash-merge). Bij een onverwachte PR-fout blijft de branch ook beschikbaar.

## App testen
- Open online je eigen kast. Open daarna de bibliotheek: de volledige catalogus wordt in die sessie pas eenmalig daar opgehaald. Vriendenspellen worden per benodigde ID opgehaald.
- Sluit de app, zet de vliegtuigstand aan en open opnieuw. Na een geslaagde eerste online installatie van de serviceworker kan je de laatste bewaarde eigen kast raadplegen en een spel kiezen. Geen privéfoto's, geen wijzigingen aan cloudgegevens en geen nieuwe leenaanvragen offline. Favorieten blijven voorlopig alleen lokaal.
- In Mijn kast kan je offline bewaren uitschakelen; uitloggen wist de lokale kopie. Offline kan je ook zelf de kopie wissen.
- Test ook een gastlink, vriendengroep, toevoegen/wijzigen van een spel, taalwissel en een opnieuw ingestelde verbinding.
- Automatische tests: `node tests/kern.mjs`, `node tests/opstart.mjs`, `node tests/offline.mjs`, `node tests/vertalingen.mjs`, `python -m unittest discover -s tests -p 'test_*.py'`.
- Optionele browserintegratietest: `python tests/browser_fase1.py` (Playwright en Chromium vereist, met nagebootste Firebase).
