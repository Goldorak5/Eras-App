// ----------------------------------- Les endroits de la page ---------------------------------

const listeCombat = document.getElementById("liste-combat");
const listeScenario = document.getElementById("liste-scenario");
const nombreCombat = document.getElementById("nombre-combat");
const nombreScenario = document.getElementById("nombre-scenario");
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");
const rechercheCombat = document.getElementById("recherche-combat");
const rechercheScenario = document.getElementById("recherche-scenario");

// Combien d'identités de chaque sorte (calculé au démarrage, servira au « Suivant »)
let maxCombat = 0;
let maxScenario = 0;

// Les mots à afficher pour les charges (ex. "phase" → « par phase de combat »)
const nomsPar = {
  phase: "par phase de combat",
  cycle: "par cycle d'éveil",
};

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

// ----------------------------------- Charger la page ---------------------------------

async function chargerIdentites() {
  // 1. Les niveaux du personnage et les paliers des règles
  const reponseNiveau = await fetch("data/niveau.json");
  const regles = await reponseNiveau.json();
  const niveauCombat = Number(localStorage.getItem("niveauCombat"));
  const niveauScenario = Number(localStorage.getItem("niveauScenario"));

  maxCombat = compterPaliers(regles.combat.niveauxIdentite, niveauCombat);
  maxScenario = compterPaliers(regles.scenario.niveauxIdentite, niveauScenario);

  nombreCombat.textContent = "Choisir " + maxCombat + " identité(s) de combat.";
  nombreScenario.textContent =
    "Choisir " + maxScenario + " identité(s) scénaristique(s).";

  // 2. La liste des identités, et ce qui décrit notre personnage
  const reponse = await fetch("data/identite.json");
  const identites = await reponse.json();
  // On range les identités par ordre alphabétique de leur nom
  identites.sort(function (a, b) {
    return a.nom.localeCompare(b.nom, "fr");
  });
  const ids = trouverMesIds();

  // 3. Une carte par identité permise, dans le bon groupe
  for (const identite of identites) {
    if (estPermise(identite, ids) === false) {
      continue;
    }
    const carte = fabriquerCarteIdentite(identite);
    if (identite.type === "combat") {
      listeCombat.appendChild(carte);
    } else {
      listeScenario.appendChild(carte);
    }
  }
}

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
