# Firestore-regels voor de meergebruikersversie (map `app/`)

Project: **spellenkast-e8fe4** (Google-account games.jitse.firebase@gmail.com).
Deze regels staan in de Firebase-console → Firestore → Rules. Pas je ze aan, zet dan hier ook de nieuwe versie.

Wat ze doen:
- `games`: de gedeelde bibliotheek. Iedereen mag lezen. Ingelogde gebruikers voegen spellen toe.
  Enkel wie het spel toevoegde (of de beheerder) mag het aanpassen; enkel de beheerder verwijdert.
- `kasten/{uid}`: de kast van één gebruiker. Iedereen mag lezen (nodig voor de QR-code),
  enkel de eigenaar wijzigt. Meer dan 15 spellen kan alleen met een document in `premium/{uid}`.
- `kasten/{uid}/prive/...`: uitgeleend en foto's, enkel voor de eigenaar.
- `premium/{uid}`: volledige versie; enkel de beheerder (later de betaalserver) schrijft dit.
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
    function validKast(d, uid) {
      return d.spellen is list && d.spellen.size() <= 2000
        && (d.spellen.size() <= 15 || isPremium(uid))
        && d.naam is string && d.naam.size() <= 60;
    }

    // Gedeelde bibliotheek
    match /games/{gameId} {
      allow read: if true;
      allow create: if signedIn() && validGame(request.resource.data)
        && request.resource.data.door == request.auth.uid;
      allow update: if isAdmin()
        || (signedIn() && resource.data.door == request.auth.uid
            && request.resource.data.door == resource.data.door
            && validGame(request.resource.data));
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
      allow read: if true;
      allow create, update: if isOwner(uid) && validKast(request.resource.data, uid);
      allow delete: if isOwner(uid);
      match /prive/{doc=**} {
        allow read, write: if isOwner(uid);
      }
    }

    // Volledige versie
    match /premium/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow write: if isAdmin();
    }
  }
}
```
