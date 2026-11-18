// On trouve les endroits à remplir
const conseilNom = document.getElementById("conseil-nom");
const listeTailles = document.getElementById("liste-tailles");
const listePoids = document.getElementById("liste-poids");
const listeSexes = document.getElementById("liste-sexes");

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
    const carte = document.createElement("div");
    carte.className = "carte-choix";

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
// ----------------------------------- Les cartes de poids ---------------------------------

async function chargerPoids() {
  // 1. On trouve les poids permis par la race choisie
  const idRace = localStorage.getItem("race");
  const reponseRaces = await fetch("data/race.json");
  const races = await reponseRaces.json();

  let poidsPermis = [];
  for (const race of races) {
    if (race.id === idRace) {
      poidsPermis = race.poidsPermis;
    }
  }

  // 2. On va chercher la liste des catégories de poids
  const reponse = await fetch("data/poids.json");
  const categoriesPoids = await reponse.json();

  // 3. On fabrique une carte pour chaque catégorie permise
  for (const poids of categoriesPoids) {
    // Si la race ne permet pas ce poids, on passe au suivant
    if (poidsPermis.includes(poids.id) === false) {
      continue;
    }

    // La carte
    const carte = document.createElement("div");
    carte.className = "carte-choix";

    // La partie qu'on touche pour choisir
    const etiquette = document.createElement("label");
    etiquette.className = "choix";

    // Le bouton radio (caché par le CSS)
    const bouton = document.createElement("input");
    bouton.type = "radio";
    bouton.name = "poids";
    bouton.value = poids.id;

    // Le nom de la catégorie
    const nom = document.createElement("strong");
    nom.textContent = poids.nom;

    // La mesure (en livres)
    const mesure = document.createElement("span");
    if (poids.poidsMax === null) {
      mesure.textContent = poids.poidsMin + " livres et plus";
    } else {
      mesure.textContent = poids.poidsMin + " à " + poids.poidsMax + " livres";
    }

    // La description
    const description = document.createElement("span");
    description.textContent = poids.description;

    // Les bonus : PM et RES
    const bonus = document.createElement("span");
    bonus.className = "bonus";
    bonus.textContent = "PM : " + poids.pm + " · RES : " + poids.res;

    // On assemble
    etiquette.appendChild(bouton);
    etiquette.appendChild(nom);
    etiquette.appendChild(mesure);
    etiquette.appendChild(description);
    etiquette.appendChild(bonus);
    carte.appendChild(etiquette);
    listePoids.appendChild(carte);
  }
}
// ----------------------------------- Les cartes de sexe ---------------------------------

async function chargerSexes() {
  // 1. On trouve les sexes permis par la race choisie
  const idRace = localStorage.getItem("race");
  const reponseRaces = await fetch("data/race.json");
  const races = await reponseRaces.json();

  let sexesPermis = [];
  for (const race of races) {
    if (race.id === idRace) {
      sexesPermis = race.sexesPermis;
    }
  }

  // 2. On va chercher la liste des sexes
  const reponse = await fetch("data/sexe.json");
  const sexes = await reponse.json();

  // 3. On fabrique une carte pour chaque sexe permis
  for (const sexe of sexes) {
    // Si la race ne permet pas ce sexe, on passe au suivant
    if (sexesPermis.includes(sexe.id) === false) {
      continue;
    }

    // La carte
    const carte = document.createElement("div");
    carte.className = "carte-choix";

    // La partie qu'on touche pour choisir
    const etiquette = document.createElement("label");
    etiquette.className = "choix";

    // Le bouton radio (caché par le CSS)
    const bouton = document.createElement("input");
    bouton.type = "radio";
    bouton.name = "sexe";
    bouton.value = sexe.id;

    // S'il n'y a qu'un seul choix possible, on le coche d'avance
    if (sexesPermis.length === 1) {
      bouton.checked = true;
    }

    // Le nom
    const nom = document.createElement("strong");
    nom.textContent = sexe.nom;

    // On assemble
    etiquette.appendChild(bouton);
    etiquette.appendChild(nom);
    carte.appendChild(etiquette);
    listeSexes.appendChild(carte);
  }
}
// On lance les deux fonctions
afficherConseilNom();
chargerTailles();
chargerSexes();
chargerPoids();
