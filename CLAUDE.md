# Eras-App : application compagnon d'Eras Collision

Application web (HTML, CSS, JavaScript) pour créer et suivre les personnages d'**Eras Collision** (logo « EC »), un jeu de rôle sur table de science-fiction créé par un ami. Elle sert d'abord à un groupe d'environ 20 joueurs, et pourrait être vendue plus tard.

## Comment travailler avec moi (très important)

- Je suis **débutant complet** en programmation et j'apprends **en construisant l'application** (c'est plus amusant que des exercices).
- **Donne-moi le code complet**, puis **décortique-le** ligne par ligne, avec des comparaisons simples. C'est moi qui l'écris dans mes fichiers.
- **Dans chaque explication, précise ce qui est quoi** : balise HTML (imposée), attribut (imposé), mot de JavaScript (imposé), ou nom inventé par nous : classe (style CSS), id (pour que JavaScript trouve un élément), variable JavaScript (une boîte dans le code), étiquette de notre JSON. Rappel utile : dans ce projet, l'anglais est imposé par le langage, le français est inventé par nous. Je dirai quand ce ne sera plus nécessaire.
- **Pas d'exercices, pas de défis, pas de quiz.** Je ne suis pas encore prêt à faire les choses seul.
- Une étape à la fois (où cliquer, quel fichier, le code complet, ce que je dois voir à l'écran), puis attendre mon « check » avant l'étape suivante.
- Quand je dis **« check »**, lis mes fichiers et dis-moi ce qui est réussi, puis **donne-moi directement la correction** (la ligne exacte à écrire), avec l'explication de l'erreur.
- On parle **en français**, et l'application est **en français**. Messages à l'utilisateur à l'infinitif (« Choisir un nom d'utilisateur. »).
- J'utilise VS Code et GitHub Desktop sur Windows. Rappelle-moi de faire un commit après chaque étape terminée.

## Choix du projet

- **D'abord pour tablettes et téléphones** : une colonne, gros boutons, `font-size: 16px` minimum dans les champs.
- **Les règles du jeu sont dans des fichiers JSON** (`data/`), jamais écrites dans le code, pour qu'on puisse les modifier sans programmer.
- **Pas de lanceur de dés** : l'application affiche seulement les dés à lancer (ex. « 3d6 + 2 »). Les joueurs lancent leurs vrais dés et entrent les résultats.
- Conventions : noms de fichiers, dossiers, `id` et étiquettes JSON **en minuscules, sans accent ni espace**. Seules les valeurs `"nom"` gardent majuscules et accents. `null` pour « pas de valeur ».
- **Serveur pas encore choisi** (mon ami doit décider ; PocketBase sur son ordinateur est l'option proposée). Tout le code qui parle au serveur devra être dans **un seul fichier** (`serveur.js`) pour pouvoir changer d'outil facilement. Jamais de stockage de mots de passe fait maison.
- On joue **toujours dans la même pièce** : le serveur tournera sur l'ordinateur de mon ami, et les tablettes se connecteront par le Wi-Fi.

## Structure actuelle

```
index.html         écran de connexion (fausse connexion : connexion.js mène à l'accueil)
creer-compte.html  création de compte + creer-compte.js (vérifications du formulaire)
accueil.html       écran d'accueil « Player Connex » (manuel, personnages, registres de combat)
style.css          style commun : fond sombre, police Bebas Neue, classe .ecran
creation-peuple.html  à renommer creation-race.html : choix de la race (6 cartes écrites à la main, à générer depuis le JSON en leçon 10B)
creation-peuple.js    à renommer creation-race.js : lit le JSON des races (leçon 10A)
data/peuple.json      à renommer data/race.json : les 6 races (id, nom, resume)
data/faction.json  les 4 factions (id, nom, sigle) ; le champ "resume" est à ajouter
data/poids.json    catégories de poids (pm, res)
data/taille.json   catégories de taille (etendu, accrobatie)
images/logo.jpg    logo EC (le PNG transparent et la bannière sont à recevoir)
```

## Où on en est

- Leçons 1 à 8 terminées : HTML, CSS, JSON, plusieurs pages, premier JavaScript, console, GitHub, écran d'accueil.
### ⚠️ Changements décidés le 16 novembre 2026 (priment sur le reste de ce fichier)

- **« Peuple » devient « Race »** partout : textes affichés, noms de fichiers (`creation-race.html`, `creation-race.js`, `data/race.json`), `name="race"`, noms de variables et de fonctions. Dans le reste de ce fichier, lire « race » là où il est écrit « peuple ».
- **Nouvel ordre** : **Faction d'abord, puis Race**, puis nom/taille/poids/sexe, etc. La page de faction (`creation-faction.html`) devient l'étape 1, et la race l'étape 2 (avec le récapitulatif de la faction en haut).
- Plan : (1) renommer peuple → race ✅ ; (2) leçon 10B sur la page des races : fabriquer les cartes avec JavaScript ✅ (terminée le 16 novembre 2026 : `creation-race.js` fabrique les cartes depuis `data/race.json` avec `for...of`, `createElement`, `className`, `textContent`, `appendChild` ; plus aucune carte écrite à la main) ; (3) leçon 11 ✅ (terminée le 16 novembre 2026) : `creation-faction.html` + `creation-faction.js` (copie adaptée du code des races, fait en bonne partie seul), `data/faction.json` complet (sigles FMR, EL, RCH, CM) ; le « + » de l'accueil mène à la page de faction ; « Suivant » de la faction est pour l'instant un lien `<a href="creation-race.html" class="bouton-ajouter">` (à remettre en `<button>` en leçon 12, car il devra d'abord enregistrer le choix).
- **Leçon 12 (en cours)** : retenir les choix avec `localStorage` à chaque « Suivant ».
  - Étape 1 ✅ : la faction est enregistrée (clé `"faction"`), avec le message « Choisir une faction. ».
  - Étape 2 ✅ : récapitulatif en haut de la page des races (classes `recap` et `sigle`, rond vert avec le sigle).
  - Étape 3 ✅ : lien « ‹ Retour à la faction », et la race est enregistrée (clé `"race"`). Pour l'instant, « Suivant » mène à `fiche.html`. À corriger : le lien « Retour à l'accueil » est en double dans `creation-race.html` (supprimer celui qui est dans le `<form>`).
  - Étape 4 ✅ (17 novembre 2026) : `fiche.html` + `fiche.js` (fonctions `afficherFaction` et `afficherRace`, id `fiche-faction` et `fiche-race`, liens « Modifier »), le CSS `.fiche`, `.ligne-fiche` et `.titre-ligne`, et les liens « Ma fiche › » vers `fiche.html`.
  - Étape 5 ✅ (17 novembre 2026) : la carte déjà choisie est cochée d'avance (`localStorage.getItem`, puis `bouton.checked = true`) sur les pages de faction et de race. **Leçon 12 terminée.**
- **Leçon 13 (en cours, 17 novembre 2026)** : page `creation-personnage.html` + `creation-personnage.js` (étape 3 du parcours ; « Suivant » de la race y mène).
  - Étape 1 ✅ : `race.json` a `taillesPermises`, `poidsPermis`, `sexesPermis` (valeurs choisies par l'utilisateur, à confirmer avec son ami), `nomMotsMin` et `conseilNom` (Pseumalion : 2 mots, ex. Ghost Ape) ; nouveau `data/sexe.json` (homme, femme, aucun) ; `null` pour tailleMax/accrobatie (Titanesque) et poidsMax (Mastodonte).
  - Étapes 2 à 4 ✅ : champ du nom + conseil, cartes de taille, de poids et de sexe filtrées (`let`, `includes`, `continue`), choix unique coché d'avance (`length === 1`), bonus en vert (`.choix .bonus`).
  - Étape 5 ✅ : « Suivant » vérifie (nom vide, `trim`, `split(/\s+/)`, `nomMotsMin`, taille, poids, sexe) et enregistre les clés `nom`, `taille`, `poids`, `sexe`, puis va à la fiche.
  - Étape 6 ✅ : la fiche affiche les 6 choix ; fonction à paramètres `afficherChoix(cle, fichier, endroit)`.
  - Étape 7 ✅ : en revenant sur la page du personnage, nom pré-rempli et cartes cochées d'avance. **Leçon 13 terminée (17 novembre 2026).**
  - Prochaine leçon possible : la page de description d'une race (`race.html?id=...`), ou lire `race.json` une seule fois avec `return`, ou l'ADN (attendre les règles de l'ami).
  - **Décidé (17 novembre 2026) pour la description d'une race** : une page séparée `race.html` (lisible sur téléphone) remplie depuis `race.json` (résumé, description, tailles, poids et sexes permis, règle du nom) ; plus tard, quand le manuel PDF sera reçu, un lien « Lire dans le manuel (p. X) › » avec `#page=` et `"pageManuel"` dans le JSON (`#page=` marche sur ordinateur, mal sur iPhone et Android). Demander à l'ami une description courte de chaque race (pas encore prêt à commencer : l'utilisateur doit confirmer).
  - À faire plus tard : lire `race.json` une seule fois (avec `return`) au lieu de 4 fois dans `creation-personnage.js` ; résumés de `race.json` encore avec des fautes ; récapitulatif faction/race en haut de la page du personnage.
- **Leçon 14 (en cours, 18 novembre 2026)** : pages de description `race.html` + `race.js` (et `faction.html` + `faction.js`, faites seul par l'utilisateur sur le même modèle).
  - Principe retenu : un **choix** va dans `localStorage`, un « **montre-moi** » passe par l'adresse (`?id=...`, lu avec `URLSearchParams` et `.get("id")`), une page qui n'a besoin de rien = lien simple.
  - Étapes 1 à 3 ✅ : liens « Voir la description › » vers `race.html?id=` et `faction.html?id=` ; nom + résumé (classe `.texte`, Arial 18px) ; fonction `afficherPermis(idPermis, fichier, endroit)` avec `push` et `join(", ")` pour les tailles, poids, sexes permis ; règle du nom (`conseilNom` ou « Aucune règle particulière. »).
  - Étape 4 ✅ (18 novembre 2026) : étiquette `"description"` dans `race.json` (texte de l'Humain écrit, `null` pour les autres → « Description à venir. ») ; paragraphes avec `\n\n` + `white-space: pre-line` ; classe `page-large` sur le `main` des pages de lecture (`race.html`, `faction.html`) : barre, `h1` et `.fiche` à 800px max. **Leçon 14 terminée.**
  - Faction : description longue faite seul par l'utilisateur. Recevoir les descriptions des 5 autres races.
- **Leçon 15 terminée (18 novembre 2026)** : rangement de `creation-personnage.js`. `async function trouverRaceChoisie()` lit `race.json` une seule fois et rapporte la race avec `return` (ou `return null`) ; `async function demarrer()` fait `const race = await trouverRaceChoisie();` puis passe `race` en paramètre à `afficherConseilNom(race)` (plus `async`), `chargerTailles(race)`, `chargerPoids(race)`, `chargerSexes(race)`. Pas fait : un message si aucune race n'est choisie (`race === null`).
- **Leçon 16 (en cours, 18 novembre 2026) : l'ADN de départ** (sans les bonus de race, qui attendent l'ami).
  - Étape 1 ✅ : `data/adn.json` (7 branches : `id`, `nom`, `couleur`). Règles générales dans `data/regle.json` (objet seul : `adnDes`, `adnLancers`, `adnMin`, `adnMax`).
  - Étapes 2 à 6 ✅ (18 novembre 2026) : `creation-adn.html` + `creation-adn.js` complets jusqu'à la sauvegarde. Notions vues : `for` à compteur, `placeholder`, `display: grid`, `box-sizing`, `[hidden] { display: none !important; }`, `addEventListener("click")`, `querySelectorAll`, `Number()`, `||`, `return` pour arrêter, `.hidden`, `classList.add/remove`, `.jeton.en-main` (deux classes sans espace), `remove()`, `Math.floor`, objet vide `{}`, `adn[branche.id]`, `JSON.stringify`. Variables partagées : `adnMin`, `adnMax`, `jetonEnMain`, `branchesAdn`. Fonctions : `chargerBranches`, `afficherConsigne`, `fabriquerChampsResultats(nombre)`, `fabriquerJetons(resultats)`, `fabriquerJeton(resultat)`, `prendreJeton(jeton)`, `toucherBranche(caseAdn, modAdn)`. « Suivant » enregistre la clé `"adn"` (ex. `{"force":21,...}`) puis va à `fiche.html`.
  - Étape 7 ✅ (19 novembre 2026) : la fiche affiche l'ADN (`afficherAdn`, `JSON.parse`, `div#fiche-adn.adn-fiche`, lignes `.branche-fiche`, « À lancer » sinon, lien « Modifier l'ADN › »).
  - Étape 8 ✅ (19 novembre 2026) : en revenant sur `creation-adn.html`, l'ADN enregistré est remis dans les cases (`adnEnregistre`) et les champs + « Confirmer » sont cachés.
  - **Décidé (19 novembre 2026) : pas de bouton « Recommencer ».** Une fois les résultats confirmés, ils ne peuvent plus être changés (on peut seulement échanger les jetons entre les branches). Pour relancer, il faut créer un nouveau personnage.
  - **Décidé (19 novembre 2026)** : les bonus d'ADN de race viendront de l'**ancien manuel** pour l'instant ; on modifiera `race.json` quand le nouveau manuel sortira. L'utilisateur doit fournir les bonus de chaque race.
  - Étape 9 ✅ (19 novembre 2026) : les totaux sont enregistrés dès « Confirmer » (clé `"adnResultats"`, une liste) ; en revenant avant « Suivant », `if ... else` dans `chargerBranches` refait les jetons avec `fabriquerJetons(JSON.parse(...))`. Pour tester à neuf : `localStorage.removeItem("adn")` et `("adnResultats")` dans la console. **Prochaine fois : les bonus d'ADN de race** (attendre que l'utilisateur donne ceux de l'ancien manuel). Le trou bouché par l'étape 9 : entre « Confirmer » et « Suivant », rien n'est enregistré, donc recharger la page permet de réécrire d'autres résultats. Solution possible : enregistrer les totaux dès « Confirmer » (clé `"adnResultats"`) et refaire les jetons au retour.
  - **Plan choisi : « toucher, puis toucher »** (pas de glisser-déposer : il marche mal au doigt sur tablette). (2) page `creation-adn.html` + `creation-adn.js` : consigne depuis `regle.json`, boîte « Mes résultats » avec 7 champs (boucle `for` à compteur) et bouton « Confirmer mes résultats », cartes des branches avec une case vide ; (3) « Confirmer » vérifie 10 à 24 et fabrique 7 jetons ; (4) toucher un jeton le prend en main (variable + `classList`) ; (5) toucher une branche pose le jeton (et affiche le modificateur, `Math.floor`), toucher une branche remplie le rend ; (6) « Suivant » vérifie que tout est placé et enregistre (clé `"adn"`, `JSON.stringify`) ; (7) la fiche affiche l'ADN et les modificateurs. Plus tard : +3/+3 des niveaux 1, bonus de race.
  - Couleurs de la fiche papier : Force rouge, Dextérité violet, Précision orange, Logique vert, Robustesse argent, Vitalité or, Vitesse bleu.
  - La fiche grandira section par section, vers la « Fiche de personnage » papier, empilée en une colonne : en-tête avec le sigle de la faction, niveaux, valeurs calculées, physiologie, ADN (7 couleurs de branches), identités, actions rapide et mineure.

### Le parcours de création voulu (décidé le 14 novembre 2026)

Chaque étape est **une page**, avec un bouton **« Suivant »** en bas. Tout est empilé en une colonne (mobile).

1. **Choix du peuple** (le « + » des Personnages sur l'accueil mène ici)
   - Peuples : Humain, Lunestrien, Stellarien, Pseumalion, Replion, Diem Ancestra.
   - Une carte par peuple, l'une sous l'autre. On touche une carte pour la choisir : elle reçoit un **contour** (outline).
   - Sous chaque peuple, un lien vers une **page de description complète** du peuple (comme la page « Terrien » du manuel). Une seule page modèle, remplie à partir du JSON selon le peuple choisi, plutôt qu'une page écrite à la main par peuple.
2. **Choix de la faction** : même principe que le peuple. **En haut, un petit récapitulatif avec une icône** montre ce que le joueur a déjà choisi (son peuple).
3. **Nom, taille, poids et sexe** (sur la même page), avec des **restrictions** selon le peuple et la faction :
   - Taille et poids : seulement les catégories permises par le peuple (ex. les humains ne peuvent pas être Colossal ni Titanesque). Chaque catégorie affiche sa description et ses bonus/malus (Poids : PM et RES ; Taille : étendue et acro ; « aucune » pour l'acro des Titanesques).
   - Sexe : options permises par le peuple (ex. les robots ne peuvent pas être homme ou femme).
   - Nom : il peut y avoir des restrictions selon le peuple et la faction (règle à préciser).
4. Ensuite : ADN, profession, identités, protocole, fiche finale (à préciser plus tard).

**Sur chaque page de création** : un lien **« Ma fiche »** toujours présent (en haut, avec le récapitulatif) qui ouvre la fiche du personnage. La fiche se remplit après chaque « Suivant » ; ce qui n'est pas encore choisi est marqué « À choisir ». Une seule page `fiche.html` sert pour la fiche en cours **et** pour la fiche finale ; elle ressemblera plus tard à la « Fiche de personnage » papier. Depuis la fiche, un bouton ramène à l'étape où le joueur était, sans perdre ses choix.

La fiche contient aussi :
- **Les 7 branches d'ADN**, avec leur modificateur, mises à jour à chaque choix, car **chaque choix peut modifier l'ADN** (peuple, faction, etc.). Les bonus sont écrits dans le JSON de chaque choix (ex. `"bonusAdn": { "force": 1 }`, ou `"adnADistribuer": 5` pour un bonus que le joueur répartit lui-même), et l'application les additionne. Prévoir de pouvoir voir d'où vient chaque point (jet de dés, peuple, niveau…).
- **Les valeurs calculées** (Armure, Vitalité, Regen, Dura, Res, DMG, JDC, PM, étendue, acro), dès que les choix nécessaires sont faits.
- **Les identités** (scénaristiques et de combat, y compris celles données gratuitement par le peuple) et **les professions**.
- **L'inventaire** : nombre de places (donné par le peuple, ex. 20 pour les Terriens) et les objets.

**Qui donne quoi (confirmé le 14 novembre 2026)** :
- Seul le **peuple** modifie l'ADN, pour l'instant.
- La **faction** peut donner des **identités**, des **professions** et des **objets d'inventaire** (pas d'ADN).
- Donc dans le JSON, un même genre de champ pour tous les choix qui donnent quelque chose, ex. `"identitesDonnees": [...]`, `"professionsDonnees": [...]`, `"objetsDonnes": [...]`.

**Comment le faire (choix techniques)** :
- Les restrictions sont dans le JSON de chaque peuple, sous forme de listes d'`id` permis (ex. `"taillesPermises": ["petit", "standard"]`). Le code ne contient aucune règle de peuple.
- Les choix faits à une étape sont gardés en mémoire dans le navigateur (`localStorage`) pour les pages suivantes.
- Le contour de la carte choisie : un bouton radio caché + `.choix:has(input:checked)` en CSS.
- Exemple de fiche de peuple dans le manuel (« Terrien ») : description, Curiosité et cupidité (scénario, combat, difficulté, versatilité), Opposition et émotion, Physiologie et implants, Spécialité raciale (Adrénaline), puis taille moyenne (Petit à Standard), catégorie de poids (Léger à Standard), longévité, bonus à l'ADN (+5 à distribuer), origine, planète mère, couleur des yeux, accouplement, type d'entité (organique), places dans l'inventaire (20), identité gratuite (Adaptation), cycle d'éveil (16 heures), jouable.

### Plan des leçons

- **Leçon 9 (terminée le 14 novembre 2026) : la page de choix du peuple, en HTML et CSS** (`creation-peuple.html`, values corrigées, contour vert avec `:has`). Les 6 cartes écrites à la main pour l'instant (boutons radio, `name="peuple"`), contour sur la carte choisie, lien « Voir la description » sous chaque peuple, bouton « Suivant ». Le « + » de l'accueil mène à cette page.
  - Ce qui existe déjà et sera réutilisé : `creer-personnage.html` (à transformer en page du peuple), `data/faction.json` (servira à l'étape 2 ; il manque `"resume"`, et il faut corriger les `"nom"` et les sigles).
  - À corriger aussi : dans `accueil.html`, le « + » des Personnages a encore `href="#"`, et les cartes de Personnages contiennent les noms des factions au lieu d'exemples de personnages.
- **Leçon 10** : Live Server, puis `fetch` : fabriquer les cartes de peuples à partir de `data/peuple.json` (au singulier, comme `faction.json`).
  - **10A terminée (14 novembre 2026)** : Live Server installé ; `data/peuple.json` (6 peuples : id, nom, resume) ; `creation-peuple.js` avec `async function chargerPeuples()` qui fait `fetch` + `reponse.json()` et affiche dans la console. Notions vues : fonction nommée et appel, `async`/`await`, tableau, `[0]`, `.length`, le point pour lire une étiquette.
  - Petites choses en attente : orthographe des résumés de `peuple.json` (répandu, gène, entité, apparence, mythique, pure) ; le défi « résumé du troisième peuple » n'a pas été fait.
  - **Prochaine fois : 10B**, en étapes complètes une à la fois : la boucle `for...of`, `document.createElement`, remplir le texte, `appendChild`, pour fabriquer les cartes (même structure que les cartes écrites à la main : `div.carte-choix` > `label.choix` > `input` radio + `strong` + `span`, puis le lien `a.lien-description`) ; ensuite enlever les 6 cartes écrites à la main du HTML.
- **Leçon 11** : la page de description d'un peuple, remplie depuis le JSON (le peuple choisi est passé dans l'adresse de la page, ex. `peuple.html?id=terrien`).
- **Leçon 12** : retenir les choix avec `localStorage` (enregistrés à chaque « Suivant ») ; page `fiche.html` qui affiche les choix faits jusqu'ici ; lien « Ma fiche » sur chaque page de création ; page de faction avec le récapitulatif en haut.
- **Leçon 13** : page nom, taille, poids, sexe, avec les restrictions (filtrer les listes selon le peuple) et les descriptions/bonus de `poids.json` et `taille.json` (il faut d'abord y ajouter un champ `"description"`).
- Mon ami a changé des choses dans les identités, les peuples, etc. : attendre ses nouvelles règles avant d'écrire le contenu détaillé de ces parties.
- Ensuite : ADN, profession, identités, protocole, calculs, fiche finale, sauvegarde, registre de combat, puis comptes et partie en temps réel.
- Feuille de route : https://claude.ai/artifact/P5GCnkXKaFx2J956WeTsDt

## Règles d'Eras Collision utiles à l'application

**Création** : Faction → Race → Nom, taille, poids, sexe → ADN → Profession → Identités → Protocole → Fiche finale.

- **Factions** : Fédération Mondiale Replion (FMR), Empire Lunaire, Résistance du Choix Humain (RCH), Coalition Martienne.
- **Peuples jouables** : Humain, Lunestrien, Stellarien, Pseumalion, Replion, Diem Ancestra (le manuel parle aussi de « Terrien » et de Machima : à préciser).
- **Physiologie** : âge, sexe, langue parlée, trait unique, catégorie de poids, taille.
- **7 branches d'ADN** (les stats), chacune avec 3 professions :
  - Force : Cosmologue, Écologiste, Physicien
  - Dextérité : Cryptographe, Communicateur, Runner
  - Précision : Biochimiste, Botaniste, Zoologiste
  - Logique : Financier, Mentaliste, Politicien
  - Robustesse : Machiniste, Mécanicien, Transmétallurgien
  - Vitalité : Cuisinier, Musicien, Illustre
  - Vitesse : (aucune profession indiquée)
- **ADN de départ** (précisé le 18 novembre 2026) : le joueur lance 4d6 **7 fois**, puis **attribue chaque total à la branche de son choix** (ses meilleurs résultats où il veut). Un total sous 10 doit être relancé : l'application refuse un total hors de 10 à 24 au « Suivant ». Ces règles sont dans `data/regles.json` (`adnDes`, `adnLancers`, `adnMin`, `adnMax`). Puis les points de niveau (voir **Niveaux** ; l'ancien « +3/+3 » est remplacé).
- **Départ** : 1 identité scénaristique, 1 identité de combat, 1 profession niveau 1, plus ce que donne le peuple.

**Calculs** (modificateur = ADN ÷ 10, sans les décimales) :

| Valeur | Calcul |
|---|---|
| Armure | ADN Robustesse + mod. Robustesse |
| Vitalité | ADN Vitalité + mod. Vitalité |
| Regen | mod. Vitalité (regagné au début de son tour) |
| Dura | mod. Robustesse (points pour bloquer) |
| Res | mod. Robustesse + RES de la catégorie de poids |
| DMG | mod. Force × 2 |
| JDC | mod. Logique (questions au DM par tour) |
| PM | PM de la catégorie de poids + mod. Vitesse (précisé le 19 novembre 2026) |
| Étendue, Acro | selon la taille |

**Charges de succès** : 3 cases par branche. À 3 jets réussis dans une branche, on ajoute 3 × l'ADN de cette branche à l'expérience scénaristique, puis on efface les charges.

**Niveaux** :
- **Mis à jour le 20 novembre 2026** : le joueur entre **ses 2 niveaux** à la création (combat et scénaristique, ils peuvent être différents).
- Niveau scénaristique : **+1 ADN dans chaque branche** et **+1 point de profession** par niveau, sauf le **niveau 10 qui donne 3 points de profession**. **Identité scénaristique aux niveaux 1, 5, 10, 15, 20, 25.**
- Niveau de combat : **+5 ADN à distribuer** + **1 ADN en Robustesse ou Vitalité seulement**, par niveau. **1 point de compétence de protocole** par niveau, **2 points aux niveaux multiples de 5**. (Ancienne note : max 3 par branche pour les +5, et identité de combat tous les 5 niveaux : à confirmer.)
- **Confirmé** : le **niveau 1 donne déjà tout ça** ; les « 3 points à la fin de la création » sont **abandonnés** ; les +5 de combat : **max 3 par branche** (par niveau) ; identités de combat aux niveaux 1, 5, 10, 15, 20, 25 ; niveau maximum 25. Règles dans `data/niveau.json` (étape A1). **Étapes A1 et A2 ✅ (20 novembre 2026)** : `data/niveau.json` ; sur `creation-personnage.html`, champs `#niveau-combat` et `#niveau-scenario` (`type="number"`, `novalidate` sur le `form`), variables renommées par l'utilisateur `persoNom`, `persoNiveauCombat`, `persoNiveauScenario` ; `chargerNiveaux()` lit `niveauMax` ; `niveauValide(niveau)` (`Number.isInteger`, rapporte true/false) ; clés du carnet `"niveauCombat"` et `"niveauScenario"`. Prochaine : étape B (points de niveau sur la page de l'ADN, distributeur réutilisable). Plan de B : (B1) déplacer le distributeur dans `outils.js` : un objet `distributeur` `{ total, maxParBranche, points, compteur }` passé aux fonctions `fabriquerDistributeur(distributeur, branches, liste)`, `fabriquerLigneDistributeur`, `changerPoints(distributeur, idBranche, changement, valeur)`, `totalPoints(distributeur)`, `afficherRestants(distributeur)` ; la boîte de race utilise `distributeurRace` (rien ne change à l'écran) ; (B2) deux nouvelles boîtes : points de combat (5 × niveau, max 3 × niveau par branche) et Robustesse ou Vitalité (1 × niveau, 2 branches seulement, liste des branches à ajouter dans `niveau.json`) ; (B3) « Suivant » vérifie et enregistre `"pointsCombat"` et `"pointsRobVit"`, remise au retour, remise à zéro si le niveau change ; **B1 ✅ et B2 ✅ (20 novembre 2026)** : `distributeurCombat`, `distributeurRobVit`, `chargerPointsNiveau()`, `"branchesRobustesseOuVitalite"` dans `niveau.json`. B3 : la remise à zéro se fait au « Suivant » de la page du personnage si le niveau de combat change (`removeItem`), comme pour la race. **B3 ✅ (20 novembre 2026)** : clés `"pointsCombat"` et `"pointsRobVit"` vérifiées, enregistrées, remises au retour, effacées si le niveau de combat change. **C ✅ (20 novembre 2026)** : descriptions des 7 actions mineures spécifiques résumées dans `adn.json` (fin de Finesse coupée dans l'image : à recevoir). **Décidé (20 novembre 2026)** : un seul fichier `identite.json` avec `"type"` (combat d'abord, puis scénario). Une identité scénaristique n'agit **qu'en phase scénaristique**, une identité de combat **qu'en phase de combat** : la fiche de combat montrera seulement les identités de combat, la fiche scénaristique seulement les scénaristiques. Question ouverte : une identité scénaristique peut-elle avoir un `bonusAdn` (l'ADN sert aux deux phases) ? **D (en cours)** : **D1 ✅ (20 novembre 2026)**. **Prochaine fois : D2** (la page `creation-identite.html`). D1 = 4 identités de test dans `identite.json` (remplacent `modele`, `id` commençant par `test-`) ; D2 = page `creation-identite.html` + `.js` (nombre d'identités = niveaux de `niveauxIdentite` atteints, cases à cocher, filtre `reserveeA`) ; D3 = « Suivant » enregistre `"identites"` ; D4 = fiche. C1 ✅, C2 ✅ (`div#fiche-actions`, `afficherActions()` avec `plusHaut`, `fabriquerAction(sorte, action, branche)` qui rapporte un bloc, activation affichée seulement si l'étiquette existe). C1 = dans (`div#fiche-actions`, `afficherActions()` avec `plusHaut`, `fabriquerAction(sorte, action, branche)` qui rapporte un bloc, activation affichée seulement si l'étiquette existe). C1 = dans `data/adn.json`, chaque branche reçoit `"actionMineure": { nom, description }` et `"actionRapide": { nom, description, activation }` (`null` = pas encore décidé) ; C2 = ligne « Actions » sur la fiche (branches les plus hautes avec `calculerAdnTotal`, égalité → plusieurs). **B4 ✅ (20 novembre 2026)** : dans `outils.js`, `clesPointsDistribues`, `calculerDistribues()` (somme des 3 clés avec `ajouterBonus`), `calculerBonusScenario()`, `calculerBonusTotal()` (race + scénario) ; utilisés par `calculerAdnTotal`, `afficherAdn` (fiche) et `demarrer` (`bonusFixes` dans `creation-adn.js`). **B3b ✅ (20 novembre 2026)** : « Total : N » sous le nom de chaque branche dans les 3 boîtes (`span.total-branche.total-<id>` dans `fabriquerLigneDistributeur`, `afficherTotaux()` + `bonusRace` dans `creation-adn.js`, écoute `click` sur le `form`, démarrage dans `async function demarrer()`). (B4) fiche et `calculerAdnTotal` : les points distribués de toutes les sources + le bonus scénaristique (+1 par branche par niveau, recalculé, jamais enregistré).

**Identités** : nom, type (scénaristique ou combat), description ; certaines sont réservées à un peuple.

**Protocoles** :
- Une famille (ex. « Transmetal - Blaster ») contient 3 protocoles (Fantassin, Gunstinger, Tireur d'élite).
- Un protocole = Passif + Compétences 1 à 4 + Ultime, chacune de niveau 1 à 3. Le passif s'active dès qu'un point est mis dans le protocole.
- Déblocage : une compétence ne peut jamais avoir un niveau plus haut que la compétence juste avant elle.
- **Corrigé (20 novembre 2026)** : un joueur ne peut avoir que **2 protocoles sur les 3** de la famille. Au **niveau de combat 10**, il peut commencer à mettre des points dans le 2e (règle qui peut changer → la mettre dans le JSON). Remplace l'ancien « 1 à 9 → 1, 10 à 19 → 2, 20 à 25 → 3 ».
- **Exemple reçu (20 novembre 2026) : famille « Transmetal - Espion »** — description de la famille, 3 protocoles (Assassin, Maître du Déguisement, Urbaniste), chacun avec une description et « Arme utilisée par le protocole : Dayser ».
  - Page d'un protocole : **rôle** (Fourbe, Déstabilisateur, Stratégique), **difficulté** (une échelle), **passif** (texte), puis **Compétences 1 à 4 + Ultime**. Chaque compétence : nom, **nullification** (Contre-attaque, Lutte, ou aucune), description, **effet** (grandit avec le **NDC**, niveau de compétence 1 à 3, ex. « 1D8/NDC »), **cible** (Singulière, Multi-cibles, Invocation, Environnement, Soi-même), **portée** (CAC, 3 cases…), **durée**, **condition d'activation** (surtout l'Ultime, ex. « avoir parcouru 30 cases »), un **schéma** de portée (grille) et un rond de couleur (violet = Dextérité ?).
  - Les effets nomment des **updates** (états : Plaie Ouverte, Camouflage, Corruption, Trébuchement, Friction Énergétique…) : un futur glossaire `data/update.json` possible.
  - Forme envisagée (pas encore écrite) : `data/protocole.json` = liste de familles `{ id, nom, description, arme, protocoles: [ { id, nom, role, difficulte, description, passif, competences: [ { id, rang: 1|2|3|4|"ultime", nom, branche, nullification, description, effet, cible, portee, duree, condition } ] } ] }` ; effets en texte.
  - **Réponses (20 novembre 2026)** : (1) le joueur choisit **une seule famille**, et ses 2 protocoles en viennent ; (2) les familles **Transmetal** sont pour **toutes les races sauf le Diem Ancestra** ; (3) le rond de couleur = **la branche d'ADN** de la compétence (violet = Dextérité) ; (4) le **schéma de portée** sera dessiné **en CSS** (grille), à revoir plus tard avec l'ami.
  - **Le Diem Ancestra** a sa propre classe : il **débloque ses 2 protocoles dès le début**, mais seulement ceux de sa **divinité**. **Corrigé** : les **dieux grecs** de `origine-diem.json` SONT les nouvelles divinités (7) ; **Yama est un ancien exemple**, il sert seulement de modèle pour la forme. Exemple reçu, **Yama** : description ; **identité** « Parade du Néant » (scénaristique : une aura sombre signale un danger de mort imminent, le DM doit en dire la source) ; **passif de combat** (immunisé à la mort une fois par cycle d'éveil pendant une phase de combat, les dégâts s'arrêtent à −9 de vitalité, pas de reprise de conscience avant la fin de la phase) ; **protocoles accessibles : Atmos et Foreur**. Dans `origine-diem.json`, une option de divinité aura donc aussi `identitesDonnees`, un passif de combat et une liste de protocoles (ex. `"protocoles": ["atmos", "foreur"]`).
  - **Réponse** : le Diem reçoit **tout pareil** (mêmes points par niveau) ; seule la **façon de débloquer** ses protocoles change, et il peut avoir **2 protocoles de 2 familles différentes**. Les détails seront décidés par l'ami plus tard.
- Surchauffe : compétence 1 = 1 tour, 2 = 2 tours, 3 = 3 tours, 4 = 4 tours, Ultime = 1 fois par phase de combat.

**Phase de combat (manuel, reçu le 19 novembre 2026)** — pour la future fiche de combat :
- **Tour de combat** = tous les tours actifs, du premier au dernier personnage. **Ordre** : selon l'ADN de Vitesse (initiative), du plus haut au plus bas.
- **Un tour actif** = 1 action majeure, 1 action mineure, 1 action de profession, un déplacement (selon ses PM) et la dépense de jetons de connaissance, dans l'ordre que le joueur veut.
- **Déplacement** : les PM dépensés reviennent seulement au prochain tour actif du personnage. PM = PM du poids + mod. Vitesse.
- **Jetons de connaissance (JDC)** : au début de chaque phase de combat, chacun en reçoit autant que son mod. Logique ; rechargés à chaque phase. On en dépense au plus le mod. Logique par tour actif. Le personnage avec le plus de Logique commence avec le **jeton de planification** (transférable à un coéquipier avec un jeton de connaissance).
- **Actions mineures générales** (aide-mémoire à afficher, futur `data/action-mineure.json`) : Consolidation (+1 Durabilité), État défensif (2 mineures : +2 à la réponse défensive contre la prochaine offensive), Démolition (détruit un palier de solidité d'un obstacle), Lutte offensive (Force contre Vitalité ; options : déplacer la cible, manipulation physique), Provocation (Robustesse contre Vitalité), Focus (+1 jeton de connaissance), Sprint (+1 PM temporaire jusqu'à la fin du tour de combat), Accélération (2 mineures : surchauffe d'une compétence -1 tour), Changement de protocole.
- **Action mineure spécifique de branche** : accessible si la branche est **la plus élevée** (égalité → plusieurs). Force : Projection ; Dextérité : Finesse ; Précision : Focalisation ; Logique : Concentration ; Robustesse : Inébranlable ; Vitalité : Prospérité ; Vitesse : Vélocité. L'application peut calculer laquelle (ou lesquelles) le joueur a.
- **Effets de combat des branches** (nouvelles valeurs possibles dans `valeur.json`, il faudra une source « par tranche ») : Force : +1 dégât par tranche de 5 ADN (**confirmé : c'est la même règle que DMG = mod. Force × 2**) ; Dextérité : mod. = nombre d'acrobaties par tour actif et cases de chute sans dégât (**confirmé : Acrobatie = acrobatie de la taille + mod. Dextérité** ; fait le 20 novembre 2026 dans `valeur.json` ; le Titanesque reste « Aucune ») ; Précision : portée des compétences Singulière/Multi-cibles +1 par tranche de 20 ADN, rayon Zone/Multi-zones +1 par tranche de 40 ADN ; Logique : +1 point de compétence (scénaristique ou combat) par tranche de 20 ADN ; Vitesse : initiative = ADN Vitesse ; Vitalité : mod. = nombre de tours avant la fatigue.
- **Actions rapides (reçues le 20 novembre 2026)** — futur `data/action-rapide.json` : **une seule fois par combat**, avec une **condition d'activation** ; gagnées **comme l'action mineure spécifique** (la ou les branches d'ADN les plus hautes, donc le même calcul sert aux deux).
  - Force : **Interruption** — inflige la moitié de la valeur totale de Force à une cible dans un rayon de 1 ; la cible n'a pas de réponse défensive. **Activation** : un ennemi traverse une case à côté du personnage.
  - Dextérité : **Déflexion** — **nouvelle règle (remplace celle du manuel)** : quand le personnage est ciblé par une compétence de Précision singulière ou multi-cibles, il peut la renvoyer vers une autre cible à la même distance.
  - Précision : **Riposte** — diminue automatiquement de 3 le jet d'une cible ; pas de limite de portée ni de ligne de vue. Activation : pas encore décidée.
  - Logique : **Surperception** — redonne tous les jetons de connaissance, puis +2 à la contre-attaque pour le reste du tour de combat.
  - Robustesse : **Barrière** — quand le personnage est ciblé par une compétence : +5 Durabilité pour le reste du tour de combat.
  - Vitalité : **Vigueur** — se soigne automatiquement de mod. Vitalité + mod. Robustesse dans son armure et sa vitalité ; puis +1 réparation et +1 soin pour chaque tour actif restant dans le tour de combat.
  - Vitesse : **Hypervitesse** — esquive instantanée : se déplace de la valeur du mod. Vitesse dans la direction choisie (pas en diagonale). **Activation** : quand le personnage est ciblé par un autre joueur, avant le lancer de dé.
  - Activation pas encore décidée pour Surperception, Vigueur (et Riposte).

**Phase scénaristique (manuel, reçu le 20 novembre 2026)** — pour la future fiche scénaristique :
- **Jet d'interaction** : **1d20**, en phase scénaristique seulement (rien à voir avec les actions du combat). L'opérateur de jeu (le DM) choisit **la branche d'ADN** qui influence le jet et **l'optique** (la difficulté).
- **Limite de jets par heure** : **ne pas la programmer pour l'instant** (décidé le 20 novembre 2026, elle risque de changer). Le manuel dit : autant de jets que le modificateur par heure, puis 1 heure d'éveil par jet de plus, coût qui double.
- **Optique** (10 paliers, futur `data/optique.json`) : Ridicule 1–10, Facile 11–20, Simple 21–30, Manœuvre 31–40, Complexe 41–50, Exigeant 51–60, Difficile 61–70, Intense 71–80, Épique 81–90, Irréel 91 et +.
- **Le chiffre à faire au dé** : 10 de base, puis **+2 par palier** si l'optique est au-dessus du palier de l'ADN du personnage, **−2 par palier** si elle est en dessous. Ex. : ADN 23 (Simple) contre Complexe = 2 paliers → 14 ou plus ; Force 28 (Simple) contre Exigeant = 3 paliers → 16 ou plus. L'application pourra **calculer et afficher ce chiffre** (sans lancer de dé). Un jet réussi = **une charge de succès** dans cette branche.
- **Interaction de divergence** (personnage contre personnage ou PNJ) : on compare les branches choisies par le DM (elles peuvent être différentes, ex. A Dextérité ou Vitesse, B Force ou Précision). Si l'écart est de **30 ou plus**, le plus haut gagne automatiquement. Sinon, chacun lance un jet et ajoute le **mod. de sa branche** ; le plus haut gagne. **Égalité : le joueur gagne.**
- **Où on en est (20 novembre 2026)** : leçon 18 terminée ; phase scénaristique et actions rapides notées. Résumé de la phase scénaristique confirmé. Acrobatie corrigée dans `valeur.json`. En attente : (a) les 3 questions sur les identités (Acrobate = `"bonusValeurs": {"acro": 3}` ? ; à qui sont réservées Ajustement Mécanique et Commandement Supérieur ; Garde, Incassable, Polyglotte, Tandem dans la liste ?) ; puis l'étape 1 de `identite.json`.

**Partage prévu (plus tard)** : les joueurs voient la fiche complète de leurs coéquipiers sans pouvoir la modifier ; le DM voit toutes les fiches en temps réel ; un onglet Bestiaire montre seulement les monstres que le DM a révélés.

**Bonus d'ADN de race (ancien manuel, reçu le 19 novembre 2026)** :
- Humain : +5 à distribuer. Lunestrien : +3 Vitesse. Stellarien : +3 Dextérité.
- Pseumalion : selon sa **sous-catégorie** (animaux dans l'ancien manuel, créatures mythiques dans le nouveau) : Félin +3 Dextérité +3 Vitesse ; Ruminant +3 Force +3 Robustesse ; Volatile +3 Précision +3 Logique.
- Replion : choisit **une pièce dans chaque catégorie** :
  - Base de donnée centrale : Système Locksmith (+1 Logique +1 Précision), Système Traveler's (+1 Logique +1 Vitesse), Système Quadralink (+1 Logique +1 Vitalité).
  - Membre supérieur (2 bras) : Bras mécanique de polycarbonate (+2 Force), Bras de carbone (+2 Dextérité), Bras Phénol (+2 Précision).
  - Membre inférieur (2 jambes) : Jambe bio-organique (+3 Vitalité), Échasse fibreuse de carbone (+3 Vitesse), Jambière blindée de tungstène (+3 Robustesse).
  - Dispositif dorsal : Détecteur de mouvement (identité Garde), Bouclier énergétique (identité Incassable), Système aimanté AHBAB (identité Initiative).
  - Composite : langagier (identité Polyglotte), de développement social (identité Tandem), de médiation (1 point de compétence dans la profession Politicien).
  - **Corrigé (19 novembre 2026)** : le Replion choisit **bras gauche, bras droit, jambe gauche, jambe droite séparément** (4 groupes, peuvent être différents) ; chaque pièce donne son bonus écrit (+2 par bras, +3 par jambe). Remplace l'ancien « compte 2 fois ».
- **Décidé** : la sous-catégorie (lignée du Pseumalion, pièces du Replion, dieu du Diem) se choisit sur une **page après la race** (`creation-origine.html`, une seule page modèle), sautée pour les races sans sous-choix.
- **Décidé : l'ADN en 3 catégories + total** (fiche : Dés | Distribués | Bonus | Total, par branche) :
  - **Dés** : résultats bruts placés (clé `"adn"`, déjà fait).
  - **Points distribués** : choisis par le joueur, rangés **par source** pour pouvoir en effacer une seule : clé `"pointsRace"` (les +5 de l'Humain), plus tard les niveaux (+3 scénaristique, +3 combat, etc.).
  - **Bonus** : fixes, **jamais enregistrés, toujours recalculés** depuis le JSON (race, origine) ; plus tard armes et bonus donnés par le DM.
  - Changer de race : au « Suivant » de la race, si la race est différente de l'ancienne, `removeItem("pointsRace")` et `removeItem("origine")`.
- **Leçon 17 (en cours, 19 novembre 2026) : les bonus de race.** Plan : (1) `race.json` ; (2) les 3 fichiers d'origines ; (3) page `creation-origine.html` ; (4) « Suivant » de la race vers l'origine ou le personnage, et effacer `pointsRace`/`origine` si la race change ; (5) l'origine sur la fiche ; (6) l'Humain distribue ses 5 points sur la page de l'ADN ; (7) la fiche affiche Dés | Distribués | Bonus | Total.
  - Étape 1 ✅ : chaque race de `race.json` a `"adnADistribuer"` (5 pour l'Humain, 0 sinon), `"bonusAdn"` (`{}` = aucun ; Lunestrien `{"vitesse":3}`, Stellarien `{"dexterite":3}`) et `"origines"` (`null`, ou `"data/origine-diem.json"`, `-pseumalion`, `-replion`).
  - Étape 2 ✅ : `data/origine-pseumalion.json` (groupe `lignee`), `origine-diem.json` (groupe `dieu`, 8 dieux, bonus `{}` en attente), `origine-replion.json` (5 groupes). Forme : liste de groupes `{id, nom, options: [...]}`, chaque option `{id, nom, bonusAdn, identitesDonnees, pointsProfession}`. 
  - Étape 3A ✅ : `creation-origine.html` + `creation-origine.js` (`chargerOrigines`, `fabriquerGroupe(groupe)`, `fabriquerCarte(groupe, option)` avec `return carte`, `bouton.name = groupe.id` = un choix par groupe) ; sans origines → `window.location.replace("creation-personnage.html")`.
  - Étape 4 ✅ (faite avant 3B) : le « Suivant » de la race va toujours à `creation-origine.html` (elle fait le tri) et, si la race change, `removeItem("origine")` et `removeItem("pointsRace")`.
  - ✅ `origine-replion.json` a 7 groupes : `base-donnees`, `bras-gauche`, `bras-droit`, `jambe-gauche`, `jambe-droite` (mêmes `id` d'options des deux côtés), `dispositif-dorsal`, `composite`. 
  - Étape 3B ✅ : `decrireOption(option)` (bonus dans l'ordre de `branchesAdn`, `undefined`, `for...in` pour `pointsProfession`, « Bonus à venir. » si rien) affiché en `span.bonus` sous chaque carte. 
  - Étape 3C ✅ : « Suivant » vérifie un choix par groupe (sélecteur `'input[name="' + groupe.id + '"]:checked'`), enregistre la clé `"origine"` (ex. `{"bras-gauche":"carbone",...}`) ; cartes cochées d'avance avec `origineEnregistree = {}` (sac vide).
  - Étape 5 ✅ : 5A `decrireOption(option, branches)` déplacée dans le fichier partagé `outils.js` (chargé avant le script de la page) ; 5B `afficherOrigine()` dans `fiche.js` : ligne `#ligne-origine` (cachée avec `hidden` dans le HTML, montrée avec `hidden = false`), un `div.origine-fiche` par groupe (« Groupe : Option » + `.bonus` vert). Notion vue : une erreur JavaScript arrête tout ce qui suit.
  - Étape 7 ✅ (19 novembre 2026) : 7A dans `outils.js`, `ajouterBonus(total, bonusAAjouter)` (un objet passé à une fonction est le même objet : la « tirelire ») et `async function calculerBonusRace()` (race + options d'origine) ; 7B `afficherAdn` de la fiche : total = dés + `pointsRace[id] || 0` + `bonus[id] || 0`, modificateur sur le total, détail « Dés · Distribués · Bonus » (`.branche-bloc`, `.detail-adn`). Vu : `|| 0` (« ou sinon »), piège du 0, `??` à montrer plus tard. **Leçon 17 terminée.**
- **Feuille de route voulue par l'utilisateur (19 novembre 2026), dans cet ordre** :
  1. **Leçon 18 : les valeurs calculées sur la fiche**. Formules dans `data/valeur.json`, liste de termes `{"source": "adn"|"mod"|"poids"|"taille", "branche"|"etiquette", "fois"?}`, pas dans le code. Étape 1 ✅ (fichier écrit et valide). Étape 2 ✅ : dans `outils.js`, `async function calculerAdnTotal()` (rapporte `{force: 26, ...}` ou `null`) et `calculerValeur(valeur, adnTotal, poids, taille)` (4 sources, `null`/`undefined` → `null`, `nombre * (terme.fois || 1)`). Étape 3 ✅ : `fiche.js` a `trouverChoix(cle, fichier)` (rapporte l'objet choisi ou `{}`, `return` dans une boucle) et `afficherValeurs()` (ligne « Valeurs calculées », `#fiche-valeurs`, `null` → « Aucune », `.detail-valeur`). **Leçon 18 terminée (19 novembre 2026).** Prochaine : `data/identite.json` (attendre les exemples de l'utilisateur).
     - **Noms choisis par l'utilisateur** (id → nom affiché) : `armure` Armure ; `vitalite` Vitalité ; `regen` Régénération ; `dura` Durabilité ; `res` Résistance ; `dmg` Dommages de force ; `jdc` Jeton de connaissance ; `pm` Points de mouvement ; `etendue` Étendue ; `acro` Acrobatie. (Abréviations courtes du jeu : Regen, Dura, Res, DMG, JDC, PM, Acro.)
     - Attention : dans `taille.json`, les étiquettes s'écrivent `etendu` et `accrobatie` (orthographe d'origine, à garder telle quelle dans le calcul).
  2. **`data/identite.json`** avec ce que chaque identité donne ; penser à `"reserveeA"`.
     - Exemples reçus (19 novembre 2026, pages du manuel) : 2 sortes, **scénaristique** (agit en phase scénaristique : Acrobate Urbain, Alpiniste, Archéologue, Astronaute, Banquier, Brute, Célébrité, Charisme, Chimère Mécanique, Conflit, Conquérant, Discret…) et **de combat** (Acidu, Acrobate, Adaptation, Adepte Agile, Ajustement Mécanique, Anatomie, Âne de Guerre, Âme-Sœur, Avant-Gardiste, Cascadeur, Chasseur de Machine, Cheers!, Commandement Supérieur, Commande Directe, Courseur, Cicatrisation, Concentration Guerrière…). Presque tous les effets sont du **texte** ; certains ont un **nombre d'utilisations** (Alpiniste 3 par cycle d'éveil, Conflit 2 par cycle d'éveil, Anatomie 1 par phase de combat, Commande Directe 2 par phase de combat) ; certains sont **réservés** (Chimère Mécanique : Pseumalion) ; certains touchent une valeur de la fiche (Acrobate : +3 en acrobatie ?).
     - Forme proposée : `{ "id", "nom", "type": "scenario"|"combat", "description", "reserveeA": [], "bonusValeurs": {}, "utilisations": null | { "nombre": 3, "par": "cycle" | "phase" } }`.
     - **Décidé (20 novembre 2026)** : la liste des identités va changer ; les exemples servaient seulement à montrer ce qu'une identité peut toucher. **Ne pas les utiliser** : on monte seulement la structure de `data/identite.json`, avec une seule entrée `"modele"` à copier (ajout de `"bonusAdn": {}`, même forme que les origines). Les vraies identités viendront du nouveau manuel. **Étape 1 ✅ (20 novembre 2026)** : `data/identite.json` créé avec l'entrée `modele` ; l'utilisateur a renommé `utilisations` en **`"charges"`** (`null` = pas de limite, sinon `{ "nombre", "par" }`) et ajouté **`"bonusDegats": {}`** (forme exacte à décider avec les vraies identités : un bonus fixe peut aussi aller dans `bonusValeurs` avec `"dmg"`). Attention à ne pas confondre `charges` avec les **charges de succès**.
  3. **Dossier/fichier des professions**, structure seulement (pas encore les données). **Aucune profession liée à la Vitesse** (confirmé).
     - Exemple reçu (20 novembre 2026, structure qui peut encore changer) : une **expertise** (ex. « Expertise : Cybernétique », liée à la branche Dextérité, avec une description) regroupe **3 professions** (Cryptographe, Communicateur, Runners). Une profession a une description dont les effets grandissent avec le **NDP** (niveau de profession : « 1 fois/NDP par heure d'éveil », « 20 mètres/NDP », « +1 palier/NDP ») et une liste d'**outils utilisables** (apps, types d'objets).
     - Forme proposée (étape 1, entrées `modele` seulement) : `data/profession.json` = liste d'expertises `{ id, nom, branche, description, professions: [ { id, nom, description, outils: [] } ] }`, même idée que les groupes d'origines. Les effets par NDP restent du texte pour l'instant. **Confirmé** : chaque expertise est liée à une seule branche d'ADN (6 expertises, aucune pour la Vitesse). **Étape 1 ✅ (20 novembre 2026)** : `data/profession.json` créé avec l'entrée `modele` (structure seulement). Prochaine étape de la feuille de route : fiche de combat et fiche scénaristique.
- **Décidé (20 novembre 2026) : finir et sauvegarder le personnage AVANT la fiche de combat.** Les fiches de combat et scénaristique ne seront accessibles qu'à partir d'un personnage **finalisé**. Nouvel ordre proposé : (A) demander le **niveau** au début de la création (combien de points d'ADN) — règles à confirmer ; (B) sur la page de l'ADN, distribuer les points de niveau (le distributeur réutilisable dans `outils.js`) ; (C) afficher l'action mineure spécifique et l'action rapide disponibles (branches les plus hautes) ; (D) page de choix des identités (1 de combat + 1 scénaristique), avec des identités de test en attendant la vraie liste ; **(D2) le protocole** : choisir un protocole et dépenser les points de compétence de protocole donnés par le niveau de combat (l'utilisateur va fournir un exemple de protocole) ; (E) bouton « Terminer le personnage » : tout devient **bloqué** et le personnage est enregistré dans une liste du carnet (clé `"personnages"`) ; (F) la fiche d'un personnage sauvegardé (**décidé le 20 novembre 2026** : l'ADN montre seulement le total et le mod. ; **toucher une branche ouvre son détail** Dés · Distribués · Bonus, avec `<details>`/`<summary>` plutôt qu'un appui long, qui marche mal au doigt ; le +1 par niveau scénaristique va dans **Bonus**, pas de nouvelle colonne ; **pareil pour les valeurs calculées** : seulement le nom et le résultat, et toucher une valeur ouvre sa description/son calcul), présentée autrement : faction, race, poids, taille, sexe en petite liste, puis valeurs, identités de combat, identités scénaristiques, actions rapides et mineures. Ensuite seulement : fiche de combat et fiche scénaristique.
  - Accès du programmeur aux fiches : avec `localStorage`, chaque personnage vit dans le navigateur de sa tablette (modifiable seulement sur cette tablette, par la console) ; avec le futur serveur (ex. PocketBase), le panneau d'administration permettra de voir et modifier toutes les fiches.
- **Leçon 19 (en cours, 20 novembre 2026) : la fiche de combat** — **mise en pause** (l'étape 1 a été donnée, à reprendre après la sauvegarde) (`combat.html` + `combat.js`). Plan : (1) la page, avec une barre de bascule `nav.bascule` (Fiche | Combat, plus tard Scénario ; lien en cours = classe `actif`) et le nom du personnage ; lien « Mode combat › » sur la fiche ; (2) déplacer `trouverChoix` et `afficherValeurs` dans `outils.js` avec un paramètre `endroit`, pour les montrer sur les deux pages ; (3) l'initiative (ADN Vitesse) ajoutée à `valeur.json` ; (4) les branches les plus hautes → action mineure spécifique et action rapide (dans `adn.json`) ; (5) aide-mémoire des actions mineures générales (`data/action-mineure.json`, `<details>`) ; (6) le suivi en partie (vitalité, armure, PM, JDC actuels, action rapide utilisée) avec boutons − / + et une clé du carnet `"combat"`. Plus tard : identités de combat, protocoles, fiche scénaristique.
  4. **Fiche de combat** et **fiche scénaristique** (infos utiles à chaque phase), avec passage facile de l'une à l'autre pendant le jeu. Un jet de profession réussi ajoute une **charge de succès** (3 cases par branche) : il faut donc enregistrer l'état en cours de partie.
  5. **Enregistrer plusieurs personnages** dans l'application (le carnet n'en garde qu'un pour l'instant ; serveur pas choisi).
  6. **Fiche vide à remplir** pour les joueurs qui ont déjà des personnages de plusieurs niveaux : entrer directement leurs valeurs, identités et protocoles (sans passer par la création).
  - Autres petites choses : un message si aucune race n'est choisie.
  - Étape 6 ✅ (19 novembre 2026). Détail 6 : 6A boîte « Points de race » sur `creation-adn.html` (boutons − / +, `chargerPointsRace`, `fabriquerLignePoints`, `changerPoints(idBranche, changement, valeur)`, `totalPoints`, `afficherRestants`, `&&`) ; 6B « Suivant » enregistre `"pointsRace"` et les remet en revenant.
  - **Plus tard (montées de niveau)** : déplacer ce distributeur dans `outils.js` avec des paramètres (endroit, branches, total, maxParBranche, branchesPermises) pour servir aussi aux niveaux (combat : 5 points max 3 par branche ; +1 Robustesse ou Vitalité). Règles dans le JSON. L'utilisateur l'a proposé lui-même. Puis étape 7 : tableau Dés | Distribués | Bonus | Total sur la fiche. Ancienne note : **3C** (« Suivant » enregistre `"origine"`).
- **Identités réservées** (ex. propres à une lignée de Pseumalion, liste pas encore reçue) : à faire à l'étape des identités, **du côté de l'identité** dans un futur `data/identite.json` (ex. `"reserveeA": ["felin"]`, des `id` de race ou d'origine ; `[]` = tout le monde). Ne pas confondre avec `identitesDonnees` (gratuites, données automatiquement).
- Diem Ancestra : descendant d'un dieu grec (Eras Collision 3.0 : Zeus, Hadès, Héphaïstos ?, Poséidon, Arès, Apollon, Dionysos, Artémis, Athéna ; l'utilisateur dit 7) ; bonus à décider par l'ami.

## Questions en attente

- Le serveur : PocketBase ou autre ? (décision de mon ami)
- Les 2 sets sur 3 contre l'accès selon le niveau de combat.
- Recevoir : le logo en PNG transparent, la bannière, le manuel en PDF, la liste complète des peuples et des identités.
- Les images doivent appartenir au jeu (ou avoir la permission) avant toute vente.
