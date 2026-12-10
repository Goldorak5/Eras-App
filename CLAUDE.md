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

**La fiche de combat = 15 fichiers** (découpée par Claude le 10 décembre 2026), chargés **dans cet ordre** par `combat.html` : `combat-elements.js` (tous les `getElementById`) → `combat-journal.js` → `combat-etat.js` (**le cœur** : `etat`, `enregistrerEtat`, `afficherEtat`, `etatDeDepart`, `nouvellePhase`, `demarrerEtat`) → `combat-degats.js` → `combat-updates.js` → `combat-tour.js` → `combat-protocoles.js` → `combat-majeures.js` → `combat-lancer.js` → `combat-identites.js` → `combat-mineures.js` → `combat-consommables.js` → `combat-equipement.js` → `combat-rapides.js` → `combat.js` (seulement le démarrage). Chaque fichier commence par un en-tête qui explique son rôle et son flow. **Règle** : un `addEventListener(..., maFonction)` va dans le même fichier que `maFonction` (ou plus loin). Le modèle à suivre : un clic change `etat` → `enregistrerEtat()` → `afficherEtat()`, qui redessine tout. Toute nouvelle étiquette de `etat` va à **5 endroits** : `etatDeDepart`, `nouvellePhase`, `commencerTour` et/ou `terminerTour` (dans `combat-tour.js`) si elle se remet à zéro, et la réparation dans `demarrerEtat` (`=== undefined`).

## Où on en est (10 décembre 2026)

**Fait** : toute la création, la sauvegarde de plusieurs personnages, la fiche détaillée, Modifier/Supprimer, le site en ligne (**https://goldorak5.github.io/Eras-App/**, GitHub Pages : chaque Push origin le met à jour), et la fiche de combat :
- état du combat, dégâts reçus (calcul automatique), soins/réparations, updates, journal par phase ;
- tour (Début / Terminer), contre-attaque, compétences (surchauffe, multi-cibles, multi-zones), critiques, échange de la majeure, objectifs des ultimes ;
- actions mineures (coût, Réussie/Ratée), changement de protocole (protocole actif, l'autre grisé) ;
- ordre de la colonne de gauche : **Updates** (tout en haut), **préparation du combat** (protocole, arme, accessoire, arme de ceinture) + bouton **« Commencer le combat »** (bloque la préparation, débloque « Début du tour ») ; ensuite la préparation se cache et un tiroir **Équipement** (au-dessus des identités) la résume ; « Nouvelle phase » la fait revenir ;
- bonus de l'équipement : `bonusAdn` (dans `calculerAdnTotal` par `bonusEquipement`), `bonusDegats` (ligne « Équipement : + 1D6 Vorace, à infliger à part »), `identitesDonnees` (ex. Suspension) ;
- **consommables** : toutes les sortes à la fois (`etat.consommablesRestants` et `etat.chargesConsommable` = un tiroir par id), menu « Consommable à utiliser » sous les actions mineures ;
- **actions rapides** (une fois par phase, `etat.rapidesUtilisees`) : Barrière +5 Dura, Surperception remplit les JDC, Vigueur soigne mod. Vit + mod. Rob + 1 par tour actif restant (demandé par `prompt`).

**Fiche de combat finie par Claude le 10 décembre 2026** (l'utilisateur l'a demandé) : charges des identités (`etat.chargesIdentites`, remises selon `par`) + bouton « Nouveau tour de combat » ; la lutte (`etat.lutteEnCours`, mineures « Déplacer le personnage lutté » et « Maintenir la lutte », `requiertLutte`, bouton « Fin de la lutte ») ; Cybernétique en plusieurs instances (`plusieursInstances` dans `type-degat.json`, `etat.cyberInstances`, bouton « Appliquer une instance » ; en donnant, « × N instances » au journal) ; charges de l'équipement (`etat.chargesEquipement`, `retireUpdate`) dans le tiroir Équipement ; tiroirs Updates (fermé : pastilles) et Mon tour (fermé : « Mon tour (en cours) », Début du tour et Contre-attaque restent visibles).

**Ensuite, dans cet ordre** :
1. **Montée de niveau** d'un personnage terminé.
2. **Boutons −10 −1 +1 +10** au lieu des champs à remplir, **dans une branche à part**.
3. Fiche scénaristique (jets d'interaction, optique, charges de succès, inventaire, professions).
4. Identités des Pseumalions par lignée + Chimère Mécanique (attendre les nouvelles lignées).
5. Plus tard : serveur, partage des fiches, vue du DM, campagnes, bestiaire, fiche vide pour les personnages existants.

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
- **Tour actif** = le tour d'**un** personnage ; **tour de combat** = tous les personnages du combat ont joué. Les « tours actifs restants » dépendent du nombre de personnages : l'application les **demande** (ex. Vigueur : +1 réparation et +1 soin par tour actif restant, appliqués d'un coup pour l'instant).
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
- **Actions rapides** (une fois par combat, branche la plus haute, condition d'activation) : Interruption (Force), Déflexion (Dex), Riposte (Préc), Surperception (Logique), Barrière (Rob), Vigueur (Vit), Hypervitesse (Vitesse). Détails dans `HISTORIQUE.md`. **Interruption, Déflexion, Riposte, Hypervitesse** et les activations de Surperception et Riposte se jouent **sur la table** (l'application note seulement « Utilisée »).
- **La lutte** : une fois la lutte réussie, le lutteur peut faire **seulement 2 choses** : 1) **déplacer** le personnage lutté, 2) **maintenir** la lutte (10 décembre 2026). Gagner une lutte de plus de 10 = lutte maintenue : la cible ne peut plus se déplacer ni Éviter, et doit dépenser une action mineure pour se libérer.
- **Équipement** : 1 arme + 1 accessoire choisis au début du combat, impossibles à changer pendant. **Consommables : on peut apporter toutes les sortes**, par phase : **Backup 5**, **Backup + 3**, **Backup premium 1**, **Trousse d'urgence 3** ; 1 mineure chacun (Backup premium : 2). Backup 10 % / Backup + 20 % / Backup premium 30 % de l'armure totale, 3 charges (à l'activation, puis aux 2 tours actifs suivants). Trousse d'urgence : 5 vitalité + `Math.ceil(niveau de combat / 2)`. Armes de ceinture : 1 mineure, quantité maximale par combat. **Pas d'autres armes, armes de ceinture ni accessoires pour l'instant.**

### Phase scénaristique (pour plus tard)
- Jet d'interaction 1d20 : le DM choisit la branche et l'**optique** (Ridicule 1–10, Facile 11–20, Simple 21–30, Manœuvre 31–40, Complexe 41–50, Exigeant 51–60, Difficile 61–70, Intense 71–80, Épique 81–90, Irréel 91+). Chiffre à faire = 10, +2 par palier d'optique au-dessus du palier de l'ADN, −2 par palier en dessous. Réussi = une **charge de succès** (3 par branche → +3 × ADN à l'expérience scénaristique).
- Divergence : écart de 30 ou plus = le plus haut gagne ; sinon 1d20 + mod., égalité = le joueur gagne.
- Ne pas programmer la limite de jets par heure pour l'instant.

## Questions en attente

- **Protocoles entrés par Claude** (Gladiateur, Jäger, Sismique) : à recevoir : pages de Damoclès, Cristallin, Forestier, description de la famille Sismique. **Pas besoin** : les difficultés, le type du Pisteur (aucun personnage ne l'a). Choix laissés à Claude (gardés) : Cavalier Sauvage en Force, Jägermeister sans objectif, « Lance ou Gantelet de Combat » = une sorte, Bienvenue sur Gomotun environnemental.
- Le serveur : PocketBase ou autre ? (décision de l'ami)
- La lutte : coût en actions mineures de « Déplacer » et « Maintenir » (mis à 1 mineure chacun par Claude, à confirmer).
- Lignées des Pseumalions et leurs 3 identités ; bonus des dieux du Diem ; descriptions des races.
- Le logo en PNG transparent, la bannière, le manuel en PDF. Les images doivent appartenir au jeu avant toute vente.
