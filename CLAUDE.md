# Eras-App : application compagnon d'Eras Collision

Application web (HTML, CSS, JavaScript) pour créer et suivre les personnages d'**Eras Collision** (logo « EC »), un jeu de rôle sur table de science-fiction créé par un ami. Elle sert d'abord à un groupe d'environ 20 joueurs, et pourrait être vendue plus tard.

## Comment travailler avec moi (très important)

- Je suis **débutant complet** en programmation et **j'apprends en faisant tout moi-même**.
- **Ne code pas l'application à ma place.** Donne-moi le code morceau par morceau, explique chaque nouvelle notion simplement (avec des comparaisons), et laisse-moi l'écrire.
- Une petite leçon à la fois, terminée par des tâches concrètes. Quand je dis **« check »**, lis mes fichiers et donne-moi un retour : ce qui est réussi, puis des **indices** pour corriger (pas la réponse toute faite).
- Donne-moi parfois des petits défis à faire sans modèle.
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
creer-personnage.html  création de personnage (EN COURS, voir « Où on en est »)
data/faction.json  les 4 factions (id, nom, sigle) ; le champ "resume" est à ajouter
data/poids.json    catégories de poids (pm, res)
data/taille.json   catégories de taille (etendu, accrobatie)
images/logo.jpg    logo EC (le PNG transparent et la bannière sont à recevoir)
```

## Où on en est

- Leçons 1 à 8 terminées : HTML, CSS, JSON, plusieurs pages, premier JavaScript, console, GitHub, écran d'accueil.
- **Leçon 9 (en cours) : page de création de personnage.** But : sur l'accueil, le « + » de la section Personnages mène à `creer-personnage.html`. Sur cette page : un champ pour le nom du personnage, puis le choix d'**une** faction parmi les 4 (boutons radio), chacune avec un petit résumé, puis un bouton « Suivant ».
  - Notion enseignée : les boutons radio (`type="radio"`, même `name="faction"` pour les 4, `value` = l'`id` du JSON, le `<label class="choix">` enveloppe tout pour qu'on touche toute la carte).
  - Mini défi donné : styler `.choix` comme une carte (fond `#2a2531`, padding, résumé `.choix span` plus petit avec `display: block`).
  - **Fait** : `data/faction.json` créé avec les 4 factions ; `creer-personnage.html` créé (copie de `creer-compte.html`, avec le titre et le champ du nom).
  - **Reste à faire** (constaté le 14 novembre 2026, à donner en indices au prochain « check », pas en réponse toute faite) :
    - Ajouter un `"resume"` à chaque faction (résumés à demander à mon ami). Vérifier l'orthographe des `"nom"` (ex. « Fédération Mondiale Replion », sans espace à la fin) et les sigles (FMR, RCH…).
    - Dans `creer-personnage.html` : enlever les champs Poids et Taille copiés de `creer-compte.html` (ils viendront à l'étape Physiologie), ajouter les 4 boutons radio, mettre « Suivant », corriger le lien de retour (vers l'accueil) et le script (`creer-compte.js` ne convient pas ici). Revoir l'`autocomplete` du champ du nom.
    - Dans `accueil.html` : le « + » des Personnages a encore `href="#"` ; les 4 cartes de la section Personnages contiennent maintenant les noms des factions (elles devraient montrer les personnages, pas les factions).
    - Le mini défi `.choix` dans `style.css`.
    - Faire un commit après l'étape.
- **Leçon 10** : installer l'extension **Live Server** dans VS Code, puis lire `data/faction.json` avec JavaScript (`fetch`) pour fabriquer les 4 choix de faction tout seul (au lieu de les écrire à la main dans le HTML).
- Mon ami a changé des choses dans les identités, les peuples, etc. : attendre sa permission et ses nouvelles règles avant d'aller plus loin dans ces parties.
- Ensuite : suite de la création de personnage (Peuple, Physiologie, ADN…), calculs, fiche finale, sauvegarde, registre de combat, puis comptes et partie en temps réel.
- Feuille de route : https://claude.ai/artifact/P5GCnkXKaFx2J956WeTsDt

## Règles d'Eras Collision utiles à l'application

**Création** : Faction → Peuple → Physiologie → ADN → Profession → Identités → Protocole → Fiche finale.

- **Factions** : Fédération Mondiale Replion (FMR), Empire Lunaire, Résistance du Choix Humain (RCH), Coalition Martienne.
- **Peuples** : catégories d'humains, Pseumalions, Replions, Machima… (orthographe correcte : Pseumalion).
- **Physiologie** : âge, sexe, langue parlée, trait unique, catégorie de poids, taille.
- **7 branches d'ADN** (les stats), chacune avec 3 professions :
  - Force : Cosmologue, Écologiste, Physicien
  - Dextérité : Cryptographe, Communicateur, Runner
  - Précision : Biochimiste, Botaniste, Zoologiste
  - Logique : Financier, Mentaliste, Politicien
  - Robustesse : Machiniste, Mécanicien, Transmétallurgien
  - Vitalité : Cuisinier, Musicien, Illustre
  - Vitesse : (aucune profession indiquée)
- **ADN de départ** : le joueur lance 4d6 par branche ; une branche sous 10 peut être relancée. Puis +3 ADN (niveau scénaristique 1) et +3 ADN (niveau combattant 1).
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
| PM | selon la catégorie de poids |
| Étendue, Acro | selon la taille |

**Charges de succès** : 3 cases par branche. À 3 jets réussis dans une branche, on ajoute 3 × l'ADN de cette branche à l'expérience scénaristique, puis on efface les charges.

**Niveaux** :
- Niveau de combat : +5 ADN (max 3 par branche), +1 ADN en Robustesse ou Vitalité, +1 point de compétence. Nouvelle identité de combat tous les 5 niveaux ; point de compétence en plus aux niveaux 5, 10, 15, 20, 25.
- Niveau scénaristique : +1 ADN dans chaque branche, +1 point de profession. Nouvelle identité scénaristique tous les 5 niveaux ; 3 points de compétence scénaristique aux niveaux 10 et 20.

**Identités** : nom, type (scénaristique ou combat), description ; certaines sont réservées à un peuple.

**Protocoles** :
- Une famille (ex. « Transmetal - Blaster ») contient 3 protocoles (Fantassin, Gunstinger, Tireur d'élite).
- Un protocole = Passif + Compétences 1 à 4 + Ultime, chacune de niveau 1 à 3. Le passif s'active dès qu'un point est mis dans le protocole.
- Déblocage : une compétence ne peut jamais avoir un niveau plus haut que la compétence juste avant elle.
- Protocoles utilisables selon le niveau de combat : 1 à 9 → 1, 10 à 19 → 2, 20 à 25 → 3. (À confirmer avec mon ami : j'avais compris « 2 sets sur 3 ».)
- Surchauffe : compétence 1 = 1 tour, 2 = 2 tours, 3 = 3 tours, 4 = 4 tours, Ultime = 1 fois par phase de combat.

**Partage prévu (plus tard)** : les joueurs voient la fiche complète de leurs coéquipiers sans pouvoir la modifier ; le DM voit toutes les fiches en temps réel ; un onglet Bestiaire montre seulement les monstres que le DM a révélés.

## Questions en attente

- Le serveur : PocketBase ou autre ? (décision de mon ami)
- Les 2 sets sur 3 contre l'accès selon le niveau de combat.
- Recevoir : le logo en PNG transparent, la bannière, le manuel en PDF, la liste complète des peuples et des identités.
- Les images doivent appartenir au jeu (ou avoir la permission) avant toute vente.
