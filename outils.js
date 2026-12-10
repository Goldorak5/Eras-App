// ----------------------------------- Où lire les données ---------------------------------

// Le personnage sauvegardé qu'on regarde (null = on lit le carnet de création)
let personnageAffiche = null;

// Les bonus d'ADN de l'équipement (ex. { dexterite: 3 })
// Vide partout, sauf sur la fiche de combat (l'arme et l'accessoire choisis)
let bonusEquipement = {};
// Rapporte la donnée d'une clé, sous forme de texte, comme localStorage.getItem :
// - dans le personnage affiché, s'il y en a un ;
// - sinon, dans le carnet de création.
// Rapporte null si la donnée n'existe pas.
function lireDonnee(cle) {
  // 1. Aucun personnage affiché : on lit le carnet, comme avant
  if (personnageAffiche === null) {
    return localStorage.getItem(cle);
  }

  // 2. On lit dans le personnage affiché
  const valeur = personnageAffiche[cle];
  if (valeur === null || valeur === undefined) {
    return null;
  }

  // 3. Un texte reste un texte ; un nombre, un objet ou une liste sont réécrits en texte
  if (typeof valeur === "string") {
    return valeur;
  }
  return JSON.stringify(valeur);
}

// ----------------------------------- Outils partagés par plusieurs pages ---------------------------------

// Rapporte ce que donne une option d'origine (ex. « +3 Dextérité, +3 Vitesse »)
// option : l'option à décrire
// branches : la liste des branches d'ADN (lue dans adn.json)
function decrireOption(option, branches) {
  const parties = [];

  // 1. Les bonus d'ADN, dans l'ordre des branches
  for (const branche of branches) {
    const points = option.bonusAdn[branche.id];
    if (points !== undefined) {
      parties.push("+" + points + " " + branche.nom);
    }
  }

  // 2. Les identités données
  for (const identite of option.identitesDonnees) {
    parties.push("Identité : " + identite);
  }

  // 3. Les points de profession
  for (const idProfession in option.pointsProfession) {
    const points = option.pointsProfession[idProfession];
    parties.push("+" + points + " point de profession : " + idProfession);
  }

  // 4. Rien du tout ? (ex. les dieux, en attendant les règles)
  if (parties.length === 0) {
    return "Bonus à venir.";
  }

  return parties.join(", ");
}

// ----------------------------------- Le total des bonus fixes ---------------------------------

// Ajoute les points d'un petit bonus dans le grand total
// total : l'objet qui ramasse tout (ex. { dexterite: 2 })
// bonusAAjouter : le bonus à ajouter (ex. { dexterite: 2, vitesse: 1 })
function ajouterBonus(total, bonusAAjouter) {
  for (const idBranche in bonusAAjouter) {
    // Si cette branche n'a encore rien dans le total, elle commence à 0
    if (total[idBranche] === undefined) {
      total[idBranche] = 0;
    }
    total[idBranche] = total[idBranche] + bonusAAjouter[idBranche];
  }
}

// Rapporte le total des bonus fixes de la race et de l'origine choisies
// (ex. { dexterite: 4, vitalite: 3, logique: 1, precision: 1 })
async function calculerBonusRace() {
  const bonus = {};

  // 1. On cherche la race choisie
  const idRace = lireDonnee("race");
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  let raceChoisie = null;
  for (const race of races) {
    if (race.id === idRace) {
      raceChoisie = race;
    }
  }
  if (raceChoisie === null) {
    return bonus;
  }

  // 2. Le bonus de la race elle-même (ex. +3 Vitesse pour le Lunestrien)
  ajouterBonus(bonus, raceChoisie.bonusAdn);

  // 3. Pas d'origine pour cette race, ou pas encore choisie : on s'arrête là
  const texteOrigine = lireDonnee("origine");
  if (raceChoisie.origines === null || texteOrigine === null) {
    return bonus;
  }
  const origine = JSON.parse(texteOrigine);

  // 4. Le bonus de chaque option choisie dans l'origine
  const reponseOrigines = await fetch(raceChoisie.origines);
  const groupes = await reponseOrigines.json();

  for (const groupe of groupes) {
    for (const option of groupe.options) {
      if (origine[groupe.id] === option.id) {
        ajouterBonus(bonus, option.bonusAdn);
      }
    }
  }

  return bonus;
}

// ----------------------------------- Les points distribués ---------------------------------

// Les clés du carnet où sont rangés les points distribués par le joueur
const clesPointsDistribues = [
  "pointsRace",
  "pointsCombat",
  "pointsRobVit",
  "pointsBonusAdn",
];

// Rapporte la somme de tous les points distribués, branche par branche
// (ex. { force: 4, robustesse: 1, ... })
function calculerDistribues() {
  const points = {};
  for (const cle of clesPointsDistribues) {
    const texte = lireDonnee(cle);
    if (texte !== null) {
      ajouterBonus(points, JSON.parse(texte));
    }
  }
  return points;
}

// ----------------------------------- Le bonus scénaristique ---------------------------------

// Rapporte le bonus du niveau scénaristique : +1 dans chaque branche par niveau
async function calculerBonusScenario() {
  const bonus = {};

  // 1. Le niveau scénaristique (aucun bonus s'il n'est pas encore écrit)
  const texteNiveau = lireDonnee("niveauScenario");
  if (texteNiveau === null) {
    return bonus;
  }
  const niveauScenario = Number(texteNiveau);

  // 2. Les règles des niveaux et les branches
  const reponseNiveau = await fetch("data/niveau.json");
  const regles = await reponseNiveau.json();
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();

  // 3. Le même bonus dans chaque branche
  for (const branche of branches) {
    bonus[branche.id] = regles.scenario.adnChaqueBranche * niveauScenario;
  }
  return bonus;
}

// Rapporte tous les bonus fixes : race, origine et niveau scénaristique
async function calculerBonusTotal() {
  const bonus = await calculerBonusRace();
  const bonusScenario = await calculerBonusScenario();
  ajouterBonus(bonus, bonusScenario);
  return bonus;
}

// ----------------------------------- Le total de l'ADN ---------------------------------

// Rapporte le total de chaque branche : dés + points distribués + bonus
// (ex. { force: 26, dexterite: 18, ... }), ou null si l'ADN n'est pas encore lancé
async function calculerAdnTotal() {
  // 1. Les dés
  const texteAdn = lireDonnee("adn");
  if (texteAdn === null) {
    return null;
  }
  const adn = JSON.parse(texteAdn);

  // 2. Tous les points distribués (race, combat, Robustesse ou Vitalité)
  const points = calculerDistribues();

  // 3. Tous les bonus fixes (race, origine, niveau scénaristique)
  const bonus = await calculerBonusTotal();

  // 4. On additionne, branche par branche
  const total = {};
  for (const idBranche in adn) {
    const des = adn[idBranche];
    const distribues = points[idBranche] || 0;
    const bonusBranche = bonus[idBranche] || 0;
    const bonusObjet = bonusEquipement[idBranche] || 0;
    total[idBranche] = des + distribues + bonusBranche + bonusObjet;
  }
  return total;
}

// ----------------------------------- Le calcul d'une valeur ---------------------------------

// Suit la recette d'une valeur de valeur.json et rapporte le résultat
// valeur : une valeur de valeur.json (ex. l'Armure)
// adnTotal : le total de chaque branche (ex. { robustesse: 22, ... })
// poids : la catégorie de poids choisie (de poids.json), ou {} si aucune
// taille : la taille choisie (de taille.json), ou {} si aucune
// Rapporte un nombre, ou null s'il manque quelque chose
function calculerValeur(valeur, adnTotal, poids, taille) {
  let resultat = 0;

  for (const terme of valeur.calcul) {
    // 1. On trouve le nombre de ce terme, selon sa source
    let nombre = null;
    if (terme.source === "adn") {
      nombre = adnTotal[terme.branche];
    }
    if (terme.source === "mod") {
      nombre = Math.floor(adnTotal[terme.branche] / 10);
    }
    if (terme.source === "poids") {
      nombre = poids[terme.etiquette];
    }
    if (terme.source === "taille") {
      nombre = taille[terme.etiquette];
    }
    if (terme.source === "fixe") {
      nombre = terme.nombre;
    }

    // 2. Il manque ce nombre (ex. l'acrobatie du Titanesque) : pas de résultat
    if (nombre === null || nombre === undefined) {
      return null;
    }

    // 3. On l'ajoute, multiplié si la recette le demande (sinon × 1)
    resultat = resultat + nombre * (terme.fois || 1);
  }

  return resultat;
}

// ----------------------------------- Le distributeur de points (réutilisable) ---------------------------------

// Un distributeur est un objet qui garde tout ce qu'il doit savoir :
//   total : combien de points il faut placer (ex. 5)
//   maxParBranche : le maximum dans une même branche (null = pas de limite)
//   points : les points placés (ex. { force: 2, vitesse: 3 })
//   compteur : l'élément où écrire « Points à distribuer : … »

// Fabrique une ligne pour chaque branche, dans la liste donnée
// distributeur : la feuille de pointage (voir plus haut)
// branches : les branches à montrer (de adn.json)
// liste : l'élément de la page où mettre les lignes
function fabriquerDistributeur(distributeur, branches, liste) {
  for (const branche of branches) {
    fabriquerLigneDistributeur(distributeur, branche, liste);
  }
  afficherRestants(distributeur);
}

// Fabrique la ligne d'une branche : boule, nom, −, chiffre, +
function fabriquerLigneDistributeur(distributeur, branche, liste) {
  // Si cette branche n'a encore aucun point, elle commence à 0
  if (distributeur.points[branche.id] === undefined) {
    distributeur.points[branche.id] = 0;
  }

  const ligne = document.createElement("div");
  ligne.className = "ligne-points";

  const boule = document.createElement("span");
  boule.className = "boule";
  boule.style.backgroundColor = branche.couleur;

  // Le nom de la branche, avec son total en dessous
  const nom = document.createElement("span");
  nom.className = "nom-branche";

  const texteNom = document.createElement("span");
  texteNom.textContent = branche.nom;

  // Le total, rempli par la page (ex. « Total : 27 »)
  const totalBranche = document.createElement("span");
  totalBranche.className = "total-branche total-" + branche.id;

  nom.appendChild(texteNom);
  nom.appendChild(totalBranche);

  const moins = document.createElement("button");
  moins.type = "button";
  moins.className = "bouton-points";
  moins.textContent = "−";

  const valeur = document.createElement("strong");
  valeur.textContent = "+" + distributeur.points[branche.id];

  const plus = document.createElement("button");
  plus.type = "button";
  plus.className = "bouton-points";
  plus.textContent = "+";

  // Toucher − enlève un point, toucher + en ajoute un
  moins.addEventListener("click", function () {
    changerPoints(distributeur, branche.id, -1, valeur);
  });
  plus.addEventListener("click", function () {
    changerPoints(distributeur, branche.id, 1, valeur);
  });

  ligne.appendChild(boule);
  ligne.appendChild(nom);
  ligne.appendChild(moins);
  ligne.appendChild(valeur);
  ligne.appendChild(plus);
  liste.appendChild(ligne);
}

// Ajoute ou enlève un point dans une branche
// changement : 1 pour ajouter, -1 pour enlever
// valeur : le chiffre affiché à mettre à jour
function changerPoints(distributeur, idBranche, changement, valeur) {
  const nouveau = distributeur.points[idBranche] + changement;

  // On ne descend jamais sous 0
  if (nouveau < 0) {
    return;
  }

  // On n'ajoute pas s'il ne reste plus de points
  if (changement === 1 && totalPoints(distributeur) === distributeur.total) {
    return;
  }

  // On ne dépasse pas le maximum par branche (s'il y en a un)
  if (
    distributeur.maxParBranche !== null &&
    nouveau > distributeur.maxParBranche
  ) {
    return;
  }

  distributeur.points[idBranche] = nouveau;
  valeur.textContent = "+" + nouveau;
  afficherRestants(distributeur);
}

// Additionne tous les points placés dans un distributeur
function totalPoints(distributeur) {
  let total = 0;
  for (const idBranche in distributeur.points) {
    total = total + distributeur.points[idBranche];
  }
  return total;
}

// Écrit combien de points il reste à placer
function afficherRestants(distributeur) {
  const restants = distributeur.total - totalPoints(distributeur);
  distributeur.compteur.textContent =
    "Points à distribuer : " + restants + " sur " + distributeur.total + ".";
}

// ----------------------------------- Les personnages terminés ---------------------------------

// Rapporte la liste des personnages enregistrés (une liste vide s'il n'y en a aucun)
function lirePersonnages() {
  const texte = localStorage.getItem("personnages");
  if (texte === null) {
    return [];
  }
  return JSON.parse(texte);
}

// Toutes les clés du carnet qui forment un personnage, rangées selon ce qu'elles contiennent
// Un simple texte (un id ou un nom)
const clesTexte = ["faction", "race", "nom", "taille", "poids", "sexe"];
// Un nombre
const clesNombre = ["niveauCombat", "niveauScenario"];
// Un objet ou une liste écrits en JSON
const clesJson = [
  "origine",
  "adn",
  "pointsRace",
  "pointsCombat",
  "pointsRobVit",
  "pointsBonusAdn",
  "identites",
  "protocole",
  "identitesBonus",
];

// Les clés de travail, utiles seulement pendant la création
const clesTravail = ["adnResultats", "idEnModification"];

// Efface les clés de création, pour commencer le prochain personnage à neuf
function viderCreation() {
  const toutesLesCles = clesTexte.concat(clesNombre, clesJson, clesTravail);
  for (const cle of toutesLesCles) {
    localStorage.removeItem(cle);
  }
}

// Rapporte true si une création (ou une modification) est en cours dans le carnet
function creationEnCours() {
  const toutesLesCles = clesTexte.concat(clesNombre, clesJson, clesTravail);
  for (const cle of toutesLesCles) {
    if (localStorage.getItem(cle) !== null) {
      return true;
    }
  }
  return false;
}

// Remet un personnage sauvegardé dans le carnet de création
function copierDansCarnet(personnage) {
  // Les textes et les nombres : écrits tels quels
  for (const cle of clesTexte.concat(clesNombre)) {
    if (personnage[cle] !== null && personnage[cle] !== undefined) {
      localStorage.setItem(cle, personnage[cle]);
    }
  }
  // Les objets et les listes : transformés en texte JSON
  for (const cle of clesJson) {
    if (personnage[cle] !== null && personnage[cle] !== undefined) {
      localStorage.setItem(cle, JSON.stringify(personnage[cle]));
    }
  }
  // On note quel personnage est en modification
  localStorage.setItem("idEnModification", personnage.id);
}

// ----------------------------------- Le personnage de l'adresse ---------------------------------

// Lit le « ?id= » de l'adresse, trouve ce personnage et le met dans personnageAffiche
// Rapporte true si le personnage est trouvé, false sinon
function choisirPersonnageDeLAdresse() {
  const parametres = new URLSearchParams(window.location.search);
  const id = Number(parametres.get("id"));

  for (const personnage of lirePersonnages()) {
    if (personnage.id === id) {
      personnageAffiche = personnage;
      return true;
    }
  }
  return false;
}

// Donne aux liens de la bascule l'adresse du personnage affiché
function remplirBascule() {
  const id = personnageAffiche.id;
  document.getElementById("lien-details").href = "personnage.html?id=" + id;
  document.getElementById("lien-combat").href = "combat.html?id=" + id;
}

// ----------------------------------- Les valeurs calculées ---------------------------------

// Rapporte l'élément choisi dans un fichier (ex. la catégorie de poids),
// ou un sac vide s'il n'y a pas encore de choix
// cle : la clé du carnet (ex. "poids")
// fichier : le fichier JSON où chercher (ex. "data/poids.json")
async function trouverChoix(cle, fichier) {
  const idChoisi = lireDonnee(cle);
  const reponse = await fetch(fichier);
  const liste = await reponse.json();

  for (const element of liste) {
    if (element.id === idChoisi) {
      return element;
    }
  }
  return {};
}

// Affiche toutes les valeurs calculées dans l'élément donné
// endroit : l'élément de la page à remplir (ex. la ligne des valeurs de la fiche)
// avecDescription : true pour montrer la description sous chaque valeur, false pour l'enlever
// idsCaches : la liste des valeurs à ne pas montrer (ex. ["armure", "vitalite"]), ou [] pour tout montrer
async function afficherValeurs(endroit, avecDescription, idsCaches) {
  // 1. Le total de l'ADN (sans ADN, on ne peut rien calculer)
  const adnTotal = await calculerAdnTotal();
  if (adnTotal === null) {
    return;
  }

  // 2. La catégorie de poids et la taille choisies
  const poids = await trouverChoix("poids", "data/poids.json");
  const taille = await trouverChoix("taille", "data/taille.json");

  // 3. Les recettes des valeurs
  const reponse = await fetch("data/valeur.json");
  const valeurs = await reponse.json();

  // 4. On efface « À calculer »
  endroit.textContent = "";

  // 5. Un bloc par valeur : le nom et le résultat, puis la description
  for (const valeur of valeurs) {
    // On saute les valeurs à cacher
    if (idsCaches.includes(valeur.id)) {
      continue;
    }
    const resultat = calculerValeur(valeur, adnTotal, poids, taille);

    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    const ligne = document.createElement("div");
    ligne.className = "branche-fiche";

    const nomValeur = document.createElement("span");
    nomValeur.textContent = valeur.nom;

    const chiffre = document.createElement("strong");
    if (resultat === null) {
      chiffre.textContent = "Aucune";
    } else {
      chiffre.textContent = resultat;
    }

    const description = document.createElement("span");
    description.className = "detail-valeur";
    description.textContent = valeur.description;

    ligne.appendChild(nomValeur);
    ligne.appendChild(chiffre);
    bloc.appendChild(ligne);
    if (avecDescription === true) {
      bloc.appendChild(description);
    }
    endroit.appendChild(bloc);
  }
}

// Rapporte le résultat de chaque valeur (ex. { armure: 23, vitalite: 18, ... }),
// ou null si l'ADN n'est pas encore lancé
async function calculerValeurs() {
  const adnTotal = await calculerAdnTotal();
  if (adnTotal === null) {
    return null;
  }

  const poids = await trouverChoix("poids", "data/poids.json");
  const taille = await trouverChoix("taille", "data/taille.json");
  const reponse = await fetch("data/valeur.json");
  const valeurs = await reponse.json();

  // Un tiroir par valeur, rangé sous son id
  const resultats = {};
  for (const valeur of valeurs) {
    resultats[valeur.id] = calculerValeur(valeur, adnTotal, poids, taille);
  }
  return resultats;
}

// ----------------------------------- Les actions de branche ---------------------------------

// Fabrique le bloc d'une action et le rapporte
// sorte : "Action mineure" ou "Action rapide"
// action : l'action dans adn.json (ex. branche.actionRapide)
// branche : la branche d'où vient l'action (pour la couleur)
function fabriquerAction(sorte, action, branche) {
  const bloc = document.createElement("div");
  bloc.className = "branche-bloc";

  // La ligne : la boule, la sorte d'action, puis son nom à droite
  const ligne = document.createElement("div");
  ligne.className = "branche-fiche";

  const boule = document.createElement("span");
  boule.className = "boule";
  boule.style.backgroundColor = branche.couleur;

  const texteSorte = document.createElement("span");
  texteSorte.textContent = sorte;

  const nom = document.createElement("strong");
  nom.textContent = action.nom;

  ligne.appendChild(boule);
  ligne.appendChild(texteSorte);
  ligne.appendChild(nom);
  bloc.appendChild(ligne);

  // La description (ou « Description à venir. »)
  const description = document.createElement("span");
  description.className = "detail-valeur";
  description.textContent = action.description || "Description à venir.";
  bloc.appendChild(description);

  // La condition d'activation, seulement si l'action en a une (les rapides)
  if (action.activation !== undefined) {
    const activation = document.createElement("span");
    activation.className = "detail-valeur";
    activation.textContent =
      "Activation : " + (action.activation || "à venir.");
    bloc.appendChild(activation);
  }

  return bloc;
}

// Rapporte les branches qui ont le plus haut total d'ADN (égalité : plusieurs)
// Rapporte une liste vide si l'ADN n'est pas encore lancé
async function trouverBranchesPlusHautes() {
  const adnTotal = await calculerAdnTotal();
  if (adnTotal === null) {
    return [];
  }

  const reponse = await fetch("data/adn.json");
  const branches = await reponse.json();

  // On cherche le plus haut total
  let plusHaut = 0;
  for (const branche of branches) {
    if (adnTotal[branche.id] > plusHaut) {
      plusHaut = adnTotal[branche.id];
    }
  }

  // On garde toutes les branches qui ont ce total
  const gagnantes = [];
  for (const branche of branches) {
    if (adnTotal[branche.id] === plusHaut) {
      gagnantes.push(branche);
    }
  }
  return gagnantes;
}

// Affiche les actions des branches les plus hautes
// endroit : l'élément de la page où les écrire
// avecMineure : true = action mineure + rapide (fiche détaillée),
//               false = seulement l'action rapide (fiche de combat)
async function afficherActions(endroit, avecMineure) {
  const gagnantes = await trouverBranchesPlusHautes();
  if (gagnantes.length === 0) {
    return;
  }

  // On efface « Aucune »
  endroit.textContent = "";

  for (const branche of gagnantes) {
    if (avecMineure) {
      endroit.appendChild(
        fabriquerAction("Action mineure", branche.actionMineure, branche),
      );
    }
    endroit.appendChild(
      fabriquerAction("Action rapide", branche.actionRapide, branche),
    );
  }
}
// Les mots à afficher pour les charges (ex. "phase" → « par phase de combat »)
const nomsPar = {
  phase: "par phase de combat",
  cycle: "par cycle d'éveil",
  tourActif: "par tour actif",
  tourCombat: "par tour de combat",
};

// Fabrique une grille à partir d'un dessin
// dessin : une liste de rangées, ex. ["...X...", "...J..."]
//   . = case vide, X = case touchée, J = point de départ
function fabriquerGrille(dessin) {
  const grille = document.createElement("div");
  grille.className = "schema";

  // Le nombre de colonnes = le nombre de lettres d'une rangée
  const largeur = dessin[0].length;
  grille.style.gridTemplateColumns = "repeat(" + largeur + ", 1fr)";
  // Pas trop grand sur ordinateur : 28 pixels par case au plus
  grille.style.maxWidth = largeur * 28 + "px";

  // Chaque rangée, puis chaque lettre de la rangée
  for (const rangee of dessin) {
    for (const lettre of rangee) {
      const caseSchema = document.createElement("span");
      caseSchema.className = "case-schema";
      if (lettre === "X") {
        caseSchema.classList.add("touchee");
      } else if (lettre === "J") {
        caseSchema.classList.add("depart");
      }
      grille.appendChild(caseSchema);
    }
  }
  return grille;
}

// Fabrique le dessin d'un losange autour du personnage (J au centre)
// rayon : la distance en cases, sans compter les diagonales (ex. 2)
// Rapporte une liste de rangées, comme "schema" dans protocole.json
function dessinerLosange(rayon) {
  const cote = rayon * 2 + 1;
  const dessin = [];

  for (let ligne = 0; ligne < cote; ligne++) {
    let rangee = "";
    for (let colonne = 0; colonne < cote; colonne++) {
      // La distance entre cette case et le centre
      const distance = Math.abs(ligne - rayon) + Math.abs(colonne - rayon);

      if (distance === 0) {
        rangee = rangee + "J";
      } else if (distance <= rayon) {
        rangee = rangee + "X";
      } else {
        rangee = rangee + ".";
      }
    }
    dessin.push(rangee);
  }

  return dessin;
}

// ----------------------------------- Les effets au NDC ---------------------------------

// Remplace chaque « (nombre…/NDC) » par le nombre déjà multiplié par le NDC
// ex. "Cause (1D8/NDC)" au NDC 2 → "Cause 2D8"
// texte : le texte à calculer (ex. l'effet d'une compétence)
// ndc : le niveau de compétence (1 à 3)
function calculerParNdc(texte, ndc) {
  return texte.replace(
    /\((\+?)(\d+)([^()]*?)\/NDC\)/g,
    function (trouve, signe, nombre, reste) {
      return signe + Number(nombre) * ndc + reste;
    },
  );
}

// Additionne les dés de même sorte qui se suivent avec « + »
// ex. "2D8 + 2D6 + 1D8 + 1D6" → "3D8 + 3D6"
// texte : le texte déjà calculé au NDC
function regrouperDes(texte) {
  return texte.replace(/\d+D\d+( \+ \d+D\d+)+/g, function (chaine) {
    // 1. On compte les dés de chaque sorte (ex. { D8: 3, D6: 3 })
    const totaux = {};
    for (const de of chaine.split(" + ")) {
      const morceaux = de.split("D");
      const cle = "D" + morceaux[1];
      totaux[cle] = (totaux[cle] || 0) + Number(morceaux[0]);
    }

    // 2. On réécrit chaque sorte une seule fois
    const parties = [];
    for (const cle in totaux) {
      parties.push(totaux[cle] + cle);
    }
    return parties.join(" + ");
  });
}

// Rapporte la moyenne, le minimum et le maximum d'un texte de dés
// ex. "3D8 + 3D4" → { moyenne: 21, min: 6, max: 36 }
// (les dés seulement : les bonus fixes sont ajoutés par la page)
function calculerStatsDes(texte) {
  const stats = { moyenne: 0, min: 0, max: 0 };
  // Tous les morceaux « nDx » du texte (ex. ["3D8", "3D4"]) ; aucun → liste vide
  const liste = texte.match(/\d*D\d+/g) || [];
  for (const de of liste) {
    const morceaux = de.split("D");
    const nombre = Number(morceaux[0]) || 1; // « D6 » tout seul = 1 dé
    const faces = Number(morceaux[1]);
    stats.moyenne = stats.moyenne + (nombre * (faces + 1)) / 2;
    stats.min = stats.min + nombre;
    stats.max = stats.max + nombre * faces;
  }
  return stats;
}
