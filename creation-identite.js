// ----------------------------------- Les endroits de la page ---------------------------------

const listeCombat = document.getElementById("liste-combat");
const listeScenario = document.getElementById("liste-scenario");
const nombreCombat = document.getElementById("nombre-combat");
const nombreScenario = document.getElementById("nombre-scenario");
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");
const rechercheCombat = document.getElementById("recherche-combat");
const rechercheScenario = document.getElementById("recherche-scenario");
const bonusCombat = document.getElementById("bonus-combat");
const bonusScenario = document.getElementById("bonus-scenario");

// Combien d'identités données par les niveaux (calculé au démarrage)
let baseCombat = 0;
let baseScenario = 0;
// Le total à choisir = niveaux + bonus (servira au « Suivant »)
let maxCombat = 0;
let maxScenario = 0;

// ----------------------------------- Combien d'identités ---------------------------------

// Compte les paliers atteints (ex. paliers [1, 5, 10…] et niveau 7 → 2)
// paliers : la liste des niveaux qui donnent une identité
// niveau : le niveau du personnage
function compterPaliers(paliers, niveau) {
  let nombre = 0;
  for (const palier of paliers) {
    if (palier <= niveau) {
      nombre++;
    }
  }
  return nombre;
}

// ----------------------------------- Les identités permises ---------------------------------

// Rapporte la liste des id qui décrivent le personnage :
// sa race, puis chaque option choisie dans son origine (ex. ["pseumalion", "felin"])
function trouverMesIds() {
  const ids = [localStorage.getItem("race")];

  const texteOrigine = localStorage.getItem("origine");
  if (texteOrigine !== null) {
    const origine = JSON.parse(texteOrigine);
    for (const groupe in origine) {
      ids.push(origine[groupe]);
    }
  }
  return ids;
}

// Rapporte true si le personnage a le droit de prendre cette identité
// identite : une identité de identite.json
// ids : la liste rapportée par trouverMesIds()
function estPermise(identite, ids) {
  // Liste vide : tout le monde peut la prendre
  if (identite.reserveeA.length === 0) {
    return true;
  }
  // Sinon, il faut qu'un de nos id soit dans la liste
  for (const id of ids) {
    if (identite.reserveeA.includes(id)) {
      return true;
    }
  }
  return false;
}

// ----------------------------------- Une carte d'identité ---------------------------------

function fabriquerCarteIdentite(identite) {
  const carte = document.createElement("div");
  carte.className = "carte-choix";

  const etiquette = document.createElement("label");
  etiquette.className = "choix";

  // Une case à cocher : on peut en prendre plusieurs
  const caseACocher = document.createElement("input");
  caseACocher.type = "checkbox";
  caseACocher.name = identite.type;
  caseACocher.value = identite.id;

  const nom = document.createElement("strong");
  nom.textContent = identite.nom;

  const description = document.createElement("span");
  description.textContent = identite.description;

  etiquette.appendChild(caseACocher);
  etiquette.appendChild(nom);
  etiquette.appendChild(description);

  // Les charges, seulement si l'identité en a
  if (identite.charges !== null) {
    const charges = document.createElement("span");
    charges.className = "bonus";
    charges.textContent =
      "Charges : " +
      identite.charges.nombre +
      " " +
      nomsPar[identite.charges.par] +
      ".";
    etiquette.appendChild(charges);
  }

  carte.appendChild(etiquette);
  return carte;
}

// ----------------------------------- Les identités bonus ---------------------------------

// Lit un champ de bonus : un nombre entier de 0 ou plus, sinon null
function lireBonus(champ) {
  const nombre = Number(champ.value);
  if (champ.value === "" || Number.isInteger(nombre) === false || nombre < 0) {
    return null;
  }
  return nombre;
}

// Calcule combien d'identités choisir (niveaux + bonus) et l'écrit sur la page
function calculerMaximums() {
  // Un champ mal rempli compte pour 0 ici ; « Suivant » le refusera
  maxCombat = baseCombat + (lireBonus(bonusCombat) || 0);
  maxScenario = baseScenario + (lireBonus(bonusScenario) || 0);

  nombreCombat.textContent = "Choisir " + maxCombat + " identité(s) de combat.";
  nombreScenario.textContent =
    "Choisir " + maxScenario + " identité(s) scénaristique(s).";
}

// Chaque chiffre écrit dans un champ de bonus refait le calcul
bonusCombat.addEventListener("input", calculerMaximums);
bonusScenario.addEventListener("input", calculerMaximums);

// ----------------------------------- Charger la page ---------------------------------

async function chargerIdentites() {
  // 1. Les niveaux du personnage et les paliers des règles
  const reponseNiveau = await fetch("data/niveau.json");
  const regles = await reponseNiveau.json();
  const niveauCombat = Number(localStorage.getItem("niveauCombat"));
  const niveauScenario = Number(localStorage.getItem("niveauScenario"));

  baseCombat = compterPaliers(regles.combat.niveauxIdentite, niveauCombat);
  baseScenario = compterPaliers(
    regles.scenario.niveauxIdentite,
    niveauScenario,
  );

  // Les bonus déjà enregistrés : on les remet dans les champs
  const texteBonus = localStorage.getItem("identitesBonus");
  if (texteBonus !== null) {
    const bonus = JSON.parse(texteBonus);
    bonusCombat.value = bonus.combat;
    bonusScenario.value = bonus.scenario;
  }

  calculerMaximums();

  // 2. La liste des identités, et ce qui décrit notre personnage
  const reponse = await fetch("data/identite.json");
  const identites = await reponse.json();
  // On range les identités par ordre alphabétique de leur nom
  identites.sort(function (a, b) {
    return a.nom.localeCompare(b.nom, "fr");
  });
  const ids = trouverMesIds();

  // Les identités déjà enregistrées (ou une liste vide)
  const texteIdentites = localStorage.getItem("identites");
  let identitesEnregistrees = [];
  if (texteIdentites !== null) {
    identitesEnregistrees = JSON.parse(texteIdentites);
  }

  // 3. Une carte par identité permise, dans le bon groupe
  for (const identite of identites) {
    if (estPermise(identite, ids) === false) {
      continue;
    }
    const carte = fabriquerCarteIdentite(identite);
    // Si cette identité était déjà choisie, on recoche sa case
    if (identitesEnregistrees.includes(identite.id)) {
      carte.querySelector("input").checked = true;
    }
    if (identite.type === "combat") {
      listeCombat.appendChild(carte);
    } else {
      listeScenario.appendChild(carte);
    }
  }
}

// ----------------------------------- Le bouton « Suivant » ---------------------------------

formulaire.addEventListener("submit", function (evenement) {
  // On empêche la page de se recharger
  evenement.preventDefault();

  // 0. Les champs de bonus doivent être des nombres entiers de 0 ou plus
  const nombreBonusCombat = lireBonus(bonusCombat);
  const nombreBonusScenario = lireBonus(bonusScenario);
  if (nombreBonusCombat === null || nombreBonusScenario === null) {
    messageErreur.textContent =
      "Entrer un nombre d'identités bonus (0 ou plus).";
    return;
  }

  // 1. Les cases cochées de chaque sorte
  const cochesCombat = document.querySelectorAll(
    'input[name="combat"]:checked',
  );
  const cochesScenario = document.querySelectorAll(
    'input[name="scenario"]:checked',
  );

  // 2. Il faut exactement le bon nombre de chaque sorte
  if (cochesCombat.length !== maxCombat) {
    messageErreur.textContent =
      "Choisir " +
      maxCombat +
      " identité(s) de combat (cochées : " +
      cochesCombat.length +
      ").";
    return;
  }
  if (cochesScenario.length !== maxScenario) {
    messageErreur.textContent =
      "Choisir " +
      maxScenario +
      " identité(s) scénaristique(s) (cochées : " +
      cochesScenario.length +
      ").";
    return;
  }

  // 3. On range tous les id cochés dans une seule liste
  const identites = [];
  for (const caseACocher of cochesCombat) {
    identites.push(caseACocher.value);
  }
  for (const caseACocher of cochesScenario) {
    identites.push(caseACocher.value);
  }

  // 4. On l'écrit dans le carnet, et on va voir la fiche
  localStorage.setItem("identites", JSON.stringify(identites));
  localStorage.setItem(
    "identitesBonus",
    JSON.stringify({
      combat: nombreBonusCombat,
      scenario: nombreBonusScenario,
    }),
  );
  window.location.href = "creation-protocole.html";
});

// ----------------------------------- La recherche ---------------------------------

// Rend un texte facile à comparer : en minuscules et sans accents
// (ex. « Âme-Sœur » → « ame-sœur »)
function simplifier(texte) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Fait marcher un champ de recherche sur une liste de cartes
// champ : le champ où le joueur écrit
// liste : la boîte des cartes à filtrer
function brancherRecherche(champ, liste) {
  // À chaque lettre écrite ou effacée
  champ.addEventListener("input", function () {
    const recherche = simplifier(champ.value);
    const cartes = liste.querySelectorAll(".carte-choix");

    // On cache chaque carte dont le nom ne contient pas la recherche
    for (const carte of cartes) {
      const nom = simplifier(carte.querySelector("strong").textContent);
      carte.hidden = nom.includes(recherche) === false;
    }
  });

  // La touche Entrée ne doit pas envoyer le formulaire
  champ.addEventListener("keydown", function (evenement) {
    if (evenement.key === "Enter") {
      evenement.preventDefault();
    }
  });
}

brancherRecherche(rechercheCombat, listeCombat);
brancherRecherche(rechercheScenario, listeScenario);
// ----------------------------------- Le démarrage ---------------------------------

chargerIdentites();
