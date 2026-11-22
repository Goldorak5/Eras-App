// ----------------------------------- Les endroits de la page ---------------------------------

const listeFamilles = document.getElementById("liste-familles");
const titreProtocoles = document.getElementById("titre-protocoles");
const nombreProtocoles = document.getElementById("nombre-protocoles");
const listeProtocoles = document.getElementById("liste-protocoles");
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");
const boiteCompetences = document.getElementById("boite-competences");
const restantsCompetences = document.getElementById("restants-competences");
const listeCompetences = document.getElementById("liste-competences");
const champBonus = document.getElementById("points-bonus");

// La famille choisie (remplie quand on touche une famille)
let familleChoisie = null;

// Les points mis dans chaque compétence, rangés par protocole
// (ex. { assassin: { homicide: 2, "tranche-insidieuse": 1 } })
let pointsCompetences = {};

// Le total de points à dépenser et le niveau maximum d'une compétence
// (remplis avec niveau.json au démarrage)
let pointsNiveau = 0; // donnés par le niveau de combat
let pointsBonus = 0; // donnés par le DM ou des objets
let pointsTotal = 0; // les deux ensemble
let ndcMax = 3;

// Vrai s'il n'existe aucune famille pour cette race (ex. le Diem, pour l'instant)
let aucuneFamille = false;

// Combien de protocoles le joueur peut prendre (calculé au démarrage)
let maxProtocoles = 1;

// La plus haute difficulté de l'échelle (pour dessiner les points ●○○)
const difficulteMax = 3;

// ----------------------------------- Une carte de famille ---------------------------------

function fabriquerCarteFamille(famille) {
  const carte = document.createElement("div");
  carte.className = "carte-choix";

  const etiquette = document.createElement("label");
  etiquette.className = "choix";

  // Un bouton radio : une seule famille
  const bouton = document.createElement("input");
  bouton.type = "radio";
  bouton.name = "famille";
  bouton.value = famille.id;

  // Quand on choisit cette famille, on montre ses protocoles
  bouton.addEventListener("change", function () {
    afficherProtocoles(famille);
  });

  const nom = document.createElement("strong");
  nom.textContent = famille.nom;

  const description = document.createElement("span");
  description.textContent = famille.resume;

  etiquette.appendChild(bouton);
  etiquette.appendChild(nom);
  etiquette.appendChild(description);
  carte.appendChild(etiquette);
  return carte;
}

// ----------------------------------- Une carte de protocole ---------------------------------

function fabriquerCarteProtocole(protocole) {
  const carte = document.createElement("div");
  carte.className = "carte-choix";

  const etiquette = document.createElement("label");
  etiquette.className = "choix";

  // Une case à cocher : 1 ou 2 protocoles selon le niveau
  const caseACocher = document.createElement("input");

  // Un seul protocole permis : bouton radio (en choisir un autre remplace le premier)
  // Sinon : case à cocher (on peut en prendre plusieurs)
  if (maxProtocoles === 1) {
    caseACocher.type = "radio";
  } else {
    caseACocher.type = "checkbox";
  }
  caseACocher.name = "protocole";
  caseACocher.value = protocole.id;

  const nom = document.createElement("strong");
  nom.textContent = protocole.nom;

  // Le rôle et la difficulté en points (ex. ●○○)
  const infos = document.createElement("span");
  if (protocole.difficulte === null) {
    infos.textContent = "Rôle : " + protocole.role + " · Difficulté à venir";
  } else {
    infos.textContent =
      "Rôle : " +
      protocole.role +
      " · Difficulté : " +
      "●".repeat(protocole.difficulte) +
      "○".repeat(difficulteMax - protocole.difficulte);
  }

  // Le résumé du protocole
  const description = document.createElement("span");
  description.textContent = protocole.resume;

  const passif = document.createElement("span");
  passif.className = "bonus";
  passif.textContent = "Passif : " + protocole.passif;

  // Le lien vers la description complète (dans un nouvel onglet,
  // pour ne pas perdre les choix pas encore enregistrés)
  const lien = document.createElement("a");
  lien.className = "lien-description";
  lien.href = "protocole.html?id=" + protocole.id;
  lien.target = "_blank";
  lien.textContent = "Voir les compétences ›";

  etiquette.appendChild(caseACocher);
  etiquette.appendChild(nom);
  etiquette.appendChild(infos);
  etiquette.appendChild(description);
  etiquette.appendChild(passif);
  carte.appendChild(etiquette);
  carte.appendChild(lien);
  return carte;
}

// ----------------------------------- Montrer les protocoles d'une famille ---------------------------------

function afficherProtocoles(famille) {
  // 0. On retient la famille, et on repart de zéro pour les points
  familleChoisie = famille;
  pointsCompetences = {};
  listeCompetences.textContent = "";
  boiteCompetences.hidden = true;
  // 1. On efface les protocoles d'une autre famille
  listeProtocoles.textContent = "";

  // 2. Une carte par protocole de cette famille
  for (const protocole of famille.protocoles) {
    listeProtocoles.appendChild(fabriquerCarteProtocole(protocole));
  }

  // 3. On montre le titre et la consigne
  titreProtocoles.hidden = false;
  nombreProtocoles.hidden = false;
}

// ----------------------------------- Charger la page ---------------------------------

async function chargerFamilles() {
  // 1. Combien de protocoles : 1, ou le maximum dès le niveau prévu
  const reponseNiveau = await fetch("data/niveau.json");
  const regles = await reponseNiveau.json();
  const niveauCombat = Number(localStorage.getItem("niveauCombat"));

  if (niveauCombat >= regles.combat.niveauDeuxiemeProtocole) {
    maxProtocoles = regles.combat.protocolesMax;
  }
  nombreProtocoles.textContent = "Choisir " + maxProtocoles + " protocole(s).";

  // Les points de compétence et le niveau maximum d'une compétence
  pointsNiveau = compterPointsProtocole(regles.combat, niveauCombat);
  pointsTotal = pointsNiveau + pointsBonus;
  ndcMax = regles.combat.ndcMax;

  // 2. Les familles, sauf celles interdites à notre race
  const reponse = await fetch("data/protocole.json");
  const familles = await reponse.json();
  const idRace = localStorage.getItem("race");

  let nombreFamilles = 0;
  for (const famille of familles) {
    if (famille.interditA.includes(idRace)) {
      continue;
    }
    listeFamilles.appendChild(fabriquerCarteFamille(famille));
    nombreFamilles++;
  }

  // 3. Aucune famille permise (ex. le Diem, pour l'instant)
  if (nombreFamilles === 0) {
    aucuneFamille = true;
    listeFamilles.textContent =
      "Aucune famille de protocoles pour cette race pour l'instant.";
  }
  // 4. Si un protocole a déjà été enregistré, on le remet
  remettreProtocole(familles);
}

// ----------------------------------- Les points de compétence ---------------------------------

// Compte les points de compétence donnés par le niveau de combat
// (1 par niveau, sauf les niveaux spéciaux, ex. 2 au niveau 5)
function compterPointsProtocole(reglesCombat, niveau) {
  let total = 0;
  for (let n = 1; n <= niveau; n++) {
    total =
      total +
      (reglesCombat.pointsProtocoleSpeciaux[n] || reglesCombat.pointsProtocole);
  }
  return total;
}

// Additionne tous les points déjà dépensés, dans tous les protocoles
function totalDepense() {
  let total = 0;
  for (const idProtocole in pointsCompetences) {
    for (const idCompetence in pointsCompetences[idProtocole]) {
      total = total + pointsCompetences[idProtocole][idCompetence];
    }
  }
  return total;
}

// Écrit combien de points il reste
function afficherPointsRestants() {
  restantsCompetences.textContent =
    "Points à dépenser : " +
    (pointsTotal - totalDepense()) +
    " sur " +
    pointsTotal +
    ".";
}

// Fabrique la ligne d'une compétence : nom, rang, −, NDC, +
// protocole : le protocole de la compétence
// position : sa place dans la liste (0 = compétence 1, 4 = ultime)
function fabriquerLigneCompetence(protocole, position) {
  const competence = protocole.competences[position];
  const points = pointsCompetences[protocole.id];

  // Une compétence sans point commence à 0
  if (points[competence.id] === undefined) {
    points[competence.id] = 0;
  }

  const ligne = document.createElement("div");
  ligne.className = "ligne-points";

  // Le nom, avec le rang en petit dessous
  const nom = document.createElement("span");
  nom.className = "nom-branche";

  const texteNom = document.createElement("span");
  texteNom.textContent = competence.nom;

  const rang = document.createElement("span");
  rang.className = "total-branche";
  if (competence.ultime) {
    rang.textContent = "Ultime";
  } else {
    rang.textContent = "Compétence " + (position + 1);
  }

  nom.appendChild(texteNom);
  nom.appendChild(rang);

  const moins = document.createElement("button");
  moins.type = "button";
  moins.className = "bouton-points";
  moins.textContent = "−";

  const valeur = document.createElement("strong");
  valeur.textContent = points[competence.id];

  const plus = document.createElement("button");
  plus.type = "button";
  plus.className = "bouton-points";
  plus.textContent = "+";

  moins.addEventListener("click", function () {
    changerNdc(protocole, position, -1, valeur);
  });
  plus.addEventListener("click", function () {
    changerNdc(protocole, position, 1, valeur);
  });

  ligne.appendChild(nom);
  ligne.appendChild(moins);
  ligne.appendChild(valeur);
  ligne.appendChild(plus);
  return ligne;
}

// Change le niveau d'une compétence, si les règles le permettent
// changement : +1 ou -1
// valeur : le chiffre affiché, à mettre à jour
function changerNdc(protocole, position, changement, valeur) {
  const points = pointsCompetences[protocole.id];
  const competence = protocole.competences[position];
  const nouveau = points[competence.id] + changement;

  // 1. Entre 0 et le maximum (3)
  if (nouveau < 0 || nouveau > ndcMax) {
    return;
  }

  // 2. Assez de points pour monter ?
  if (changement > 0 && totalDepense() >= pointsTotal) {
    messageErreur.textContent = "Plus aucun point à dépenser.";
    return;
  }

  // 3. Jamais plus haut que la compétence d'avant
  if (position > 0) {
    const avant = protocole.competences[position - 1];
    if (nouveau > points[avant.id]) {
      messageErreur.textContent = "Monter d'abord « " + avant.nom + " ».";
      return;
    }
  }

  // 4. La compétence d'après ne doit pas se retrouver plus haute
  if (position < protocole.competences.length - 1) {
    const apres = protocole.competences[position + 1];
    if (points[apres.id] > nouveau) {
      messageErreur.textContent = "Baisser d'abord « " + apres.nom + " ».";
      return;
    }
  }

  // 5. Tout est permis : on change, on affiche, on efface le message
  points[competence.id] = nouveau;
  valeur.textContent = nouveau;
  messageErreur.textContent = "";
  afficherPointsRestants();
}

// Fabrique les lignes de compétences de chaque protocole coché
function afficherCompetences() {
  // 1. Les id des protocoles cochés
  const idsCoches = [];
  const cases = document.querySelectorAll('input[name="protocole"]:checked');
  for (const caseACocher of cases) {
    idsCoches.push(caseACocher.value);
  }

  // 2. On garde les points des protocoles encore cochés, et seulement eux
  const pointsGardes = {};
  for (const id of idsCoches) {
    pointsGardes[id] = pointsCompetences[id] || {};
  }
  pointsCompetences = pointsGardes;

  // 3. On refait les lignes, protocole par protocole
  listeCompetences.textContent = "";
  for (const protocole of familleChoisie.protocoles) {
    if (idsCoches.includes(protocole.id) === false) {
      continue;
    }
    const titre = document.createElement("h3");
    titre.textContent = protocole.nom;
    listeCompetences.appendChild(titre);

    for (
      let position = 0;
      position < protocole.competences.length;
      position++
    ) {
      listeCompetences.appendChild(
        fabriquerLigneCompetence(protocole, position),
      );
    }
  }

  // 4. La boîte est visible seulement si un protocole est coché
  boiteCompetences.hidden = idsCoches.length === 0;
  afficherPointsRestants();
}

// Cocher ou décocher un protocole refait les lignes de compétences
listeProtocoles.addEventListener("change", function (evenement) {
  // Trop de protocoles cochés : on décoche celui qu'on vient de toucher
  const nombreCoches = document.querySelectorAll(
    'input[name="protocole"]:checked',
  ).length;
  if (nombreCoches > maxProtocoles) {
    evenement.target.checked = false;
    messageErreur.textContent =
      "Décocher d'abord un protocole (" + maxProtocoles + " au plus).";
    return;
  }

  messageErreur.textContent = "";
  afficherCompetences();
});

// ----------------------------------- Les points bonus ---------------------------------

// Lit la case des points bonus et recalcule le total
function changerBonus() {
  const valeur = Number(champBonus.value);
  if (Number.isInteger(valeur) && valeur >= 0) {
    pointsBonus = valeur;
  } else {
    pointsBonus = 0;
  }
  pointsTotal = pointsNiveau + pointsBonus;
  afficherPointsRestants();
}

// À chaque chiffre écrit ou effacé
champBonus.addEventListener("input", changerBonus);

// ----------------------------------- Le bouton « Suivant » ---------------------------------

formulaire.addEventListener("submit", function (evenement) {
  // On empêche la page de se recharger
  evenement.preventDefault();

  // 0. Aucune famille pour cette race : rien à choisir, on passe à la fiche
  if (aucuneFamille) {
    window.location.href = "fiche.html";
    return;
  }

  // 1. Une famille doit être choisie
  const boutonFamille = document.querySelector('input[name="famille"]:checked');
  if (boutonFamille === null) {
    messageErreur.textContent = "Choisir une famille de protocoles.";
    return;
  }

  // 2. Entre 1 protocole et le maximum permis
  const nombreCoches = document.querySelectorAll(
    'input[name="protocole"]:checked',
  ).length;
  if (nombreCoches === 0 || nombreCoches > maxProtocoles) {
    messageErreur.textContent =
      "Choisir entre 1 et " + maxProtocoles + " protocole(s).";
    return;
  }

  // 3. Tous les points de compétence doivent être dépensés
  const restants = pointsTotal - totalDepense();
  if (restants > 0) {
    messageErreur.textContent =
      "Dépenser tous les points de compétence (reste : " + restants + ").";
    return;
  }
  if (restants < 0) {
    messageErreur.textContent =
      "Retirer " + -restants + " point(s) de compétence.";
    return;
  }

  // 4. Tout est bon : on enregistre la famille et les points
  const protocole = {
    famille: boutonFamille.value,
    points: pointsCompetences,
    bonus: pointsBonus,
  };
  localStorage.setItem("protocole", JSON.stringify(protocole));

  // 5. Et on va voir la fiche
  window.location.href = "fiche.html";
});

// ----------------------------------- Remettre le protocole enregistré ---------------------------------

// familles : la liste lue dans protocole.json
function remettreProtocole(familles) {
  // 1. Rien d'enregistré : rien à remettre
  const texteProtocole = localStorage.getItem("protocole");
  if (texteProtocole === null) {
    return;
  }
  const enregistre = JSON.parse(texteProtocole);

  // 2. On cherche le bouton de la famille enregistrée
  //    (il n'existe pas si la race a changé et que la famille est interdite)
  const boutonFamille = document.querySelector(
    'input[name="famille"][value="' + enregistre.famille + '"]',
  );
  if (boutonFamille === null) {
    return;
  }

  // 3. On coche la famille et on montre ses protocoles
  boutonFamille.checked = true;
  for (const famille of familles) {
    if (famille.id === enregistre.famille) {
      afficherProtocoles(famille);
    }
  }

  // 4. On recoche chaque protocole enregistré
  for (const idProtocole in enregistre.points) {
    const caseProtocole = document.querySelector(
      'input[name="protocole"][value="' + idProtocole + '"]',
    );
    if (caseProtocole !== null) {
      caseProtocole.checked = true;
    }
  }

  // On remet les points bonus enregistrés (0 s'il n'y en avait pas)
  champBonus.value = enregistre.bonus || 0;
  changerBonus();

  // 5. On remet les points, puis on refait les lignes
  pointsCompetences = enregistre.points;
  afficherCompetences();
}

// ----------------------------------- Le démarrage ---------------------------------

chargerFamilles();
