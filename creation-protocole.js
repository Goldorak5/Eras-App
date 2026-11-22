// ----------------------------------- Les endroits de la page ---------------------------------

const listeFamilles = document.getElementById("liste-familles");
const titreProtocoles = document.getElementById("titre-protocoles");
const nombreProtocoles = document.getElementById("nombre-protocoles");
const listeProtocoles = document.getElementById("liste-protocoles");
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");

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
  caseACocher.type = "checkbox";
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

  etiquette.appendChild(caseACocher);
  etiquette.appendChild(nom);
  etiquette.appendChild(infos);
  etiquette.appendChild(description);
  etiquette.appendChild(passif);
  carte.appendChild(etiquette);
  return carte;
}

// ----------------------------------- Montrer les protocoles d'une famille ---------------------------------

function afficherProtocoles(famille) {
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
    listeFamilles.textContent =
      "Aucune famille de protocoles pour cette race pour l'instant.";
  }
}

// ----------------------------------- Le démarrage ---------------------------------

chargerFamilles();
