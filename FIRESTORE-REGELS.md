# Firestore-regels voor de meergebruikersversie (map `app/`)

Project: **spellenkast-e8fe4** (Google-account games.jitse.firebase@gmail.com).
**Concept fase 2–4: nog niet actief in Firebase.** Test eerst met de demo-emulator. Publiceer vervolgens de exacte inhoud van firestore.rules in Firebase Console → Firestore → Rules, vóór publicatie van de nieuwe app. De oudere linkmodus blijft standaard werken. Zet ook anonieme authenticatie aan voor stemmen via een gastlink.

Wat ze doen:
- `games`: de gedeelde bibliotheek. Iedereen mag lezen. Ingelogde gebruikers voegen spellen toe.
  Enkel wie het spel toevoegde (of de beheerder) mag het aanpassen; enkel de beheerder verwijdert.
- `kasten/{uid}`: de kast van één gebruiker. De eigenaar kiest link, vrienden of privé;
  enkel de eigenaar wijzigt. Meer dan 25 spellen kan alleen met een document in `premium/{uid}`.
- `kasten/{uid}/prive/...`: uitleeninfo, foto’s en persoonlijke voorkeuren, enkel voor de eigenaar.
- `groepen/{id}/kasten/{uid}`: alleen voor de leden, alleen bij vriendenmodus en zolang de kopie exact overeenkomt met de huidige kast.
- `speelavonden`: stemmen met een tijdelijke link; anonieme deelnemers mogen alleen hun eigen stem schrijven.
- `barcodes`: openbare index, alleen ingelogde eigenaars koppelen spellen uit hun eigen kast.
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
    function account() { return signedIn() && request.auth.token.firebase.sign_in_provider != 'anonymous'; }
    function isOwner(uid) { return account() && request.auth.uid == uid; }
    function isAdmin() {
      return account() && request.auth.token.email == 'games.jitse.firebase@gmail.com'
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
        && d.naam is string && d.naam.size() <= 60
        && d.get('zichtbaarheid','link') in ['link','vrienden','prive'];
    }

    // Gedeelde bibliotheek
    match /games/{gameId} {
      allow read: if true;
      allow create: if (isAdmin() && validGame(request.resource.data))
        || (account() && userGame(request.resource.data) && gameId == 'g'+string(request.resource.data.nr) && request.resource.data.door == request.auth.uid);
      allow update: if isAdmin()
        || (account() && resource.data.door == request.auth.uid
            && request.resource.data.door == resource.data.door && request.resource.data.nr == resource.data.nr
            && userGame(request.resource.data));
      allow delete: if isAdmin();
    }

    // Foutmeldingen en voorstellen
    match /meldingen/{id} {
      allow create: if account() && request.resource.data.door == request.auth.uid
        && request.resource.data.tekst is string && request.resource.data.tekst.size() <= 500;
      allow read, delete: if isAdmin();
    }

    function validPrefs(d) {
      return d.keys().hasOnly(['fav','played','wish'])
        && d.get('fav',[]) is list && d.get('fav',[]).size() <= 2000
        && d.get('played',[]) is list && d.get('played',[]).size() <= 2000
        && d.get('wish',[]) is list && d.get('wish',[]).size() <= 2000;
    }
    // Kast van een gebruiker
    match /kasten/{uid} {
      allow get: if isOwner(uid) || isAdmin() || resource.data.get('zichtbaarheid','link') == 'link';
      allow list: if isAdmin(); // de lijst van alle kasten opvragen niet
      allow create, update: if isOwner(uid) && validKast(request.resource.data, uid);
      allow delete: if isOwner(uid);
      match /prive/{entry} {
        allow read, delete: if isOwner(uid);
        allow create, update: if isOwner(uid) && (entry != 'voorkeuren' || validPrefs(request.resource.data));
      }
    }

    function groupMember(gid,uid) {
      return account() && uid in get(/databases/$(database)/documents/groepen/$(gid)).data.leden;
    }
    function friendShelf(gid,uid,d) {
      let k = get(/databases/$(database)/documents/kasten/$(uid)).data;
      return groupMember(gid,uid) && k.get('zichtbaarheid','link') == 'vrienden'
        && d.keys().hasOnly(['naam','spellen','weg']) && d.naam == k.naam
        && d.spellen == k.spellen && d.weg == k.get('weg',[]);
    }
    // Afzonderlijke, minimaal gedeelde kopie. Verouderde kopieën zijn niet leesbaar.
    match /groepen/{gid}/kasten/{uid} {
      allow get: if groupMember(gid,request.auth.uid) && friendShelf(gid,uid,resource.data);
      allow list: if false;
      allow create, update: if isOwner(uid) && friendShelf(gid,uid,request.resource.data);
      allow delete: if isOwner(uid) || isAdmin();
    }

    // Vriendengroepen
    match /groepen/{gid} {
      allow get: if account();
      allow list: if account() && request.auth.uid in resource.data.leden;
      allow create: if account() && isPremium(request.auth.uid) && gid.size() >= 16
        && request.resource.data.maker == request.auth.uid
        && request.resource.data.leden == [request.auth.uid]
        && request.resource.data.naam is string && request.resource.data.naam.size() > 0
        && request.resource.data.naam.size() <= 40;
      allow update: if account() && request.resource.data.leden.size() <= 30 && (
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
      allow delete: if account() && resource.data.maker == request.auth.uid;
    }

    // Leenaanvragen binnen een groep
    match /leningen/{id} {
      allow read: if account()
        && (resource.data.eigenaar == request.auth.uid || resource.data.lener == request.auth.uid);
      allow create: if account() && request.resource.data.lener == request.auth.uid
        && request.resource.data.eigenaar != request.auth.uid
        && request.resource.data.status == 'gevraagd'
        && request.resource.data.keys().hasOnly(['groep','nr','eigenaar','eigenaarNaam','lener','lenerNaam','status','t'])
        && request.resource.data.nr is int
        && groupMember(request.resource.data.groep,request.auth.uid)
        && groupMember(request.resource.data.groep,request.resource.data.eigenaar)
        && request.resource.data.nr in get(/databases/$(database)/documents/kasten/$(request.resource.data.eigenaar)).data.spellen
        && !(request.resource.data.nr in get(/databases/$(database)/documents/kasten/$(request.resource.data.eigenaar)).data.get('weg',[]))
        && get(/databases/$(database)/documents/kasten/$(request.resource.data.eigenaar)).data.get('zichtbaarheid','link') != 'prive'
        && kort(request.resource.data,'eigenaarNaam',60) && kort(request.resource.data,'lenerNaam',60);
      allow update: if account()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 't2', 'tot'])
        && kort(request.resource.data,'tot',10)
        && ((resource.data.eigenaar == request.auth.uid
              && ((resource.data.status == 'gevraagd' && request.resource.data.status in ['ja','nee'])
                  || (resource.data.status == 'ja' && request.resource.data.status == 'terug')))
          || (resource.data.lener == request.auth.uid && resource.data.status == 'gevraagd'
              && request.resource.data.status == 'geannuleerd'));
    }

    function room(sid) {
      return get(/databases/$(database)/documents/speelavonden/$(sid)).data;
    }
    function roomOwner(sid) { return account() && room(sid).eigenaar == request.auth.uid; }
    function activeRoom(sid) {
      return room(sid).status == 'open' && request.time < room(sid).vervalt;
    }
    function candidate(d,i) { return d.size() <= i || (d[i] is int && d[i] > 0); }
    match /speelavonden/{sid} {
      allow get: if request.time < resource.data.vervalt || (account() && resource.data.eigenaar == request.auth.uid);
      allow list: if account() && resource.data.eigenaar == request.auth.uid;
      allow create: if account() && sid.matches('^[a-f0-9]{32}$')
        && request.resource.data.keys().hasOnly(['eigenaar','kandidaten','status','vervalt','aangemaakt'])
        && request.resource.data.eigenaar == request.auth.uid
        && request.resource.data.status == 'open'
        && request.resource.data.kandidaten is list
        && request.resource.data.kandidaten.size() >= 2 && request.resource.data.kandidaten.size() <= 10
        && request.resource.data.kandidaten.toSet().size() == request.resource.data.kandidaten.size()
        && candidate(request.resource.data.kandidaten,0) && candidate(request.resource.data.kandidaten,1)
        && candidate(request.resource.data.kandidaten,2) && candidate(request.resource.data.kandidaten,3)
        && candidate(request.resource.data.kandidaten,4) && candidate(request.resource.data.kandidaten,5)
        && candidate(request.resource.data.kandidaten,6) && candidate(request.resource.data.kandidaten,7)
        && candidate(request.resource.data.kandidaten,8) && candidate(request.resource.data.kandidaten,9)
        && request.resource.data.vervalt is timestamp
        && request.resource.data.vervalt > request.time
        && request.resource.data.vervalt <= request.time + duration.value(1,'d')
        && request.resource.data.aangemaakt == request.time;
      allow update: if account() && resource.data.eigenaar == request.auth.uid
        && resource.data.status == 'open' && request.time < resource.data.vervalt
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status','winnaar'])
        && request.resource.data.status == 'gesloten'
        && request.resource.data.winnaar in resource.data.kandidaten;
      allow delete: if account() && resource.data.eigenaar == request.auth.uid;
      match /stemmen/{uid} {
        allow get: if signedIn() && (request.auth.uid == uid || roomOwner(sid));
        allow list: if roomOwner(sid);
        allow create, update: if signedIn() && request.auth.uid == uid && activeRoom(sid)
          && request.resource.data.keys().hasOnly(['nr','t'])
          && request.resource.data.nr in room(sid).kandidaten && request.resource.data.t == request.time;
        allow delete: if roomOwner(sid) || (signedIn() && request.auth.uid == uid && activeRoom(sid));
      }
    }

    function gameExists(nr) {
      let gameId = 'g' + string(nr);
      return exists(/databases/$(database)/documents/games/$(gameId))
        && get(/databases/$(database)/documents/games/$(gameId)).data.nr == nr;
    }
    function gtinOk(c) {
      return c.matches('^[0-9]{14}$') && c != '00000000000000'
        && (3*int(c[0])+int(c[1])+3*int(c[2])+int(c[3])+3*int(c[4])+int(c[5])
            +3*int(c[6])+int(c[7])+3*int(c[8])+int(c[9])+3*int(c[10])+int(c[11])
            +3*int(c[12])+int(c[13])) % 10 == 0;
    }
    // Barcode-index: geen externe API, geen overschrijven door andere gebruikers.
    match /barcodes/{code} {
      allow get: if true;
      allow list: if false;
      allow create: if account() && gtinOk(code)
        && request.resource.data.keys().hasOnly(['nr','door','t'])
        && request.resource.data.door == request.auth.uid && request.resource.data.nr is int
        && gameExists(request.resource.data.nr)
        && request.resource.data.nr in get(/databases/$(database)/documents/kasten/$(request.auth.uid)).data.spellen
        && request.resource.data.t == request.time;
      allow update, delete: if isAdmin();
    }

    // Volledige versie
    match /premium/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow write: if isAdmin();
    }
  }
}
```
