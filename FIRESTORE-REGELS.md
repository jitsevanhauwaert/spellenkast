# Firestore-regels voor de meergebruikersversie (map `app/`)

Project: **spellenkast-e8fe4** (Google-account games.jitse.firebase@gmail.com).
Deze regels staan in de Firebase-console → Firestore → Rules. Pas je ze aan, zet dan hier ook de nieuwe versie.

Wat ze doen:
- `games`: de gedeelde bibliotheek. Iedereen mag lezen. Ingelogde gebruikers voegen spellen toe.
  Enkel wie het spel toevoegde (of de beheerder) mag het aanpassen; enkel de beheerder verwijdert.
- `kasten/{uid}`: de kast van één gebruiker. Iedereen mag lezen (nodig voor de QR-code),
  enkel de eigenaar wijzigt. Meer dan 25 spellen kan alleen met een document in `premium/{uid}`.
- `kasten/{uid}/prive/...`: uitgeleend en foto's, enkel voor de eigenaar.
- `premium/{uid}`: volledige versie; enkel de beheerder (later de betaalserver) schrijft dit.
- `groepen/{id}`: vriendengroep. Het id is lang en willekeurig: wie het kent (via de uitnodigingslink),
  mag de groep zien en lid worden. Enkel wie de volledige versie heeft, mag een groep maken.
  De maker beheert de leden; elk lid kan zelf vertrekken.
- `leningen/{id}`: leenaanvraag binnen een groep. Enkel de lener en de eigenaar zien ze.
  De lener vraagt (status `gevraagd`) of annuleert; de eigenaar antwoordt `ja` (eventueel met
  terugbrengdatum `tot`), `nee` of `terug`.
- Beheerder = ingelogd met games.jitse.firebase@gmail.com.

```
rules_version = '2';

// Spellenkast – beveiligingsregels
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }
    function isOwner(uid) { return signedIn() && request.auth.uid == uid; }
    function isAdmin() {
      return signedIn() && request.auth.token.email == 'games.jitse.firebase@gmail.com'
        && request.auth.token.email_verified == true;
    }
    function isPremium(uid) {
      return exists(/databases/$(database)/documents/premium/$(uid));
    }
    function validGame(d) {
      return d.naam is string && d.naam.size() > 0 && d.naam.size() <= 80
        && d.pmin is int && d.pmax is int && d.pmin >= 1 && d.pmax >= d.pmin && d.pmax <= 99
        && d.tmin is int && d.tmax is int && d.tmin >= 1 && d.tmax >= d.tmin && d.tmax <= 1440
        && d.age is int && d.age >= 0 && d.age <= 21
        && d.beschrijving is string && d.beschrijving.size() <= 1000;
    }
    // Spellen van gewone gebruikers: alleen gekende velden, met maximale lengtes
    function kort(d, k, n) { return !(k in d) || (d[k] is string && d[k].size() <= n); }
    function regel(d, i) { return d.regels.size() <= i || (d.regels[i] is string && d.regels[i].size() <= 400); }
    function regelsOk(d) {
      return !('regels' in d) || (d.regels is list && d.regels.size() <= 12
        && regel(d,0) && regel(d,1) && regel(d,2) && regel(d,3) && regel(d,4) && regel(d,5)
        && regel(d,6) && regel(d,7) && regel(d,8) && regel(d,9) && regel(d,10) && regel(d,11));
    }
    function userGame(d) {
      return validGame(d) && d.nr is int
        && d.keys().hasOnly(['nr','naam','speltype','pmin','pmax','tmin','tmax','age','thema','soort',
             'mechanismen','beschrijving','regels','w','vibe','coop','teams','uitbreidingVan',
             'spelers','tijd','leeftijd','door','t'])
        && kort(d,'speltype',40) && kort(d,'thema',80) && kort(d,'soort',60) && kort(d,'mechanismen',200)
        && kort(d,'spelers',20) && kort(d,'tijd',20) && kort(d,'leeftijd',20) && kort(d,'vibe',20)
        && regelsOk(d);
    }
    function validKast(d, uid) {
      return d.spellen is list && d.spellen.size() <= 2000
        && (d.spellen.size() <= 25 || isPremium(uid))
        && d.naam is string && d.naam.size() <= 60;
    }

    // Gedeelde bibliotheek
    match /games/{gameId} {
      allow read: if true;
      allow create: if (isAdmin() && validGame(request.resource.data))
        || (signedIn() && userGame(request.resource.data) && request.resource.data.door == request.auth.uid);
      allow update: if isAdmin()
        || (signedIn() && resource.data.door == request.auth.uid
            && request.resource.data.door == resource.data.door
            && userGame(request.resource.data));
      allow delete: if isAdmin();
    }

    // Foutmeldingen en voorstellen
    match /meldingen/{id} {
      allow create: if signedIn() && request.resource.data.door == request.auth.uid
        && request.resource.data.tekst is string && request.resource.data.tekst.size() <= 500;
      allow read, delete: if isAdmin();
    }

    // Kast van een gebruiker
    match /kasten/{uid} {
      allow get: if true;      // één kast openen (QR-code, vrienden) mag
      allow list: if isAdmin(); // de lijst van alle kasten opvragen niet
      allow create, update: if isOwner(uid) && validKast(request.resource.data, uid);
      allow delete: if isOwner(uid);
      match /prive/{doc=**} {
        allow read, write: if isOwner(uid);
      }
    }

    // Vriendengroepen
    match /groepen/{gid} {
      allow get: if signedIn();
      allow list: if signedIn() && request.auth.uid in resource.data.leden;
      allow create: if signedIn() && isPremium(request.auth.uid) && gid.size() >= 16
        && request.resource.data.maker == request.auth.uid
        && request.resource.data.leden == [request.auth.uid]
        && request.resource.data.naam is string && request.resource.data.naam.size() > 0
        && request.resource.data.naam.size() <= 40;
      allow update: if signedIn() && request.resource.data.leden.size() <= 30 && (
        // de maker beheert naam en leden
        (resource.data.maker == request.auth.uid && request.resource.data.maker == resource.data.maker
          && request.resource.data.naam is string && request.resource.data.naam.size() <= 40)
        // lid worden via de uitnodigingslink
        || (!(request.auth.uid in resource.data.leden)
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['leden', 'namen'])
          && request.resource.data.namen.diff(resource.data.namen).affectedKeys().hasOnly([request.auth.uid])
          && request.resource.data.leden.toSet() == resource.data.leden.toSet().union([request.auth.uid].toSet()))
        // zelf vertrekken
        || ((request.auth.uid in resource.data.leden)
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['leden', 'namen'])
          && request.resource.data.namen.diff(resource.data.namen).affectedKeys().hasOnly([request.auth.uid])
          && request.resource.data.leden.toSet() == resource.data.leden.toSet().difference([request.auth.uid].toSet()))
      );
      allow delete: if signedIn() && resource.data.maker == request.auth.uid;
    }

    // Leenaanvragen binnen een groep
    match /leningen/{id} {
      allow read: if signedIn()
        && (resource.data.eigenaar == request.auth.uid || resource.data.lener == request.auth.uid);
      allow create: if signedIn()
        && request.resource.data.lener == request.auth.uid
        && request.resource.data.eigenaar != request.auth.uid
        && request.resource.data.status == 'gevraagd'
        && request.auth.uid in get(/databases/$(database)/documents/groepen/$(request.resource.data.groep)).data.leden
        && request.resource.data.eigenaar in get(/databases/$(database)/documents/groepen/$(request.resource.data.groep)).data.leden;
      allow update: if signedIn()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 't2', 'tot'])
        && ((resource.data.eigenaar == request.auth.uid && request.resource.data.status in ['ja', 'nee', 'terug'])
          || (resource.data.lener == request.auth.uid && resource.data.status == 'gevraagd'
              && request.resource.data.status == 'geannuleerd'));
    }

    // Volledige versie
    match /premium/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow write: if isAdmin();
    }
  }
}
```
