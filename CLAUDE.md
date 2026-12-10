# Eras-App : application compagnon d'Eras Collision

Application web (HTML, CSS, JavaScript) pour créer et suivre les personnages d'**Eras Collision** (logo « EC »), un jeu de rôle sur table de science-fiction créé par un ami. Elle sert d'abord à un groupe d'environ 20 joueurs, et pourrait être vendue plus tard.

> **Tout l'historique** (leçons 1 à K9, anciens plans, erreurs vues, décisions détaillées) est dans `HISTORIQUE.md`. Le lire seulement au besoin (chercher un mot précis). Ce fichier-ci doit rester **court** : il est relu à chaque message.

## Comment travailler avec moi (très important)

- Je suis **débutant** en programmation et j'apprends **en construisant l'application**.
- **Donne-moi le code complet**, une étape à la fois (quel fichier, où, le code, ce que je dois voir à l'écran), puis attendre mon « check ».
- **Pas besoin de préciser ce qui est quoi** (balise, variable, fonction : je connais). À la place, **explique le flow** : quelle fonction appelle quelle autre, quand (au chargement, à un clic…), et de quelles variables ou données elle a besoin. Un petit schéma des appels avec des flèches est bienvenu.
- **À la fin de chaque étape : un résumé de la prochaine** (ce qu'elle va faire et pourquoi).
- **Pas d'exercices, pas de défis, pas de quiz.**
- **Pour chaque changement, donner le numéro de ligne** où il se trouve (ex. « `combat.js`, ligne 1853 »), et **présenter les changements du bas vers le haut** dans chaque fichier (le plus bas d'abord), pour que les numéros de ligne restent justes pendant que j'écris. Toujours vérifier les numéros dans le fichier actuel avant de les donner.
- Quand je dis **« check »**, lis mes fichiers, dis-moi ce qui est réussi, puis **donne directement la correction** (la ligne exacte), avec l'explication de l'erreur.
- On parle **en français**, l'application est **en français**. Messages à l'utilisateur à l'infinitif (« Choisir un nom d'utilisateur. »).
- J'utilise VS Code (Live Server), GitHub Desktop, Windows, et parfois deux ordinateurs. Rappelle-moi de faire un **commit** après chaque étape.
- Quand je joue et que j'envoie des règles, **les noter ici sans toucher au code**.
- Garder ce fichier à jour, **court** : remplacer l'ancien par le nouveau, ne pas empiler l'historique (il va dans `HISTORIQUE.md` s'il faut le garder).

## Choix du projet

- **D'abord pour tablettes et téléphones** : une colonne, gros boutons, `font-size: 16px` minimum dans les champs. Sur grand écran (`min-width: 900px`), la fiche de combat passe en 2 colonnes.
- **Les règles du jeu sont dans des fichiers JSON** (`data/`), jamais écrites dans le code.
- **Pas de lanceur de dés** : l'application affiche les dés à lancer (ex. « 3D8 + 2 »), les joueurs lancent leurs vrais dés et entrent les résultats.
- Conventions : fichiers, dossiers, `id` et étiquettes JSON **en minuscules, sans accent ni espace**. Seules les valeurs `"nom"` gardent majuscules et accents. `null` = « pas de valeur ».
- **Toujours arrondir en faveur du joueur** (bonus et soins vers le haut avec `Math.ceil`, dégâts reçus vers le bas avec `Math.floor`).
- **Serveur pas encore choisi** (PocketBase sur l'ordinateur de l'ami est proposé). Tout le code qui parle au serveur ira dans **un seul fichier** `serveur.js`. Jamais de mots de passe faits maison. On joue toujours dans la même pièce (Wi-Fi).
- `confirm()` et `prompt()` gardés pour l'instant (à remplacer par un `<dialog>` si l'ami le demande).

## Les fichiers

**Pages de création** (chacune avec « Suivant », dans cet ordre) : `creation-faction` → `creation-race` → `creation-origine` (sautée si la race n'a pas d'origines) → `creation-personnage` (nom, niveaux, taille, poids, sexe) → `creation-adn` → `creation-identite` → `creation-protocole` → `fiche.html` (fiche en cours + « Terminer le personnage »). Chaque page = `.html` + `.js` du même nom.

**Autres pages** : `index.html` (fausse connexion, `connexion.js`), `creer-compte`, `accueil` (liste des personnages, « + »), `personnage.html?id=` (fiche détaillée en lecture seule : Modifier, Supprimer), `combat.html?id=` (fiche de combat), pages de lecture `race.html?id=`, `faction.html?id=`, `protocole.html?id=`.

**Fichiers partagés** : `outils.js` (chargé en premier : `lireDonnee`, `personnageAffiche`, calculs d'ADN et de valeurs, distributeur de points, `trouverChoix`, `afficherValeurs`, `afficherActions`, `fabriquerGrille`, `calculerParNdc`, `regrouperDes`, `nomsPar`, listes de clés, `viderCreation`, `copierDansCarnet`…), `affichage-fiche.js` (affichage de la fiche, partagé par `fiche.html` et `personnage.html`), `style.css`.

**Données (`data/`)** : `faction`, `race` (permis, `bonusAdn`, `adnADistribuer`, `origines`, `typeEntite`), `origine-diem`/`-pseumalion`/`-replion`, `taille`, `poids`, `sexe`, `adn` (7 branches, couleurs, action mineure et action rapide de branche), `regle` (dés de l'ADN), `niveau` (toutes les règles de niveau et de tour de combat), `valeur` (formules des valeurs calculées), `identite`, `profession` (structure seulement), `protocole`, `type-degat`, `update`, `action-mineure`, `action-tour`, `arme`, `sorte-arme`, `accessoire`.

**Le carnet (`localStorage`)** :
- Création en cours : une clé par choix (`faction`, `race`, `origine`, `nom`, `niveauCombat`, `adn`, `pointsRace`, `identites`, `protocole`…), effacées par `viderCreation()`.
- `"personnages"` : la liste des personnages terminés (`id` = `Date.now()`). `"idEnModification"` quand on modifie un personnage.
- `"combat-" + id` : l'état du combat d'un personnage (`etat`) ; `"journal-" + id` : son journal (liste de phases).

**`combat.js` (environ 2 400 lignes)** : le modèle à suivre : un clic change `etat` → `enregistrerEtat()` → `afficherEtat()`, qui redessine tout (`afficherSurchauffes`, `afficherTour`, `afficherUpdates`, `afficherMineures`, `afficherMineuresEnPlus`, `afficherMajeuresEnPlus`, `afficherObjectifs`, `afficherEquipement`…). Toute nouvelle étiquette de `etat` doit être ajoutée à **5 endroits** : `etatDeDepart`, `nouvellePhase`, `commencerTour` et/ou `terminerTour` si elle se remet à zéro, et la réparation des anciens états dans `demarrerEtat` (`=== undefined`).

## Où on en est (4 décembre 2026)

**Fait** : toute la création, la sauvegarde de plusieurs personnages, la fiche détaillée, Modifier/Supprimer, et la fiche de combat jusqu'à :
- état du combat (armure, vitalité, PM, JDC, Durabilité avec − / +, plafonnés selon `niveau.json` > `valeursPlafonnees`) ;
- recevoir des dégâts (calcul automatique) et des soins/réparations ;
- updates avec compteurs ; journal par phase ;
- « Début du tour » / « Terminer le tour », aide-mémoire du tour, contre-attaque ;
- compétences (une par majeure, surchauffe dès « Infliger » ou « Échec », multi-cibles avec « Nombre d'ennemis ») ;
- actions mineures (plusieurs fois, coût, Réussie/Ratée pour `"contreEnnemi"`), 20 sur une mineure ou une majeure, échange de la majeure ;
- objectifs des ultimes (« 23 / 50 ») ;
- préparation du combat : arme (de la sorte du protocole) et accessoire.

**En cours : les armes de ceinture.** Décidé (4 décembre 2026) : **une seule sorte** par combat, choisie dans la préparation du combat ; la quantité = **`maxParCombat`** (pas d'inventaire pour l'instant) ; armes **de test** (`test-grenade`, `test-couteau`) en attendant la vraie liste.
- **Ceinture A ✅ (4 décembre 2026, après 2 corrections : ancien bloc « arme-ceinture » en double dans `action-mineure.json`, écoute `choixCeinture` oubliée)**. L'utilisateur a ajouté une 3e arme, **Clé de coffre** (1D6 normal, max 3, « désactive l'armure d'un ennemi pour un tour »). Détail : `data/arme-ceinture.json` ; `select#choix-ceinture` + `p#description-ceinture` ; `etat.equipement.ceinture` et `etat.ceintureRestantes` ; `ceintures`, `maxCeinture()`, `choisirCeinture()` ; dans `action-mineure.json`, « Lancer une arme de ceinture » a `"effet": { "ceintureRestantes": -1 }`, `"effetMemeRatee": true` (lancée même ratée) et `"texteVide"` ; `effetImpossible(action)` bloque le bouton à 0 ; « Annuler une fois » rend l'arme (par `gains`).
- **Ceinture B (donnée le 4 décembre 2026)** : `"lanceCeinture": true` dans `action-mineure.json` ; `lancerEnPause`, `lancerCeinture(idAction)` (fausse compétence `{ id, nom, des, typeDegat, branche: null }`, `aLancer.ceinture = true`), `reprendreLancer()` ; `zonesLancer[action.id] = bloc` ; « Échec » caché pour une arme. Demandé : « Réussie » ouvre la boîte « Lancer » avec les dés de l'arme, **sans surchauffe** et sans toucher à la compétence du tour ; le journal nomme l'arme.

**Demandé (4 décembre 2026), étape après Ceinture B : « Commencer le combat »**. L'arme, l'accessoire et l'arme de ceinture sont **bloqués jusqu'au prochain combat**. Plan : bouton `#bouton-commencer` dans la préparation ; `etat.combatCommence` (true/false, 5 endroits) ; une fois commencé, les menus sont cachés et l'équipement choisi s'affiche dans un **tiroir qu'on peut fermer** (`<details>` « Équipement » : arme, accessoire, arme de ceinture avec « Restantes ») ; « Nouvelle phase de combat » remet `combatCommence = false` et rouvre la préparation.

**Demandé aussi (4 décembre 2026), à faire avec « Commencer le combat » (même principe de tiroir)** : la boîte **Updates** devient un tiroir qu'on peut fermer ; **fermé**, une petite ligne sous le titre montre les updates actives avec leur **pastille de couleur**, sans la description. **Pareil pour « Mon tour »** (trop gros) : un tiroir qu'on peut fermer (idée : fermé, le titre garde l'essentiel, ex. « Mon tour (en cours) » ; le bouton Début/Terminer le tour reste visible si possible).

**Demandé (4 décembre 2026) : les dégâts Cybernétiques en plusieurs instances.** Ils s'appliquent sur **plusieurs tours actifs** (d'ennemis et/ou d'alliés). Il faut entrer **le nombre de tours** (d'instances) **quand on les reçoit** et **quand on les donne**. Idée : en recevant, le montant et le nombre d'instances sont gardés dans `etat` ; un rappel « Cybernétique : 2 instances restantes » avec un bouton « Appliquer une instance » (même calcul que « Recevoir ») ; en donnant, le journal note « × N tours ». **Confirmé** : chaque instance fait **le même montant** ; la **première s'applique tout de suite** ; une instance par **tour actif de n'importe qui** (ennemi ou allié) → sans serveur, un **bouton « Appliquer une instance »** que le joueur touche lui-même.

**Ensuite, dans cet ordre** :
1. Finir la fiche de combat : consommables (Backup, Trousse d'urgence), actions rapides (une fois par combat), la lutte (attendre toutes ses options), charges des identités « par tour actif / tour de combat ».
2. **Découper `combat.js`** en plusieurs fichiers (décidé le 4 décembre 2026, **seulement quand la fiche de combat est finie**). Idée : `combat-etat.js`, `combat-tour.js`, `combat-competences.js`, `combat-lancer.js`, `combat-mineures.js`, `combat-degats.js`, `combat-updates.js`, `combat-journal.js`, `combat-equipement.js`, puis `combat.js` qui démarre tout ; chargés dans l'ordre dans `combat.html`.
3. **Montée de niveau** d'un personnage terminé.
4. **Boutons −10 −1 +1 +10** au lieu des champs à remplir, **dans une branche à part** (idée de l'utilisateur et de l'ami ; à préciser : quelles valeurs ; les pas dans le JSON).
5. Fiche scénaristique (jets d'interaction, optique, charges de succès, inventaire, professions).
6. Identités des Pseumalions par lignée + Chimère Mécanique (étape L, attendre les nouvelles lignées).
7. Plus tard : serveur, partage des fiches, vue du DM, campagnes, bestiaire, F5c (« retiré du manuel »), fiche vide pour les personnages existants.

## Règles d'Eras Collision utiles

### Création et personnage
- **Ordre** : Faction → Race → Origine → Nom, niveaux, taille, poids, sexe → ADN → Identités → Protocole → Fiche.
- **Factions** : Fédération Mondiale Replion (FMR), Empire Lunaire (EL), Résistance du Choix Humain (RCH), Coalition Martienne (CM).
- **Races** : Humain (+5 ADN à distribuer), Lunestrien (+3 Vitesse), Stellarien (+3 Dextérité), Pseumalion (bonus selon sa lignée), Replion (une pièce par groupe : base de données, bras gauche, bras droit, jambe gauche, jambe droite, dispositif dorsal, composite), Diem Ancestra (descendant d'un dieu grec ; pas de familles Transmetal ; ses protocoles viennent de sa divinité ; détails à venir). Replion et Pseumalion = entités **robotiques**, les autres **organiques**.
- **ADN** : 4d6 lancés 7 fois (totaux de 10 à 24), chaque total placé sur la branche voulue. Pas de relance après confirmation. 7 branches : Force (rouge), Dextérité (violet), Précision (orange), Logique (vert), Robustesse (argent), Vitalité (or), Vitesse (bleu). **Modificateur = ADN ÷ 10** sans décimales. Fiche : Dés · Distribués · Bonus = Total.
- **Niveaux** (combat et scénaristique, entrés à la création, max 25) :
  - scénaristique : +1 ADN dans chaque branche, +1 point de profession (3 au niveau 10), identité scénaristique aux niveaux 1, 5, 10, 15, 20, 25 ;
  - combat : +5 ADN à distribuer (max 3 par branche par niveau) + 1 en Robustesse ou Vitalité, 1 point de protocole (2 aux multiples de 5), identité de combat aux niveaux 1, 5, 10, 15, 20, 25.
- **Points d'ADN bonus** (DM, objets) : un nombre, puis distribuer.
- **Valeurs calculées** (`valeur.json`) : Armure = ADN Rob + mod. Rob ; Vitalité = ADN Vit + mod. Vit ; Régénération = mod. Vit ; Durabilité = mod. Rob ; Résistance = mod. Rob + RES du poids (peut être négative : augmente les dégâts) ; DMG = mod. Force × 2 ; JDC = mod. Logique ; PM = PM du poids + mod. Vitesse ; Acrobatie = acro de la taille + mod. Dex ; Étendue (taille) ; Esquive = 1 ; Initiative = ADN Vitesse + mod. Vitesse.
- **Identités** : scénaristiques (n'agissent qu'en phase scénaristique) ou de combat (qu'en combat) ; `reserveeA`, `charges` (`par` : cycle, phase, tourActif, tourCombat), `bonusAdn`, `bonusValeurs`.
- **Protocoles** : une famille = 3 protocoles ; le joueur en a au plus **2**, le 2e à partir du niveau de combat 10. Un protocole = passif + compétences 1 à 4 + ultime, chacune NDC 0 à 3, jamais plus haut que la compétence d'avant. Surchauffe : compétence 1 à 4 = 1 à 4 tours ; ultime = 1 fois par phase, après son **objectif** (ex. 50 points soignés). L'arme équipée doit être de la sorte du protocole (ex. Dayser).

### Combat
- **Tour actif** : 1 action majeure (une compétence), **2 actions mineures** (`mineuresParTour`), 1 action de profession, un déplacement (PM), des JDC. Ordre selon l'initiative.
- **PM** reviennent au maximum à chaque début de tour ; ils peuvent dépasser le maximum (Sprint). **JDC** : pour toute la phase, ne dépassent pas le maximum (Focus non plus). **Durabilité** : revient seulement à une nouvelle phase ; ne dépasse pas le maximum (Consolidation non plus), **sauf Barrière** (action rapide de Robustesse : +5, peut dépasser).
- **Nouvelle phase de combat** : tout est remis à neuf (updates retirées, JDC, Dura, surchauffes, objectifs…) **sauf l'armure et la vitalité** (on se soigne en phase scénaristique).
- **Surchauffe** : posée dès « Infliger » ou « Échec », −1 à chaque « Début du tour », utilisable à 0. Hors de son tour : aucune compétence, sauf en **Contre-attaque** (surchauffe immédiate, pas de critique).
- **Critiques** : un 20 au d20 sur une action mineure = +2 mineures ; sur une majeure = +1 majeure (une **autre** compétence) ; en chaîne ; perdues à la fin du tour. On peut **échanger sa majeure contre 2 mineures**, au plus 1 fois par tour.
- **Multi-cibles** (Maestria, Mach 5) : un lancer et une défense par ennemi ; un 20 contre n'importe lequel = +1 majeure.
- **Attaque** : l'attaquant décrit, le défenseur choisit sa défense ; chacun 1d20 + bonus ; égalité = le défenseur gagne. Contre-attaque : battre l'attaquant 2 fois.
- **Dégâts reçus** (`type-degat.json`) : +20 % selon l'entité (avant la Résistance) → −20 % par point de Durabilité (environnemental) → Résistance (seulement s'il reste de l'armure ; pas pour Vorace ni Cybernétique) → armure d'abord, puis vitalité (Vorace : directement la vitalité). Vitalité 0 à −10 = inconscient (perd ses updates) ; −11 ou moins = mort.
  - Types : Normal ; Cybernétique (+20 % robotique, pas de Bloque) ; Environnemental (Durabilité) ; Psychologique (+20 % organique, pas de Lutte) ; Vorace (pas de Contre-attaque).
  - **DMG** s'ajoute seulement aux dégâts normaux et environnementaux.
- **Updates** (`update.json`, 4 catégories : bénéfique, incapacitant, malicieux, mobilité) : réappliquée = compteur remis au départ, pas d'empilement.
- **Actions mineures** (`action-mineure.json`) : Consolidation, État défensif (2), Démolition, Lutte offensive, Provocation, Focus, Sprint, Accélération (2), Changement de protocole, consommable, arme de ceinture ; plus l'action mineure de la (des) branche(s) la plus haute. Celles **contre un ennemi** peuvent rater : elles coûtent quand même l'action.
- **Actions rapides** (une fois par combat, branche la plus haute, condition d'activation) : Interruption (Force), Déflexion (Dex), Riposte (Préc), Surperception (Logique), Barrière (Rob), Vigueur (Vit), Hypervitesse (Vitesse). Détails dans `HISTORIQUE.md`.
- **La lutte** (notée en jouant, pas codée) : gagner une lutte de plus de 10 = lutte **maintenue** : la cible ne peut plus se déplacer ni Éviter, jusqu'au début du tour (de qui ? à préciser), et doit dépenser une action mineure pour se libérer (jet ? à préciser). Option 2 : le lutteur dépense une mineure pour se déplacer avec la cible (avec ses PM ? à préciser). Attendre les autres options.
- **Équipement** : 1 arme + 1 accessoire choisis au début du combat, impossibles à changer pendant. Consommables : 1 mineure chacun (Backup premium : 2). **Backup** 10 % / **Backup +** 20 % / **Backup premium** 30 % de l'armure totale, 3 charges (à l'activation, puis aux 2 tours actifs suivants). **Trousse d'urgence** : 5 vitalité + `Math.ceil(niveau de combat / 2)`. Armes de ceinture : 1 mineure, quantité maximale par combat. L'inventaire se gère sur la future fiche scénaristique.

### Phase scénaristique (pour plus tard)
- Jet d'interaction 1d20 : le DM choisit la branche et l'**optique** (Ridicule 1–10, Facile 11–20, Simple 21–30, Manœuvre 31–40, Complexe 41–50, Exigeant 51–60, Difficile 61–70, Intense 71–80, Épique 81–90, Irréel 91+). Chiffre à faire = 10, +2 par palier d'optique au-dessus du palier de l'ADN, −2 par palier en dessous. Réussi = une **charge de succès** (3 par branche → +3 × ADN à l'expérience scénaristique).
- Divergence : écart de 30 ou plus = le plus haut gagne ; sinon 1d20 + mod., égalité = le joueur gagne.
- Ne pas programmer la limite de jets par heure pour l'instant.

## Questions en attente

- **Protocoles entrés par Claude (10 décembre 2026)** : familles Gladiateur (Chevalier Mécanique, Mirmillon), Jäger (Pisteur, Trappeur, Cavalier Sauvage), Sismique (Séismancien) dans `protocole.json` + 5 sortes dans `sorte-arme.json`. À recevoir : pages de Damoclès, Cristallin, Forestier, description de la famille Sismique, **difficultés** (toutes à `null`). À trancher : type de dégât du Pisteur (change selon la flèche, mis à `"normal"`), branche du Cavalier Sauvage (rouge + orange, mis à Force), objectif de Jägermeister (escouade entière, `null`), sorte « Lance ou Gantelet de Combat » (un seul `id` pour l'instant), type du 1D4 de Bienvenue sur Gomotun (mis environnemental), Tranche Balançoire (seulement l'instance 1 dans `des`).

- Le serveur : PocketBase ou autre ? (décision de l'ami)
- Armes de ceinture : la vraie liste (nom, dés, type, quantité par combat).
- La lutte : les autres options et les « à préciser ».
- Activations de Surperception, Vigueur, Riposte.
- Lignées des Pseumalions et leurs 3 identités ; bonus des dieux du Diem ; descriptions des races.
- Le logo en PNG transparent, la bannière, le manuel en PDF. Les images doivent appartenir au jeu avant toute vente.
