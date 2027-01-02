/* Talen: Nederlands (zoals geschreven), Engels en Frans.
   De app is in het Nederlands gebouwd. Dit bestand vertaalt elke schermtekst op het moment dat hij
   verschijnt: vaste zinnen via de tabel W, zinnen met getallen of namen via de patronen P.
   Spelbeschrijvingen, spelregels, thema's, soorten en mechanismen worden afzonderlijk vertaald via data/vertalingen.json.
   Taal: eigen keuze (pk_lang) of anders de taal van de gsm. Nieuwe tekst in de app? Voeg hem hier toe. */
(function(){
const store={get(){try{return localStorage.getItem('pk_lang')}catch(e){return null}},set(v){try{localStorage.setItem('pk_lang',v)}catch(e){}}};
const nav=(navigator.language||'en').slice(0,2).toLowerCase();
const gekozen=store.get();
const LANG=['nl','fr','en'].includes(gekozen)?gekozen:(['nl','fr','en'].includes(nav)?nav:'en');
window.LANG=LANG;document.documentElement.lang=LANG;
window.setLang=v=>{store.set(v);location.reload()};
window.langPicker=()=>`<label class="adm-name">Taal · Language · Langue<select id="langsel" class="langsel">${[['nl','Nederlands'],['en','English'],['fr','Français']].map(([k,l])=>`<option value="${k}"${k===LANG?' selected':''}>${l}</option>`).join('')}</select></label>`;
document.addEventListener('change',e=>{if(e.target.id==='langsel')window.setLang(e.target.value)});
window.tr=s=>s;
if(LANG==='nl')return;
const E=LANG==='en';

/* [Nederlands, English, Français] */
const W=[
["Beginletter", "First letter", "Première lettre"],
["Alle letters", "All letters", "Toutes les lettres"],
["Toon meer spellen", "Show more games", "Afficher plus de jeux"],
["Er zijn nog niet-gesynchroniseerde voorkeuren. Toch uitloggen?","Some preferences have not synced yet. Sign out anyway?","Certaines préférences ne sont pas encore synchronisées. Se déconnecter quand même ?"],
["Oude voorkeuren van dit toestel importeren","Import old preferences from this device","Importer les anciennes préférences de cet appareil"],
["Oude voorkeuren aan dit account toevoegen?","Add old preferences to this account?","Ajouter les anciennes préférences à ce compte ?"],
["Welkom bij Shelf & Share!","Welcome to Shelf & Share!","Bienvenue dans Shelf & Share !"],
["Voeg je eerste spellen toe. Kies daarna samen wat jullie spelen en deel je kast met vrienden.","Add your first games. Then choose what to play together and share your shelf with friends.","Ajoute tes premiers jeux. Choisissez ensuite ensemble et partage ton armoire avec tes amis."],
["Voeg je eerste spel toe","Add your first game","Ajoute ton premier jeu"],
["Deze kast is nog leeg.","This shelf is empty.","Cette armoire est encore vide."],
["Feedback geven","Send feedback","Donner un avis"],
["Wie mag mijn kast zien?", "Who can see my shelf?", "Qui peut voir mon armoire ?"],
["Iedereen met de link of QR-code", "Anyone with the link or QR code", "Toute personne disposant du lien ou du code QR"],
["Alleen mijn vriendengroepen", "Only my friends groups", "Mes groupes d’amis uniquement"],
["Alleen ik", "Only me", "Moi uniquement"],
["Zichtbaarheid bewaard.", "Visibility saved.", "Visibilité enregistrée."],
["Zichtbaarheid bewaard; delen met vrienden wordt opnieuw geprobeerd.", "Visibility saved; sharing with friends will be retried.", "Visibilité enregistrée ; le partage avec les amis sera réessayé."],
["Zichtbaarheid bewaren lukte niet.", "Could not save visibility.", "Impossible d’enregistrer la visibilité."],
["Je kast is bewaard. Delen met vrienden lukte nog niet.", "Your shelf was saved. Sharing with friends has not succeeded yet.", "Ton armoire a été enregistrée. Le partage avec les amis n’a pas encore réussi."],
["Deze kast is niet openbaar.", "This shelf is not public.", "Cette armoire n’est pas publique."],
["Vraag de eigenaar om toegang.", "Ask the owner for access.", "Demande l’accès au propriétaire."],
["Synchronisatie lukte niet. Je wijzigingen blijven lokaal bewaard.", "Sync failed. Your changes are saved on this device.", "Échec de la synchronisation. Tes modifications restent enregistrées sur cet appareil."],
["Voorkeuren worden gesynchroniseerd…", "Syncing preferences…", "Synchronisation des préférences…"],
["Voorkeuren gesynchroniseerd", "Preferences synced", "Préférences synchronisées"],
["Voorkeuren lokaal bewaard. Synchronisatie volgt bij verbinding.", "Preferences saved locally. Sync will resume when connected.", "Préférences enregistrées localement. La synchronisation reprendra à la connexion."],
["Samen stemmen", "Vote together", "Voter ensemble"],
["Samen een spel kiezen", "Choose a game together", "Choisir un jeu ensemble"],
["Kies twee tot tien spellen voor je stemronde.", "Choose two to ten games for your vote.", "Choisis de deux à dix jeux pour le vote."],
["Start stemronde", "Start voting", "Lancer le vote"],
["Je hebt minstens twee beschikbare spellen nodig.", "You need at least two available games.", "Il te faut au moins deux jeux disponibles."],
["Stemronde maken lukte niet. Probeer opnieuw.", "Could not create the vote. Try again.", "Impossible de créer le vote. Réessaie."],
["Deze stemlink klopt niet.", "This voting link is invalid.", "Ce lien de vote est invalide."],
["Deze stemronde is niet meer beschikbaar.", "This vote is no longer available.", "Ce vote n’est plus disponible."],
["Deze stemronde is afgelopen.", "This vote has ended.", "Ce vote est terminé."],
["Stemmen als gast is niet beschikbaar.", "Guest voting is not available.", "Le vote en tant qu’invité n’est pas disponible."],
["Probeer opnieuw of log in met je Google-account.", "Try again or sign in with your Google account.", "Réessaie ou connecte-toi avec ton compte Google."],
["Naar Shelf & Share", "Back to Shelf & Share", "Retour à Shelf & Share"],
["Kies je favoriete spel. Je kunt je stem wijzigen tot de stemming gesloten is.", "Pick your favourite game. You can change your vote until voting closes.", "Choisis ton jeu préféré. Tu peux modifier ton vote jusqu’à la clôture."],
["Deel deze stemlink", "Share this voting link", "Partage ce lien de vote"],
["Link kopiëren", "Copy link", "Copier le lien"],
["QR-code voor de stemronde", "QR code for the vote", "Code QR du vote"],
["Stemmen afsluiten", "Close voting", "Clôturer le vote"],
["Stemmen laden lukte niet.", "Could not load votes.", "Impossible de charger les votes."],
["Stemmen lukte niet. Probeer opnieuw.", "Could not vote. Try again.", "Impossible de voter. Réessaie."],
["Gelijkspel! Kies het winnende spel.", "It’s a tie! Choose the winning game.", "Égalité ! Choisis le jeu gagnant."],
["Dit wordt het spel!", "This is the winning game!", "Voici le jeu gagnant !"],
["Je stem is opgeslagen.", "Your vote is saved.", "Ton vote est enregistré."],
["Link gekopieerd.", "Link copied.", "Lien copié."],
["Kopieer de link hierboven.", "Copy the link above.", "Copie le lien ci-dessus."],
["Afsluiten lukte niet. Probeer opnieuw.", "Could not close the vote. Try again.", "Impossible de clôturer le vote. Réessaie."],
["Stemronde verwijderen", "Delete vote", "Supprimer le vote"],
["Stemronde definitief verwijderen?", "Permanently delete this vote?", "Supprimer définitivement ce vote ?"],
["Onbekend spel", "Unknown game", "Jeu inconnu"],
["Geen beschikbare spellen.", "No available games.", "Aucun jeu disponible."],
["stemmen", "votes", "votes"],
["Barcode scannen", "Scan barcode", "Scanner le code-barres"],
["Scan de barcode op de speldoos of vul de cijfers in.", "Scan the barcode on the game box or enter its digits.", "Scanne le code-barres de la boîte ou saisis les chiffres."],
["Barcode", "Barcode", "Code-barres"],
["Spel zoeken", "Find game", "Rechercher un jeu"],
["Camera openen", "Open camera", "Ouvrir la caméra"],
["Automatisch scannen wordt niet ondersteund op dit toestel. Vul de cijfers in.", "Scanning is not supported on this device. Enter the digits instead.", "Le scan n’est pas pris en charge sur cet appareil. Saisis les chiffres."],
["Camera kon niet geopend worden. Vul de cijfers in.", "Could not open the camera. Enter the digits instead.", "Impossible d’ouvrir la caméra. Saisis les chiffres."],
["Ongeldige barcode. Controleer de cijfers.", "Invalid barcode. Check the digits.", "Code-barres invalide. Vérifie les chiffres."],
["Spel gevonden", "Game found", "Jeu trouvé"],
["Spel bekijken", "View game", "Voir le jeu"],
["Zoeken lukte niet. Probeer opnieuw.", "Search failed. Try again.", "Échec de la recherche. Réessaie."],
["Barcode nog niet bekend", "Barcode not known yet", "Code-barres inconnu"],
["Koppel de code aan een bestaand spel of voeg een nieuw spel toe.", "Link the code to an existing game or add a new game.", "Associe le code à un jeu existant ou ajoute un jeu."],
["Koppelen", "Link", "Associer"],
["Barcode gekoppeld.", "Barcode linked.", "Code-barres associé."],
["Koppelen lukte niet. Probeer opnieuw.", "Could not link the barcode. Try again.", "Impossible d’associer le code-barres. Réessaie."],
["Het spel is toegevoegd, maar de barcode kon niet gekoppeld worden.", "The game was added, but the barcode could not be linked.", "Le jeu a été ajouté, mais le code-barres n’a pas pu être associé."],
["Verlanglijstje", "Wishlist", "Liste de souhaits"],
["Verlanglijst", "Wishlist", "Liste de souhaits"],
["Op verlanglijst", "On wishlist", "Sur la liste de souhaits"],
["Op verlanglijst zetten", "Add to wishlist", "Ajouter aux souhaits"],
["Spellen zoeken in de bibliotheek", "Find games in the library", "Rechercher dans la bibliothèque"],
["Je verlanglijst is nog leeg.", "Your wishlist is empty.", "Ta liste de souhaits est vide."],
["Verlanglijst laden lukte niet. Probeer opnieuw.", "Could not load the wishlist. Try again.", "Impossible de charger la liste de souhaits. Réessaie."],
["Aanraders voor jou", "Recommended for you", "Recommandations pour toi"],
["Past bij je favorieten", "Matches your favourites", "Correspond à tes favoris"],
["Beschikbaar in je kast", "Available on your shelf", "Disponible dans ton armoire"],
["Een deel van deze spelinformatie is automatisch vertaald.","Some of this game information is machine-translated.","Une partie de ces informations a été traduite automatiquement."],
["Bewaar mijn spellenkast voor offline gebruik","Save my shelf for offline use","Enregistrer mon armoire pour une utilisation hors ligne"],
["Offline · alleen bekijken", "Offline · view only", "Hors ligne · consultation uniquement"],
["Je ziet je laatst bewaarde spellenkast. Wijzigingen en lenen zijn pas mogelijk met internet.", "You are viewing your last saved shelf. Changes and borrowing require internet access.", "Tu consultes ta dernière armoire enregistrée. Les modifications et les prêts nécessitent Internet."],
["Opnieuw verbinden", "Reconnect", "Se reconnecter"],
["Lokale kopie wissen", "Clear local copy", "Effacer la copie locale"],
["Geen verbinding", "No connection", "Pas de connexion"],
["Je kunt nog een spel kiezen. Opslaan en lenen vereisen internet.", "You can still choose a game. Saving and borrowing require internet access.", "Tu peux encore choisir un jeu. Enregistrer et emprunter nécessitent Internet."],
["Geen verbinding. Controleer je internet en probeer opnieuw.", "No connection. Check your internet and try again.", "Pas de connexion. Vérifie ta connexion Internet et réessaie."],
["Je hebt geen toegang. Log opnieuw in of controleer je rechten.", "Access denied. Sign in again or check your permissions.", "Accès refusé. Reconnecte-toi ou vérifie tes autorisations."],
["De dienst is tijdelijk te druk. Probeer het later opnieuw.", "The service is temporarily busy. Try again later.", "Le service est temporairement surchargé. Réessaie plus tard."],
["Laden lukte niet. Probeer opnieuw.", "Could not load. Try again.", "Échec du chargement. Réessaie."],
["Bekijk bewaarde kast", "View saved shelf", "Consulter l’armoire enregistrée"],
["Het laden duurt langer dan verwacht.", "Loading is taking longer than expected.", "Le chargement prend plus de temps que prévu."],
["Een onderdeel kon niet geladen worden. Herlaad de app.", "A component could not load. Reload the app.", "Un composant n’a pas pu être chargé. Recharge l’application."],
["QR-code laden lukte niet. Probeer opnieuw.", "Could not load the QR code. Try again.", "Impossible de charger le code QR. Réessaie."],
["Je bewerkt de oorspronkelijke spelgegevens.","You are editing the original game details.","Tu modifies les données originales du jeu."],
["Info over","Info about","Infos sur"],
// algemeen en tabs
["Help me kiezen","Help me choose","Aide-moi à choisir"],["Alle spellen","All games","Tous les jeux"],["Vrienden","Friends","Amis"],["Mijn kast","My shelf","Mon armoire"],
["Sluiten","Close","Fermer"],["Annuleren","Cancel","Annuler"],["Opslaan","Save","Enregistrer"],["Opslaan…","Saving…","Enregistrement…"],["Verwijderen","Remove","Supprimer"],
["Opnieuw","Try again","Réessayer"],["Oké","OK","OK"],["Nee","No","Non"],["Ja","Yes","Oui"],["Terug","Returned","Rendu"],["Toevoegen","Add","Ajouter"],["Maken","Create","Créer"],
["Bezig…","Working…","En cours…"],["Laden…","Loading…","Chargement…"],["Even laden…","Loading…","Chargement…"],["Kopiëren","Copy","Copier"],["Delen","Share","Partager"],
["Zeker? Tik nog eens","Sure? Tap again","Sûr ? Appuie encore"],["Uitloggen","Log out","Se déconnecter"],["Ingelogd als","Signed in as","Connecté en tant que"],
["Account verwijderen","Delete account","Supprimer le compte"],["Definitief verwijderen","Delete permanently","Supprimer définitivement"],["Privacy","Privacy","Confidentialité"],
["Je kast, je uitleenlijst, je foto's en je plaats in vriendengroepen worden definitief gewist. Spellen die je aan de gedeelde bibliotheek toevoegde, blijven daar staan, zonder je naam. Dit kan je niet ongedaan maken.","Your shelf, your lending list, your photos and your place in friends groups will be permanently erased. Games you added to the shared library stay there, without your name. This cannot be undone.","Ton armoire, ta liste de prêts, tes photos et ta place dans les groupes d'amis seront définitivement effacées. Les jeux que tu as ajoutés à la bibliothèque partagée y restent, sans ton nom. C'est irréversible."],
["Bezig met verwijderen…","Deleting…","Suppression…"],["Verwijderen lukte niet. Probeer het opnieuw.","Deleting failed. Please try again.","La suppression a échoué. Réessaie."],["Filters","Filters","Filtres"],["Filters wissen","Clear filters","Effacer les filtres"],
["Verras me","Surprise me","Surprends-moi"],["Verras me met een willekeurig spel","Surprise me with a random game","Surprends-moi avec un jeu au hasard"],
["alle","all","tous"],["minuten","minutes","minutes"],["spelers","players","joueurs"],["leeftijd","age","âge"],
// inlogscherm
["Je spellenkast, altijd bij","Your game shelf, always with you","Ton armoire à jeux, toujours avec toi"],
["Je eigen spellenkast","Your own game shelf","Ta propre armoire à jeux"],
["Zet je gezelschapsspellen in je eigen kast en laat bezoekers via een QR-code kiezen wat jullie spelen.","Put your board games on your own shelf and let visitors pick what to play with a QR code.","Range tes jeux de société dans ton armoire et laisse tes invités choisir quoi jouer grâce à un QR code."],
["Spellen uit de gedeelde bibliotheek met één tik toevoegen","Add games from the shared library with one tap","Ajoute des jeux de la bibliothèque partagée en un geste"],
["\"Help me kiezen\" met vragen voor je bezoekers","\"Help me choose\" with questions for your visitors","« Aide-moi à choisir » avec des questions pour tes invités"],
["Bijhouden wat je uitleende","Keep track of what you lent out","Note ce que tu as prêté"],["Inloggen met Google","Sign in with Google","Se connecter avec Google"],
["Je bent uitgenodigd in een vriendengroep. Log in om mee te doen.","You've been invited to a friends group. Sign in to join.","Tu es invité dans un groupe d'amis. Connecte-toi pour participer."],
["Je browser blokkeerde het inlogvenster. Sta pop-ups toe en probeer opnieuw.","Your browser blocked the sign-in window. Allow pop-ups and try again.","Ton navigateur a bloqué la fenêtre de connexion. Autorise les pop-ups et réessaie."],
["Inloggen lukte niet. Probeer het opnieuw.","Signing in failed. Please try again.","La connexion a échoué. Réessaie."],
["Je kast wordt geladen…","Loading your shelf…","Chargement de ton armoire…"],["Laden lukte niet","Loading failed","Le chargement a échoué"],
["Controleer je internet en probeer opnieuw.","Check your internet connection and try again.","Vérifie ta connexion et réessaie."],
["Deze kast bestaat niet (meer)","This shelf doesn't exist (anymore)","Cette armoire n'existe pas (plus)"],["Vraag de eigenaar om een nieuwe QR-code.","Ask the owner for a new QR code.","Demande un nouveau QR code au propriétaire."],
// help me kiezen
["Met hoeveel spelen jullie?","How many players?","Vous êtes combien ?"],["Tel jezelf ook mee.","Count yourself too.","Compte-toi aussi."],["9 of meer","9 or more","9 ou plus"],
["Hoeveel tijd hebben jullie?","How much time do you have?","Combien de temps avez-vous ?"],["Uitleg van de regels niet meegerekend.","Not counting explaining the rules.","Sans compter l'explication des règles."],
["Een kwartiertje","A quarter of an hour","Un quart d'heure"],["snel tussendoor","a quick one","vite fait"],["Een halfuurtje","Half an hour","Une demi-heure"],["een potje of twee","a game or two","une partie ou deux"],
["Een uurtje","An hour","Une heure"],["rustig de tijd","plenty of time","tout notre temps"],["Maakt niet uit","Doesn't matter","Peu importe"],["lang mag ook","long is fine too","long, c'est bien aussi"],
["Wie spelen er mee?","Who's playing?","Qui joue ?"],["De jongste speler telt.","The youngest player counts.","C'est le plus jeune joueur qui compte."],
["Kleine kinderen","Young children","Jeunes enfants"],["jonger dan 8","under 8","moins de 8 ans"],["Kinderen vanaf 8","Children 8 and up","Enfants dès 8 ans"],["Tieners","Teenagers","Ados"],["vanaf 12","12 and up","dès 12 ans"],
["Alleen volwassenen","Adults only","Adultes seulement"],["ook spellen voor 16+","includes 16+ games","jeux 16+ compris"],
["Tegen elkaar of samen?","Against each other or together?","Les uns contre les autres ou ensemble ?"],["Hoe spelen jullie het liefst?","How do you prefer to play?","Comment préférez-vous jouer ?"],
["Ieder voor zich","Every player for themselves","Chacun pour soi"],["wie wint er?","who wins?","qui gagne ?"],["In teams","In teams","En équipes"],["twee ploegen","two teams","deux équipes"],
["Samen tegen het spel","Together against the game","Ensemble contre le jeu"],["winnen of verliezen als groep","win or lose as a group","gagner ou perdre en groupe"],
["Waar hebben jullie zin in?","What are you in the mood for?","De quoi avez-vous envie ?"],["Kies wat het best bij de sfeer past.","Pick what fits the mood best.","Choisis ce qui colle le mieux à l'ambiance."],
["Lachen en gekheid","Laughs and silliness","Rires et folie"],["luid en gezellig","loud and cosy","bruyant et convivial"],["Bluffen en elkaar doorzien","Bluffing and reading people","Bluffer et démasquer"],["wie liegt er?","who's lying?","qui ment ?"],
["Slim plannen en puzzelen","Clever planning and puzzles","Planifier et réfléchir"],["even nadenken","a bit of thinking","un peu de réflexion"],["Iets luchtigs met geluk","Something light with luck","Quelque chose de léger avec de la chance"],
["dobbelen, kaarten, weinig gepieker","dice, cards, little thinking","dés, cartes, peu de prise de tête"],["Woorden, weetjes en raden","Words, trivia and guessing","Mots, culture et devinettes"],["praten en raden","talking and guessing","parler et deviner"],
["Behendigheid en snelheid","Dexterity and speed","Adresse et rapidité"],["snel zijn, rustige hand","be quick, steady hand","rapidité, main sûre"],["Verras ons","Surprise us","Surprends-nous"],["alles mag","anything goes","tout est permis"],
["Hoeveel uitleg mag het spel vragen?","How much explaining is OK?","Combien d'explications ?"],["Hoe snel willen jullie kunnen beginnen?","How quickly do you want to start?","Vous voulez commencer vite ?"],
["Meteen beginnen","Start right away","Commencer tout de suite"],["in twee minuten uitgelegd","explained in two minutes","expliqué en deux minutes"],["Wat uitleg is oké","Some explaining is fine","Un peu d'explications, ça va"],
["vijf tot tien minuten","five to ten minutes","cinq à dix minutes"],["Graag een uitdaging","Bring on a challenge","Un vrai défi"],["we lezen de regels wel","we'll read the rules","on lira les règles"],
["Wat voor spel nemen we uit de kast?","What kind of game do we take off the shelf?","Quel genre de jeu sortons-nous ?"],["Nog even verfijnen.","Let's narrow it down.","Affinons encore un peu."],
["Een bordspel","A board game","Un jeu de plateau"],["met een speelbord of tegels","with a board or tiles","avec plateau ou tuiles"],["Een kaartspel","A card game","Un jeu de cartes"],["klein doosje, snel op tafel","small box, quick to set up","petite boîte, vite installé"],
["Iets met dobbelstenen","Something with dice","Un jeu de dés"],["gooien en invullen","roll and write","lancer et noter"],["Vragen en raden","Questions and guessing","Questions et devinettes"],["praten, quiz, raadsels","talking, quiz, riddles","parler, quiz, énigmes"],
["Mag je elkaar pesten?","Can you be mean to each other?","On peut s'embêter ?"],["Aanvallen, stelen of iemand uitschakelen.","Attacking, stealing or knocking someone out.","Attaquer, voler ou éliminer quelqu'un."],
["Ja, graag","Yes, please","Oui, volontiers"],["gemeen mag","mean is fine","méchant, c'est permis"],["Liever niet","Rather not","Plutôt pas"],["vriendelijk spel","friendly game","jeu gentil"],
["Rustig of luid?","Quiet or loud?","Calme ou bruyant ?"],["Rustig","Quiet","Calme"],["geconcentreerd aan tafel","focused at the table","concentrés à table"],["Luid en druk","Loud and lively","Bruyant et animé"],["roepen en lachen","shouting and laughing","crier et rire"],
["Welk soort spel spreekt je het meest aan?","Which kind of game appeals to you most?","Quel type de jeu te plaît le plus ?"],["De kleur van de kaart in de kast.","The colour of the card on the shelf.","La couleur de la carte dans l'armoire."],
["← Vorige vraag","← Previous question","← Question précédente"],["Toon de beste 10 nu","Show the top 10 now","Montre les 10 meilleurs"],["Ik kijk liever zelf","I'd rather browse myself","Je préfère regarder moi-même"],
["Een greep uit de kast","A peek at the shelf","Un aperçu de l'armoire"],["Dit spel past perfect","This game is a perfect fit","Ce jeu convient parfaitement"],
["Onze drie favorieten staan bovenaan.","Our three favourites are at the top.","Nos trois favoris sont en haut."],["Tik op een spel voor meer uitleg.","Tap a game for more info.","Touche un jeu pour en savoir plus."],
["Beste keuze","Best pick","Meilleur choix"],["Ook een aanrader","Also recommended","Aussi recommandé"],["Of probeer","Or try","Ou essaie"],["Past ook","Also fits","Convient aussi"],["Opnieuw kiezen","Choose again","Choisir à nouveau"],
["Uitbreidingen niet meetellen","Don't count expansions","Ne pas compter les extensions"],["geen spel","no games","aucun jeu"],["Toch even kiezen:","Please choose anyway:","Choisis quand même :"],
["om mee te lachen","for laughs","pour rire"],["bluffen en doorzien","bluffing","bluff"],["slim plannen","clever planning","planification"],["luchtig, met wat geluk","light, with some luck","léger, avec de la chance"],
["woorden en raden","words and guessing","mots et devinettes"],["snel en behendig","quick and nimble","rapide et adroit"],["samen tegen het spel","together against the game","ensemble contre le jeu"],["in teams","in teams","en équipes"],
["snel uitgelegd","quick to explain","vite expliqué"],["wat uitleg nodig","needs some explaining","quelques explications"],["echte uitdaging","a real challenge","un vrai défi"],
// alle spellen
["Zoek een spel of thema","Search a game or theme","Cherche un jeu ou un thème"],["Zoek een spel","Search a game","Cherche un jeu"],["Sorteer op","Sort by","Trier par"],["Sorteer spellen","Sort games","Trier les jeux"],
["Naam A–Z","Name A–Z","Nom A–Z"],["Kortste speelduur","Shortest playing time","Durée la plus courte"],["Langste speelduur","Longest playing time","Durée la plus longue"],["Meeste spelers","Most players","Le plus de joueurs"],["Nieuwste eerste","Newest first","Les plus récents"],
["Spelers","Players","Joueurs"],["Minder spelers","Fewer players","Moins de joueurs"],["Meer spelers","More players","Plus de joueurs"],["Speelduur","Playing time","Durée"],["Soort spel","Type of game","Type de jeu"],["Leeftijd","Age","Âge"],["Extra","Extra","Extra"],
["tot 15 min","up to 15 min","jusqu'à 15 min"],["tot 30 min","up to 30 min","jusqu'à 30 min"],["tot 1 uur","up to 1 hour","jusqu'à 1 heure"],["langer mag","longer is fine","plus long, ok"],
["Vanaf 10","10 and up","Dès 10 ans"],["Tieners en ouder","Teens and older","Ados et plus"],["Enkel volwassenen","Adults only","Adultes seulement"],
["Favorieten","Favourites","Favoris"],["Al gespeeld","Already played","Déjà joué"],["Nog niet gespeeld","Not played yet","Pas encore joué"],["Nu in de kast","On the shelf now","Dans l'armoire"],["Samenwerken","Cooperative","Coopératif"],["Snel uitgelegd","Quick to explain","Vite expliqué"],
["Geen spel past bij al deze filters. Zet er eentje af of wis de filters.","No game matches all these filters. Turn one off or clear the filters.","Aucun jeu ne correspond à ces filtres. Retires-en un ou efface-les."],
["Uitbreiding","Expansion","Extension"],["Uitgeleend","Lent out","Prêté"],["Bewaar als favoriet","Save as favourite","Ajouter aux favoris"],["Favoriet verwijderen","Remove favourite","Retirer des favoris"],["Favoriet","Favourite","Favori"],
// detail
["Markeer als gespeeld","Mark as played","Marquer comme joué"],["Nu uitgeleend","Lent out now","Prêté en ce moment"],["Uitbreidingen bij dit spel","Expansions for this game","Extensions de ce jeu"],
["Tik op een uitbreiding voor de uitleg.","Tap an expansion for details.","Touche une extension pour les détails."],["Spelregels in het kort","Rules in a nutshell","Règles en bref"],
["Thema","Theme","Thème"],["Hoe speel je","How to play","Comment jouer"],["Moeilijkheid","Difficulty","Difficulté"],["Samen","Together","Ensemble"],
["Iedereen speelt samen tegen het spel","Everyone plays together against the game","Tout le monde joue ensemble contre le jeu"],["Wat uitleg nodig","Needs some explaining","Quelques explications"],["Echte uitdaging","A real challenge","Un vrai défi"],
// soorten
["Strategisch","Strategy","Stratégie"],["Denken","Thinking","Réflexion"],["Party","Party","Ambiance"],["Geluk","Luck","Hasard"],["Educatief","Educational","Éducatif"],["Coöperatief","Cooperative","Coopératif"],["Rollen","Roles","Rôles"],["Behendigheid","Dexterity","Adresse"],
["Lachen en chaos","Laughs and chaos","Rires et chaos"],["Nadenken en plannen","Thinking and planning","Réflexion et planification"],["Iets luchtigs","Something light","Quelque chose de léger"],
// mijn kast
["+ Uit de bibliotheek","+ From the library","+ De la bibliothèque"],["+ Nieuw spel","+ New game","+ Nouveau jeu"],["QR-code tonen","Show QR code","Afficher le QR code"],["Zoek in de lijst…","Search the list…","Chercher dans la liste…"],
["Zoek in de beheerlijst","Search your list","Chercher dans ta liste"],["Naam van je kast","Name of your shelf","Nom de ton armoire"],["bv. Kast van Jitse","e.g. Jitse's shelf","p. ex. L'armoire de Jitse"],["Aanpassen","Edit","Modifier"],
["Hele lijst kopiëren als reservekopie","Copy the whole list as a backup","Copier toute la liste en sauvegarde"],["Geen spel gevonden.","No game found.","Aucun jeu trouvé."],
["Bibliotheek","Library","Bibliothèque"],["Alle spellen die gebruikers samen toevoegen. Tik op een spel om het in je kast te zetten.","All games added by users together. Tap a game to put it on your shelf.","Tous les jeux ajoutés par les utilisateurs. Touche un jeu pour le mettre dans ton armoire."],
["Zoek in de bibliotheek","Search the library","Chercher dans la bibliothèque"],["In je kast","On your shelf","Dans ton armoire"],["Niet gevonden. Voeg het toe als nieuw spel.","Not found. Add it as a new game.","Introuvable. Ajoute-le comme nouveau jeu."],
["Staat al in de bibliotheek:","Already in the library:","Déjà dans la bibliothèque :"],
["Spel toevoegen","Add game","Ajouter un jeu"],["Spel aanpassen","Edit game","Modifier le jeu"],["Naam","Name","Nom"],["Uitbreiding van","Expansion of","Extension de"],["Nee, dit is een basisspel","No, this is a base game","Non, c'est un jeu de base"],
["Kies het basisspel als dit een uitbreiding is. Uitbreidingen staan standaard niet tussen de keuzes.","Pick the base game if this is an expansion. Expansions aren't suggested by default.","Choisis le jeu de base s'il s'agit d'une extension. Les extensions ne sont pas proposées par défaut."],
["Soort spel (kleur)","Type of game (colour)","Type de jeu (couleur)"],["Spelers van","Players from","Joueurs de"],["tot","to","à"],["Minuten van","Minutes from","Minutes de"],["Vanaf leeftijd","Minimum age","Âge minimum"],
["Sfeer (voor de vragenlijst)","Mood (for the questions)","Ambiance (pour les questions)"],["Je speelt in teams","Played in teams","Se joue en équipes"],["Soort spel (vrij)","Kind of game (free text)","Genre de jeu (libre)"],
["bv. Kaartspel, Dobbelspel","e.g. Card game, Dice game","p. ex. Jeu de cartes, Jeu de dés"],["bv. Handelen, sets verzamelen","e.g. Trading, set collection","p. ex. Échanges, collection"],["Beschrijving","Description","Description"],
["Aan wie","To whom","À qui"],["Sinds","Since","Depuis"],["leeg = in de kast","empty = on the shelf","vide = dans l'armoire"],["Spelregels in het kort (één stap per regel)","Rules in a nutshell (one step per line)","Règles en bref (une étape par ligne)"],
["Uit mijn kast","Remove from my shelf","Retirer de mon armoire"],["Foto kiezen","Choose photo","Choisir une photo"],["Foto bewerken…","Editing photo…","Retouche de la photo…"],
["Foto klaar. Vergeet niet op Opslaan te tikken.","Photo ready. Don't forget to tap Save.","Photo prête. N'oublie pas d'appuyer sur Enregistrer."],["Uploaden lukte niet. Probeer een andere foto.","That didn't work. Try another photo.","Ça n'a pas marché. Essaie une autre photo."],
["Geef het spel een naam.","Give the game a name.","Donne un nom au jeu."],["Je bent offline. Opslaan lukt pas met internet.","You're offline. Saving needs an internet connection.","Tu es hors ligne. Il faut internet pour enregistrer."],
["Opslaan lukte niet. Probeer het zo meteen opnieuw.","Saving failed. Please try again in a moment.","L'enregistrement a échoué. Réessaie dans un instant."],
["De gratis versie houdt 25 spellen bij. De volledige versie komt eraan.","The free version holds 25 games. The full version is coming soon.","La version gratuite contient 25 jeux. La version complète arrive bientôt."],
["Toevoegen lukte niet. Probeer het opnieuw.","Adding failed. Please try again.","L'ajout a échoué. Réessaie."],["Naam bewaren lukte niet.","Saving the name failed.","Impossible d'enregistrer le nom."],
["Kopiëren lukte niet in deze weergave.","Copying isn't possible here.","Impossible de copier ici."],["De lijst staat op je klembord.","The list is on your clipboard.","La liste est dans ton presse-papiers."],
["Welk spel spelen we?","What shall we play?","À quoi on joue ?"],["Scan de code met je gsm-camera","Scan the code with your phone camera","Scanne le code avec l'appareil photo de ton téléphone"],["QR-code","QR code","QR code"],
["Beheerder","Admin","Administrateur"],["Meldingen bekijken","View reports","Voir les signalements"],["Geen meldingen.","No reports.","Aucun signalement."],["Populaire spellen in de bibliotheek zetten","Add popular games to the library","Ajouter les jeux populaires à la bibliothèque"],
// vrienden
["Vragen voor jou","Requests for you","Demandes pour toi"],["Bij je vrienden","With your friends","Chez tes amis"],["Jouw vragen","Your requests","Tes demandes"],["Je groepen","Your groups","Tes groupes"],["+ Nieuwe groep","+ New group","+ Nouveau groupe"],
["Uitnodigen","Invite","Inviter"],["Leden","Members","Membres"],["Verlaten","Leave","Quitter"],["(maker)","(creator)","(créateur)"],
["Nog geen groep. Maak er een en stuur de uitnodigingslink naar je vrienden. Dan zie je elkaars spellen en vraag je ze te lenen.","No group yet. Create one and send the invite link to your friends. Then you'll see each other's games and can ask to borrow them.","Pas encore de groupe. Crée-en un et envoie le lien d'invitation à tes amis. Vous verrez vos jeux et pourrez les emprunter."],
["Spellen van je vrienden","Your friends' games","Les jeux de tes amis"],["Zoek een spel of vriend","Search a game or friend","Cherche un jeu ou un ami"],["Zoek in de spellen van je vrienden","Search your friends' games","Chercher dans les jeux de tes amis"],
["Vraag te lenen","Ask to borrow","Demander à emprunter"],["Gevraagd","Requested","Demandé"],["Bij jou","With you","Chez toi"],["Geweigerd","Declined","Refusé"],["Teruggebracht","Returned","Rendu"],["Geannuleerd","Cancelled","Annulé"],
["Is terug","It's back","Il est revenu"],["Je vrienden hebben nog geen spellen in hun kast.","Your friends don't have any games on their shelf yet.","Tes amis n'ont pas encore de jeux dans leur armoire."],
["Volledige versie nodig","Full version needed","Version complète nécessaire"],
["Een vriendengroep maken kan met de volledige versie van Shelf & Share. Word je uitgenodigd door een vriend, dan doe je gratis mee.","Creating a friends group needs the full version of Shelf & Share. If a friend invites you, you join for free.","Créer un groupe d'amis nécessite la version complète de Shelf & Share. Si un ami t'invite, tu participes gratuitement."],
["Nieuwe groep","New group","Nouveau groupe"],["Naam van de groep","Group name","Nom du groupe"],["bv. Spelavond vrienden","e.g. Game night friends","p. ex. Soirée jeux entre amis"],["Geef de groep een naam.","Give the group a name.","Donne un nom au groupe."],
["Maken lukte niet. Probeer het opnieuw.","Creating failed. Please try again.","La création a échoué. Réessaie."],["Vrienden uitnodigen","Invite friends","Inviter des amis"],
["Link gekopieerd.","Link copied.","Lien copié."],["Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.","Copying failed. Select the link and copy it yourself.","La copie a échoué. Sélectionne le lien et copie-le toi-même."],
["Nog geen andere leden.","No other members yet.","Pas encore d'autres membres."],["Lid verwijderd.","Member removed.","Membre retiré."],["Uitnodiging","Invitation","Invitation"],["Niet nu","Not now","Pas maintenant"],["Doe mee","Join","Rejoindre"],
["Deze uitnodiging werkt niet (meer).","This invitation doesn't work (anymore).","Cette invitation ne fonctionne pas (plus)."],["Lid worden lukte niet. Probeer het opnieuw.","Joining failed. Please try again.","L'inscription a échoué. Réessaie."],
["Dat lukte niet. Probeer het opnieuw.","That didn't work. Please try again.","Ça n'a pas marché. Réessaie."],["Je vraag is geannuleerd.","Your request was cancelled.","Ta demande a été annulée."],["Geweigerd.","Declined.","Refusé."],
["Laden lukte niet. Controleer je internet.","Loading failed. Check your internet connection.","Le chargement a échoué. Vérifie ta connexion."],["Vriend","Friend","Ami"],
["Enkel mijn spellen","Only my games","Seulement mes jeux"],["Lenen","Borrowing","Prêts"],["Niets uitgeleend en niets geleend.","Nothing lent out or borrowed.","Rien de prêté ni d'emprunté."],
["Tip: in Alle spellen en Help me kiezen kan je ook de spellen van je vrienden meenemen.","Tip: in All games and Help me choose you can include your friends' games too.","Astuce : dans Tous les jeux et Aide-moi à choisir, tu peux inclure les jeux de tes amis."],
["Herinneren","Remind","Rappeler"],["Zonder datum","No date","Sans date"],["Uitlenen","Lend","Prêter"],["Terugbrengen tegen","Return by","À rendre pour le"],["1 dag te laat","1 day late","1 jour de retard"],
// volledige versie / betalen
["Volledige versie","Full version","Version complète"],["De gratis versie houdt 25 spellen bij.","The free version holds 25 games.","La version gratuite contient 25 jeux."],
["Onbeperkt spellen in je kast (gratis: 25)","Unlimited games on your shelf (free: 25)","Jeux illimités dans ton armoire (gratuit : 25)"],
["Vriendengroepen maken en vrienden uitnodigen","Create friends groups and invite friends","Créer des groupes d'amis et inviter des amis"],
["Eenmalig betalen, geen abonnement","Pay once, no subscription","Paiement unique, sans abonnement"],
["Aankoop herstellen","Restore purchase","Restaurer l'achat"],["Kopen","Buy","Acheter"],
["De volledige versie komt binnenkort.","The full version is coming soon.","La version complète arrive bientôt."],
["Kopen kan in de Android-app van Shelf & Share uit de Play Store. Log daar in met hetzelfde Google-account: je volledige versie werkt daarna ook hier.","You can buy it in the Shelf & Share Android app from the Play Store. Sign in there with the same Google account: your full version will then work here too.","L'achat se fait dans l'app Android Shelf & Share du Play Store. Connecte-toi avec le même compte Google : ta version complète fonctionnera ensuite aussi ici."],
["Naar de Play Store","Go to the Play Store","Vers le Play Store"],
["Bedankt! Je hebt nu de volledige versie.","Thank you! You now have the full version.","Merci ! Tu as maintenant la version complète."],
["Deze aankoop hoort al bij een ander account.","This purchase already belongs to another account.","Cet achat appartient déjà à un autre compte."],
["Kopen lukte niet. Je betaalde niets, of je aankoop wordt bij de volgende start hersteld.","Buying failed. You were not charged, or your purchase will be restored on the next start.","L'achat a échoué. Tu n'as rien payé, ou ton achat sera restauré au prochain démarrage."],
["Geen aankoop gevonden op dit Google-account.","No purchase found on this Google account.","Aucun achat trouvé sur ce compte Google."],
["Herstellen lukte niet. Probeer het later opnieuw.","Restoring failed. Please try again later.","La restauration a échoué. Réessaie plus tard."],
["Je hebt de volledige versie al.","You already have the full version.","Tu as déjà la version complète."],
// melden en gebruiksregels
["Fout of ongepaste inhoud melden","Report an error or inappropriate content","Signaler une erreur ou un contenu inapproprié"],
["Wat is er mis met dit spel?","What is wrong with this game?","Qu'est-ce qui ne va pas avec ce jeu ?"],["Melding versturen","Send report","Envoyer le signalement"],
["Bedankt, je melding is doorgestuurd naar de beheerder.","Thanks, your report was sent to the administrator.","Merci, ton signalement a été envoyé à l'administrateur."],
["Versturen lukte niet. Probeer het opnieuw.","Sending failed. Please try again.","L'envoi a échoué. Réessaie."],
["Door in te loggen ga je akkoord met de","By signing in you agree to the","En te connectant, tu acceptes les"],
["gebruiksregels en de privacyverklaring","terms of use and the privacy policy","conditions d'utilisation et la politique de confidentialité"],
];
const D=new Map(W.map(r=>[r[0],E?r[1]:r[2]]));
const tr=s=>D.has(s)?D.get(s):null;
const n=(x,one,more)=>x+' '+(+x===1?one:more);
const G_=E?['game','games']:['jeu','jeux'];
/* Zinnen met getallen of namen. Elk patroon geeft de vertaling terug. */
const P=[
 [/^(\d+) van (\d+) spellen getoond$/,m=>E?`Showing ${m[1]} of ${m[2]} games`:`${m[1]} jeux affichés sur ${m[2]}`],
 [/^(\d+) spellen geselecteerd$/,m=>E?`${m[1]} games selected`:`${m[1]} jeux sélectionnés`],
 [/^Beschikbaar bij (.+)$/,m=>E?`Available from ${m[1]}`:`Disponible chez ${m[1]}`],
 [/^(\d+) spel(?:len)?( · klaar)?$/,m=>n(m[1],...G_)+(m[2]?(E?' · done':' · ok'):'')],
 [/^(\d+) spellen · (.+)$/,m=>n(m[1],...G_)+' · '+m[2]],
 [/^Vraag (\d+) · nog (\d+) spellen over(?: · (.+))?$/,m=>(E?`Question ${m[1]} · ${m[2]} games left`:`Question ${m[1]} · encore ${m[2]} jeux`)+(m[3]?' · '+(T(m[3])):'')],
 [/^Er passen nog (\d+) spellen\. Kies toch één antwoord, dan wordt de lijst korter\.$/,m=>E?`${m[1]} games still fit. Pick one answer anyway to shorten the list.`:`Encore ${m[1]} jeux possibles. Choisis quand même une réponse pour réduire la liste.`],
 [/^Deze (\d+) spellen passen$/,m=>E?`These ${m[1]} games fit`:`Ces ${m[1]} jeux conviennent`],
 [/^Alle (\d+) spellen$/,m=>E?`All ${m[1]} games`:`Les ${m[1]} jeux`],
 [/^(\d+) van de (\d+) spellen passen$/,m=>E?`${m[1]} of ${m[2]} games fit`:`${m[1]} jeux sur ${m[2]} conviennent`],
 [/^Uitbreidingen (verbergen|ook tonen|ook meetellen) \((\d+)\)$/,m=>(E?{verbergen:'Hide expansions','ook tonen':'Show expansions too','ook meetellen':'Count expansions too'}:{verbergen:'Masquer les extensions','ook tonen':'Afficher aussi les extensions','ook meetellen':'Compter aussi les extensions'})[m[1]]+` (${m[2]})`],
 [/^Voor (.+?) (speler|spelers)(?:, (.+))?\.$/,m=>(E?`For ${m[1]} ${m[2]==='speler'?'player':'players'}`:`Pour ${m[1]} ${m[2]==='speler'?'joueur':'joueurs'}`)+(m[3]?', '+(T(m[3].charAt(0).toUpperCase()+m[3].slice(1))||m[3]).toLowerCase():'')+'.'],
 [/^(\d+(?:–\d+)?) spelers$/,m=>m[1]+(E?' players':' joueurs')],[/^(\d+) speler$/,m=>m[1]+(E?' player':' joueur')],
 [/^(\d+) van (\d+) gratis plaatsen gebruikt\.$/,m=>E?`${m[1]} of ${m[2]} free spots used.`:`${m[1]} places gratuites sur ${m[2]} utilisées.`],
 [/^(\d+) spellen in je kast\.$/,m=>E?`${m[1]} games on your shelf.`:`${m[1]} jeux dans ton armoire.`],
 [/^(.+) · (\d+(?:–\d+)?) spelers · (\d+(?:-\d+)?)′$/,m=>`${T(m[1])||m[1]} · ${m[2]} ${E?'players':'joueurs'} · ${m[3]}′`],
 [/^Uitgeleend aan (.+?)(?: · sinds (.+))?$/,m=>(E?'Lent to ':'Prêté à ')+m[1]+(m[2]?(E?' · since ':' · depuis ')+m[2]:'')],
 [/^Nu uitgeleend · sinds (.+)$/,m=>(E?'Lent out now · since ':'Prêté en ce moment · depuis ')+m[1]],
 [/^Ook spellen van vrienden \((\d+)\)$/,m=>(E?"Include friends' games":'Inclure les jeux des amis')+` (${m[1]})`],
 [/^(\d+) dagen te laat$/,m=>E?`${m[1]} days late`:`${m[1]} jours de retard`],
 [/^geleend van (.+)$/,m=>(E?'borrowed from ':'emprunté à ')+m[1]],[/^uitgeleend aan (.+)$/,m=>(E?'lent to ':'prêté à ')+m[1]],
 [/^sinds (.+)$/,m=>(E?'since ':'depuis ')+m[1]],[/^terug tegen (.+)$/,m=>(E?'return by ':'à rendre le ')+m[1]],
 [/^Tot wanneer mag (.+) het houden\?$/,m=>E?`Until when can ${m[1]} keep it?`:`Jusqu'à quand ${m[1]} peut-il le garder ?`],
 [/^(.+) uitlenen$/,m=>E?`Lend ${m[1]}`:`Prêter ${m[1]}`],
 [/^Hoi (.+)! Mag (.+) weer terug naar mijn kast\? We spraken (.+) af\. Bedankt!$/,m=>E?`Hi ${m[1]}! Could ${m[2]} come back to my shelf? We agreed on ${m[3]}. Thanks!`:`Salut ${m[1]} ! ${m[2]} peut-il revenir dans mon armoire ? On avait dit le ${m[3]}. Merci !`],
 [/^Kom in mijn spellengroep "(.+)": dan kunnen we elkaars spellen lenen\.$/,m=>E?`Join my game group "${m[1]}" so we can borrow each other's games.`:`Rejoins mon groupe de jeux « ${m[1]} » pour qu'on puisse s'emprunter nos jeux.`],
 [/^Bij (.+)$/,m=>(E?'With ':'Chez ')+m[1]],[/^van (.+)$/,m=>(E?'from ':'de ')+m[1]],
 [/^(.+) wil (.+) lenen$/,m=>E?`${m[1]} wants to borrow ${m[2]}`:`${m[1]} veut emprunter ${m[2]}`],
 [/^Gevraagd aan (.+)\.$/,m=>E?`Asked ${m[1]}.`:`Demandé à ${m[1]}.`],
 [/^(.+) staat als uitgeleend aan (.+)\.$/,m=>E?`${m[1]} is marked as lent to ${m[2]}.`:`${m[1]} est noté comme prêté à ${m[2]}.`],
 [/^(.+) staat terug in je kast\.$/,m=>E?`${m[1]} is back on your shelf.`:`${m[1]} est de retour dans ton armoire.`],
 [/^(.+) staat terug in de kast\.$/,m=>E?`${m[1]} is back on the shelf.`:`${m[1]} est de retour dans l'armoire.`],
 [/^(.+) staat in je kast\.$/,m=>E?`${m[1]} is on your shelf.`:`${m[1]} est dans ton armoire.`],
 [/^(.+) is toegevoegd\.(.*)$/,m=>(E?`${m[1]} was added.`:`${m[1]} a été ajouté.`)+(m[2]?' '+(T(m[2].trim())||m[2]):'')],
 [/^(.+) is aangepast\.(.*)$/,m=>(E?`${m[1]} was updated.`:`${m[1]} a été modifié.`)+(m[2]?' '+(T(m[2].trim())||m[2]):'')],
 [/^(.+) is uit je kast gehaald\.$/,m=>E?`${m[1]} was removed from your shelf.`:`${m[1]} a été retiré de ton armoire.`],
 [/^Algemene gegevens past enkel de maker aan: je voorstel is doorgestuurd\.$/,()=>E?'Only the creator can change general details: your suggestion was sent.':'Seul le créateur peut modifier les infos générales : ta suggestion a été envoyée.'],
 [/^Je zit niet meer in (.+)\.$/,m=>E?`You left ${m[1]}.`:`Tu as quitté ${m[1]}.`],
 [/^Welkom in (.+)!$/,m=>E?`Welcome to ${m[1]}!`:`Bienvenue dans ${m[1]} !`],
 [/^Leden van (.+)$/,m=>(E?'Members of ':'Membres de ')+m[1]],
 [/^(.+) nodigt je uit in de groep$/,m=>E?`${m[1]} invites you to the group`:`${m[1]} t'invite dans le groupe`],
 [/^Stuur deze link naar je vrienden\. Wie hem opent en inlogt, komt in$/,()=>E?'Send this link to your friends. Whoever opens it and signs in joins':'Envoie ce lien à tes amis. Celui qui l\'ouvre et se connecte rejoint'],
 [/^\. Je ziet elkaars spellen en kan ze vragen om te lenen\. Je vrienden zien de spellen in jouw kast\.$/,()=>E?'. You\'ll see each other\'s games and can ask to borrow them. Your friends will see the games on your shelf.':'. Vous verrez vos jeux et pourrez demander à les emprunter. Tes amis verront les jeux de ton armoire.'],
 [/^(\d+) spellen geïmporteerd\. De app laadt opnieuw\.$/,m=>E?`${m[1]} games imported. The app is reloading.`:`${m[1]} jeux importés. L'application se recharge.`],
 [/^(\d+) spellen toegevoegd aan de bibliotheek\.$/,m=>E?`${m[1]} games added to the library.`:`${m[1]} jeux ajoutés à la bibliothèque.`],
 [/^Kast van (.+)$/,m=>E?`${m[1]}'s shelf`:`L'armoire de ${m[1]}`],
];
window.tr=s=>T(s)??s;
function T(s){
 const t=tr(s);if(t!=null)return t;
 if(s.includes('(maker)'))return s.split('(maker)').join(tr('(maker)'));
 for(const [re,f] of P){const m=s.match(re);if(m)return f(m)}
 if(s.includes(' · ')){const parts=s.split(' · ');const out=parts.map(p=>T(p)??p);if(out.some((x,i)=>x!==parts[i]))return out.join(' · ')}
 return null}
const SKIP='.desc,.rules li,.gdata,input,textarea,script,style,.cb h3,.pick h3,#sh-t';
function textNode(node){
 const p=node.parentElement;if(!p||p.closest(SKIP))return;
 const raw=node.nodeValue,s=raw.trim();if(!s||!/[A-Za-zÀ-ÿ]/.test(s))return;
 const t=T(s);if(t!=null&&t!==s)node.nodeValue=raw.replace(s,t);
}
const ATTR=['placeholder','aria-label','title'];
function el(e){for(const a of ATTR){const v=e.getAttribute&&e.getAttribute(a);if(v){const t=T(v.trim());if(t!=null&&t!==v)e.setAttribute(a,t)}}}
function walk(root){
 if(root.nodeType===3){textNode(root);return}
 if(root.nodeType!==1)return;el(root);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let x;
 while((x=w.nextNode()))x.nodeType===3?textNode(x):el(x)}
new MutationObserver(ms=>{for(const m of ms){
 if(m.type==='childList')m.addedNodes.forEach(walk);
 else if(m.type==='characterData')textNode(m.target);
 else if(m.type==='attributes')el(m.target)}})
 .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
document.addEventListener('DOMContentLoaded',()=>walk(document.body));
if(document.body)walk(document.body);
/* naam van het spel in het detailscherm (#sh-t) niet vertalen, maar wel de vaste titels van formulieren */
new MutationObserver(()=>{const h=document.getElementById('sh-t');if(h&&!h.closest('.hbody')){const t=T(h.textContent.trim());if(t!=null&&t!==h.textContent)h.textContent=t}})
 .observe(document.documentElement,{subtree:true,childList:true});
})();
