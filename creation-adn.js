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

// Combien de points la race donne à distribuer (0 = aucun)
let pointsADistribuer = 0;

// Les points placés dans chaque branche (ex. { force: 2, vitesse: 3, ... })
let pointsRace = {};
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
  pointsADistribuer = raceChoisie.adnADistribuer;

  // Des points ont-ils déjà été enregistrés ?
  const textePoints = localStorage.getItem("pointsRace");
  if (textePoints !== null) {
    pointsRace = JSON.parse(textePoints);
  }

  // 3. Une ligne par branche
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();
  for (const branche of branches) {
    fabriquerLignePoints(branche);
  }

  // 4. On écrit le compteur et on montre la boîte
  afficherRestants();
  boitePoints.hidden = false;
}

// Cette fonction fabrique la ligne d'une branche : boule, nom, −, chiffre, +
function fabriquerLignePoints(branche) {
  // Si cette branche n'a encore aucun point, elle commence à 0
  if (pointsRace[branche.id] === undefined) {
    pointsRace[branche.id] = 0;
  }

  const ligne = document.createElement("div");
  ligne.className = "ligne-points";

  const boule = document.createElement("span");
  boule.className = "boule";
  boule.style.backgroundColor = branche.couleur;

  const nom = document.createElement("span");
  nom.className = "nom-branche";
  nom.textContent = branche.nom;

  const moins = document.createElement("button");
  moins.type = "button";
  moins.className = "bouton-points";
  moins.textContent = "−";

  const valeur = document.createElement("strong");
  valeur.textContent = "+" + pointsRace[branche.id];

  const plus = document.createElement("button");
  plus.type = "button";
  plus.className = "bouton-points";
  plus.textContent = "+";

  // Toucher − enlève un point, toucher + en ajoute un
  moins.addEventListener("click", function () {
    changerPoints(branche.id, -1, valeur);
  });
  plus.addEventListener("click", function () {
    changerPoints(branche.id, 1, valeur);
  });

  ligne.appendChild(boule);
  ligne.appendChild(nom);
  ligne.appendChild(moins);
  ligne.appendChild(valeur);
  ligne.appendChild(plus);
  listePoints.appendChild(ligne);
}

// Cette fonction ajoute ou enlève un point dans une branche
// idBranche : la branche touchée (ex. "force")
// changement : 1 pour ajouter, -1 pour enlever
// valeur : le chiffre affiché à mettre à jour
function changerPoints(idBranche, changement, valeur) {
  const nouveau = pointsRace[idBranche] + changement;

  // On ne descend jamais sous 0
  if (nouveau < 0) {
    return;
  }

  // On n'ajoute pas s'il ne reste plus de points
  if (changement === 1 && totalPoints() === pointsADistribuer) {
    return;
  }

  pointsRace[idBranche] = nouveau;
  valeur.textContent = "+" + nouveau;
  afficherRestants();
}

// Cette fonction additionne tous les points placés
function totalPoints() {
  let total = 0;
  for (const idBranche in pointsRace) {
    total = total + pointsRace[idBranche];
  }
  return total;
}

// Cette fonction écrit combien de points il reste
function afficherRestants() {
  const restants = pointsADistribuer - totalPoints();
  pointsRestants.textContent =
    "Points à distribuer : " + restants + " sur " + pointsADistribuer + ".";
}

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
  if (totalPoints() < pointsADistribuer) {
    messageErreur.textContent =
      "Distribuer les " + pointsADistribuer + " points de race.";
    return;
  }

  // 3. Tout est placé : on écrit l'ADN dans le carnet
  localStorage.setItem("adn", JSON.stringify(adn));

  // Et les points de race, si la race en donne
  if (pointsADistribuer > 0) {
    localStorage.setItem("pointsRace", JSON.stringify(pointsRace));
  }

  // 4. Et on va voir la fiche
  window.location.href = "fiche.html";
});
// ----------------------------------- Le démarrage ---------------------------------

chargerBranches();
afficherConsigne();
chargerPointsRace();
