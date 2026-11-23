// ----------------------------------- Les endroits de la page ---------------------------------

const listeAdn = document.getElementById("liste-adn");
const consigneAdn = document.getElementById("consigne-adn");
const champsResultats = document.getElementById("champs-resultats");
const erreurResultats = document.getElementById("erreur-resultats");
const boutonConfirmer = document.getElementById("bouton-confirmer");
const jetons = document.getElementById("jetons");
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");

// Les limites des totaux (remplies quand on lit regle.json)
let adnMin = 0;
let adnMax = 0;

// Le jeton que le joueur a « en main » (null = aucun)
let jetonEnMain = null;

// La liste des branches (remplie quand on lit adn.json)
let branchesAdn = [];
// La boîte des points de race
const boitePoints = document.getElementById("boite-points");
const pointsRestants = document.getElementById("points-restants");
const listePoints = document.getElementById("liste-points");

// Le distributeur des points de race (son total reste à 0 si la race n'en donne pas)
const distributeurRace = {
  total: 0,
  maxParBranche: null,
  points: {},
  compteur: pointsRestants,
};
// Les boîtes des points de niveau de combat
const boiteCombat = document.getElementById("boite-combat");
const restantsCombat = document.getElementById("restants-combat");
const limiteCombat = document.getElementById("limite-combat");
const listeCombat = document.getElementById("liste-combat");
const boiteRobVit = document.getElementById("boite-robvit");
const restantsRobVit = document.getElementById("restants-robvit");
const listeRobVit = document.getElementById("liste-robvit");

// Le distributeur des points de combat (rempli avec niveau.json)
const distributeurCombat = {
  total: 0,
  maxParBranche: null,
  points: {},
  compteur: restantsCombat,
};

// Le distributeur du point de Robustesse ou Vitalité
const distributeurRobVit = {
  total: 0,
  maxParBranche: null,
  points: {},
  compteur: restantsRobVit,
};

// La boîte des points d'ADN bonus (DM ou objets)
const champBonusAdn = document.getElementById("champ-bonus-adn");
const restantsBonusAdn = document.getElementById("restants-bonus-adn");
const listeBonusAdn = document.getElementById("liste-bonus-adn");

// Le distributeur des points bonus (son total = le nombre écrit dans le champ)
const distributeurBonus = {
  total: 0,
  maxParBranche: null,
  points: {},
  compteur: restantsBonusAdn,
};

// Les bonus fixes : race, origine, niveau scénaristique.
let bonusFixes = {};
// ----------------------------------- Les cartes des branches ---------------------------------

// Cette fonction fabrique une carte pour chaque branche d'ADN
async function chargerBranches() {
  // 1. On va chercher la liste des branches
  const reponse = await fetch("data/adn.json");
  const branches = await reponse.json();
  // On garde la liste pour le bouton « Suivant »
  branchesAdn = branches;

  // On regarde si un ADN est déjà sauvegardé dans le carnet.
  const texteAdn = localStorage.getItem("adn");
  let adnEnregistre = null;
  if (texteAdn !== null) {
    adnEnregistre = JSON.parse(texteAdn);
  }

  // 2. On fabrique une carte pour chaque branche
  for (const branche of branches) {
    // La carte
    const carte = document.createElement("div");
    carte.className = "carte-adn";

    // L'en-tête : la boule de couleur et le nom
    const entete = document.createElement("div");
    entete.className = "entete-adn";

    const boule = document.createElement("span");
    boule.className = "boule";
    boule.style.backgroundColor = branche.couleur;

    const nom = document.createElement("strong");
    nom.textContent = branche.nom;

    // La case où l'on posera un jeton (vide au début)
    const caseAdn = document.createElement("span");
    caseAdn.className = "case-adn";
    caseAdn.id = "case-" + branche.id;

    // Le modificateur (vide au début)
    const modAdn = document.createElement("span");
    modAdn.className = "mod-adn";

    // Si un ADN est enregistré, on remet son nombre dans la case
    if (adnEnregistre !== null) {
      const valeur = adnEnregistre[branche.id];
      caseAdn.textContent = valeur;
      modAdn.textContent = "Mod. " + Math.floor(valeur / 10);
    }

    // Quand on touche la carte, on pose (ou on rend) un jeton
    carte.addEventListener("click", function () {
      toucherBranche(caseAdn, modAdn);
    });

    // On assemble
    entete.appendChild(boule);
    entete.appendChild(nom);
    entete.appendChild(modAdn);
    entete.appendChild(caseAdn);
    carte.appendChild(entete);
    listeAdn.appendChild(carte);
  }
  // Si l'ADN est déjà placé, plus besoin d'écrire les résultats
  if (adnEnregistre !== null) {
    champsResultats.hidden = true;
    boutonConfirmer.hidden = true;
  } else {
    // Pas encore d'ADN placé : des résultats ont-ils déjà été confirmés ?
    const texteResultats = localStorage.getItem("adnResultats");
    if (texteResultats !== null) {
      champsResultats.hidden = true;
      boutonConfirmer.hidden = true;
      fabriquerJetons(JSON.parse(texteResultats));
    }
  }
}

// ----------------------------------- La consigne ---------------------------------

// Cette fonction écrit la consigne à partir des règles
async function afficherConsigne() {
  // On va chercher la feuille de règles
  const reponse = await fetch("data/regle.json");
  const regles = await reponse.json();

  // On écrit la consigne avec les valeurs des règles
  consigneAdn.textContent =
    "Lancer " +
    regles.adnDes +
    " " +
    regles.adnLancers +
    " fois. " +
    "Écrire ensuite chaque total dans la branche de son choix. " +
    "Un total sous " +
    regles.adnMin +
    " doit être relancé.";

  // on retient les limites pour la vérification
  adnMin = regles.adnMin;
  adnMax = regles.adnMax;

  // On fabrique autant de champs que de lancers
  fabriquerChampsResultats(regles.adnLancers);
}

// ----------------------------------- Les champs des résultats ---------------------------------

// Cette fonction fabrique un champ par lancer
// nombre : combien de champs fabriquer (ex. 7)
function fabriquerChampsResultats(nombre) {
  for (let numero = 1; numero <= nombre; numero++) {
    const champ = document.createElement("input");
    champ.type = "number";
    champ.inputMode = "numeric";
    champ.className = "champ-resultat";
    champ.placeholder = "#" + numero;
    champsResultats.appendChild(champ);
  }
}

// -----------------------------------  le bouton « Confirmer » ---------------------------------

boutonConfirmer.addEventListener("click", function () {
  // 1. On trouve TOUS les champs des résultats
  const champs = document.querySelectorAll(".champ-resultat");

  // 2. Une liste vide pour ramasser les totaux
  const resultats = [];

  // 3. On vérifie chaque champ, un par un
  let numero = 1;
  for (const champ of champs) {
    // On transforme le texte du champ en nombre
    const valeur = Number(champ.value);

    if (champ.value === "") {
      erreurResultats.textContent =
        "Écrire le résultat du lancer #" + numero + ".";
      return;
    }

    if (valeur < adnMin || valeur > adnMax) {
      erreurResultats.textContent =
        "Écrire un total de " +
        adnMin +
        " à " +
        adnMax +
        " pour le lancer #" +
        numero +
        ".";
      return;
    }

    // Le total est bon : on le met dans la liste
    resultats.push(valeur);
    numero++;
  }

  // 4. Tout est bon : on efface l'erreur et on cache les champs et le bouton
  erreurResultats.textContent = "";
  champsResultats.hidden = true;
  boutonConfirmer.hidden = true;

  // On enregistre tout de suite les totaux : ils ne pourront plus changer
  localStorage.setItem("adnResultats", JSON.stringify(resultats));

  // 5. On fabrique les jetons
  fabriquerJetons(resultats);
});

// -----------------------------------  les jetons ---------------------------------

// Cette fonction fabrique un jeton pour chaque total(fabriquerjetons au pluriel)
// resultats : la liste des totaux (ex. [21, 15, 18, ...])
function fabriquerJetons(resultats) {
  for (const resultat of resultats) {
    fabriquerJeton(resultat);
  }
}

// Cette fonction fabrique UN jeton et le met dans la boîte
// resultat : le nombre écrit sur le jeton
function fabriquerJeton(resultat) {
  const jeton = document.createElement("button");
  jeton.type = "button";
  jeton.className = "jeton";
  jeton.textContent = resultat;

  // Quand on touche ce jeton, on le prend en main
  jeton.addEventListener("click", function () {
    prendreJeton(jeton);
  });

  jetons.appendChild(jeton);
}
// ----------------------------------- Prendre un jeton en main ---------------------------------

// Cette fonction prend un jeton en main (ou le repose)
// jeton : le bouton du jeton touché
function prendreJeton(jeton) {
  // 1. Si un jeton était déjà en main, on l'éteint
  if (jetonEnMain !== null) {
    jetonEnMain.classList.remove("en-main");
  }

  // 2. Si on a touché le jeton qu'on avait déjà en main, on le repose
  if (jetonEnMain === jeton) {
    jetonEnMain = null;
    return;
  }

  // 3. Sinon, on prend ce jeton en main et on l'allume
  jetonEnMain = jeton;
  jeton.classList.add("en-main");
}

// ----------------------------------- Poser ou rendre un jeton ---------------------------------

// Cette fonction réagit quand on touche une branche
// caseAdn : la case de la branche touchée
// modAdn : l'endroit du modificateur de cette branche
function toucherBranche(caseAdn, modAdn) {
  // 1. Si la case est déjà remplie, on rend son nombre à la boîte des jetons
  if (caseAdn.textContent !== "") {
    fabriquerJeton(Number(caseAdn.textContent));
    caseAdn.textContent = "";
    modAdn.textContent = "";
  }

  // 2. Si on n'a aucun jeton en main, on s'arrête là
  if (jetonEnMain === null) {
    return;
  }

  // 3. On pose le jeton en main dans la case
  const valeur = Number(jetonEnMain.textContent);
  caseAdn.textContent = valeur;
  modAdn.textContent = "Mod. " + Math.floor(valeur / 10);

  // 4. Le jeton quitte la boîte, et la main est vide
  jetonEnMain.remove();
  jetonEnMain = null;
}

// ----------------------------------- Les points de race ---------------------------------

// Cette fonction montre la boîte des points, si la race en donne
async function chargerPointsRace() {
  // 1. On cherche la race choisie
  const idRace = localStorage.getItem("race");
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  let raceChoisie = null;
  for (const race of races) {
    if (race.id === idRace) {
      raceChoisie = race;
    }
  }

  // 2. Pas de race, ou aucun point à distribuer : la boîte reste cachée
  if (raceChoisie === null || raceChoisie.adnADistribuer === 0) {
    return;
  }
  distributeurRace.total = raceChoisie.adnADistribuer;

  // Des points ont-ils déjà été enregistrés ?
  const textePoints = localStorage.getItem("pointsRace");
  if (textePoints !== null) {
    distributeurRace.points = JSON.parse(textePoints);
  }

  // 3. On fabrique le distributeur avec les 7 branches
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();
  fabriquerDistributeur(distributeurRace, branches, listePoints);

  // 4. On montre la boîte
  boitePoints.hidden = false;
}

// ----------------------------------- Les points de niveau de combat ---------------------------------

async function chargerPointsNiveau() {
  // 1. Le niveau de combat, écrit sur la page du personnage
  const texteNiveau = localStorage.getItem("niveauCombat");
  if (texteNiveau === null) {
    return;
  }
  const niveauCombat = Number(texteNiveau);

  // 2. Les règles des niveaux et les branches
  const reponseNiveau = await fetch("data/niveau.json");
  const regles = await reponseNiveau.json();
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();

  // 3. Les points de combat : 5 par niveau, au plus 3 par branche par niveau
  distributeurCombat.total = regles.combat.adnADistribuer * niveauCombat;
  distributeurCombat.maxParBranche =
    regles.combat.adnMaxParBranche * niveauCombat;
  limiteCombat.textContent =
    "Max " +
    distributeurCombat.maxParBranche +
    " points dans une même branche.";

  // Des points de combat ont-ils déjà été enregistrés ?
  const texteCombat = localStorage.getItem("pointsCombat");
  if (texteCombat !== null) {
    distributeurCombat.points = JSON.parse(texteCombat);
  }
  fabriquerDistributeur(distributeurCombat, branches, listeCombat);
  boiteCombat.hidden = false;

  // 4. Robustesse ou Vitalité : seulement les branches permises
  const branchesPermises = [];
  for (const branche of branches) {
    if (regles.combat.branchesRobustesseOuVitalite.includes(branche.id)) {
      branchesPermises.push(branche);
    }
  }
  distributeurRobVit.total =
    regles.combat.adnRobustesseOuVitalite * niveauCombat;

  // Des points de Robustesse ou Vitalité ont-ils déjà été enregistrés ?
  const texteRobVit = localStorage.getItem("pointsRobVit");
  if (texteRobVit !== null) {
    distributeurRobVit.points = JSON.parse(texteRobVit);
  }
  fabriquerDistributeur(distributeurRobVit, branchesPermises, listeRobVit);
  boiteRobVit.hidden = false;
}

// ----------------------------------- Les points d'ADN bonus ---------------------------------

// Fabrique la boîte des points bonus (et remet ceux déjà enregistrés)
function chargerPointsBonus() {
  // 1. Des points bonus ont-ils déjà été enregistrés ?
  const texteBonus = localStorage.getItem("pointsBonusAdn");
  if (texteBonus !== null) {
    distributeurBonus.points = JSON.parse(texteBonus);
  }

  // 2. Le total = la somme des points placés (0 s'il n'y en a pas)
  distributeurBonus.total = totalPoints(distributeurBonus);
  champBonusAdn.value = distributeurBonus.total;

  // 3. On fabrique les 7 lignes − / +
  fabriquerDistributeur(distributeurBonus, branchesAdn, listeBonusAdn);
}

// Quand le joueur change le nombre de points bonus
function changerBonusAdn() {
  // 1. Le nouveau nombre (0 s'il est vide, négatif ou à virgule)
  let nombre = Number(champBonusAdn.value);
  if (Number.isInteger(nombre) === false || nombre < 0) {
    nombre = 0;
  }

  // 2. On recommence la distribution à zéro avec ce nouveau total
  distributeurBonus.total = nombre;
  distributeurBonus.points = {};
  listeBonusAdn.textContent = "";
  fabriquerDistributeur(distributeurBonus, branchesAdn, listeBonusAdn);

  // 3. Les totaux des branches ont peut-être changé
  afficherTotaux();
}

// Le champ change à chaque chiffre tapé
champBonusAdn.addEventListener("input", changerBonusAdn);

// La touche Entrée dans le champ ne doit pas envoyer le formulaire
champBonusAdn.addEventListener("keydown", function (evenement) {
  if (evenement.key === "Enter") {
    evenement.preventDefault();
  }
});

// ----------------------------------- Les totaux sous chaque branche ---------------------------------

// Calcule le total de chaque branche et l'écrit dans les 3 boîtes
function afficherTotaux() {
  for (const branche of branchesAdn) {
    // Les dés : le nombre posé dans la case (0 si elle est vide)
    const caseAdn = document.getElementById("case-" + branche.id);
    const des = Number(caseAdn.textContent);

    // Dés + points des 3 boîtes + bonus de race
    const total =
      des +
      (distributeurRace.points[branche.id] || 0) +
      (distributeurCombat.points[branche.id] || 0) +
      (distributeurRobVit.points[branche.id] || 0) +
      (distributeurBonus.points[branche.id] || 0) +
      (bonusFixes[branche.id] || 0);

    // On écrit le total partout où cette branche apparaît
    const endroits = document.querySelectorAll(".total-" + branche.id);
    for (const endroit of endroits) {
      endroit.textContent = "Total : " + total;
    }
  }
}

// Chaque clic dans le formulaire (+, −, poser un jeton) refait les totaux
formulaire.addEventListener("click", afficherTotaux);

// ----------------------------------- Le bouton « Suivant » ---------------------------------

formulaire.addEventListener("submit", function (evenement) {
  // On empêche la page de se recharger
  evenement.preventDefault();

  // 1. Un objet vide, pour ranger l'ADN de chaque branche
  const adn = {};

  // 2. On vérifie chaque branche, une par une
  for (const branche of branchesAdn) {
    const caseAdn = document.getElementById("case-" + branche.id);

    // Si la case est vide, on arrête et on affiche un message
    if (caseAdn.textContent === "") {
      messageErreur.textContent =
        "Placer un résultat dans la " + branche.nom + ".";
      return;
    }

    // Sinon, on range le nombre sous l'id de la branche
    adn[branche.id] = Number(caseAdn.textContent);
  }

  // Les points de race doivent tous être placés
  if (totalPoints(distributeurRace) < distributeurRace.total) {
    messageErreur.textContent =
      "Distribuer les " + distributeurRace.total + " points de race.";
    return;
  }

  // Les points de niveau de combat doivent tous être placés
  if (totalPoints(distributeurCombat) < distributeurCombat.total) {
    messageErreur.textContent =
      "Distribuer les " +
      distributeurCombat.total +
      " points de niveau de combat.";
    return;
  }

  // Le point de Robustesse ou Vitalité aussi
  if (totalPoints(distributeurRobVit) < distributeurRobVit.total) {
    messageErreur.textContent =
      "Distribuer les " +
      distributeurRobVit.total +
      " points de Robustesse ou Vitalité.";
    return;
  }

  // Les points d'ADN bonus aussi
  if (totalPoints(distributeurBonus) < distributeurBonus.total) {
    messageErreur.textContent =
      "Distribuer les " + distributeurBonus.total + " points d'ADN bonus.";
    return;
  }

  // 3. Tout est placé : on écrit l'ADN dans le carnet
  localStorage.setItem("adn", JSON.stringify(adn));

  // Et les points de race, si la race en donne
  if (distributeurRace.total > 0) {
    localStorage.setItem("pointsRace", JSON.stringify(distributeurRace.points));
  }

  // Et les points de niveau de combat
  if (distributeurCombat.total > 0) {
    localStorage.setItem(
      "pointsCombat",
      JSON.stringify(distributeurCombat.points),
    );
    localStorage.setItem(
      "pointsRobVit",
      JSON.stringify(distributeurRobVit.points),
    );
  }

  // Et les points d'ADN bonus (on efface le tiroir s'il n'y en a pas)
  if (distributeurBonus.total > 0) {
    localStorage.setItem(
      "pointsBonusAdn",
      JSON.stringify(distributeurBonus.points),
    );
  } else {
    localStorage.removeItem("pointsBonusAdn");
  }

  // 4. Et on va voir la page suivante : la création de l'identité
  window.location.href = "creation-identite.html";
});
// ----------------------------------- Le démarrage ---------------------------------

// On attend que tout soit fabriqué avant d'écrire les totaux
async function demarrer() {
  await chargerBranches();
  afficherConsigne();
  await chargerPointsRace();
  await chargerPointsNiveau();
  chargerPointsBonus();
  bonusFixes = await calculerBonusTotal();
  afficherTotaux();
}

demarrer();
