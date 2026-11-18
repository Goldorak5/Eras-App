// On trouve les endroits à remplir
const conseilNom = document.getElementById("conseil-nom");
const listeTailles = document.getElementById("liste-tailles");

// ----------------------------------- Le conseil pour le nom ---------------------------------

async function afficherConseilNom() {
  // 1. On lit le carnet : quelle race a été choisie ?
  const idRace = localStorage.getItem("race");

  // 2. On va chercher la liste des races
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  // 3. On cherche la bonne race, et on affiche son conseil s'il y en a un
  for (const race of races) {
    if (race.id === idRace) {
      if (race.conseilNom !== null) {
        conseilNom.textContent = race.conseilNom;
      }
    }
  }
}

// ----------------------------------- Les cartes de taille ---------------------------------

async function chargerTailles() {
  // 1. On trouve les tailles permises par la race choisie
  const idRace = localStorage.getItem("race");
  const reponseRaces = await fetch("data/race.json");
  const races = await reponseRaces.json();

  let taillesPermises = [];
  for (const race of races) {
    if (race.id === idRace) {
      taillesPermises = race.taillesPermises;
    }
  }

  // 2. On va chercher la liste des tailles
  const reponse = await fetch("data/taille.json");
  const tailles = await reponse.json();

  // 3. On fabrique une carte pour chaque taille
  for (const taille of tailles) {
    // Si la race ne permet pas cette taille, on passe à la suivante
    if (taillesPermises.includes(taille.id) === false) {
      continue;
    }

    // La carte
    const carte = document.createElement("div");

    // La partie qu'on touche pour choisir
    const etiquette = document.createElement("label");
    etiquette.className = "choix";

    // Le bouton radio (caché par le CSS)
    const bouton = document.createElement("input");
    bouton.type = "radio";
    bouton.name = "taille";
    bouton.value = taille.id;

    // Le nom de la taille
    const nom = document.createElement("strong");
    nom.textContent = taille.nom;

    // La mesure (en pieds)
    const mesure = document.createElement("span");
    if (taille.tailleMax === null) {
      mesure.textContent = taille.tailleMin + " pieds et plus";
    } else {
      mesure.textContent =
        taille.tailleMin + " à " + taille.tailleMax + " pieds";
    }

    // La description
    const description = document.createElement("span");
    description.textContent = taille.description;

    // Les bonus : étendue et acrobatie
    const bonus = document.createElement("span");
    bonus.className = "bonus";
    if (taille.accrobatie === null) {
      bonus.textContent = "Étendue : " + taille.etendu + " · Acro : aucune";
    } else {
      bonus.textContent =
        "Étendue : " + taille.etendu + " · Acro : " + taille.accrobatie;
    }

    // On assemble
    etiquette.appendChild(bouton);
    etiquette.appendChild(nom);
    etiquette.appendChild(mesure);
    etiquette.appendChild(description);
    etiquette.appendChild(bonus);
    carte.appendChild(etiquette);
    listeTailles.appendChild(carte);
  }
}

// On lance les deux fonctions
afficherConseilNom();
chargerTailles();
