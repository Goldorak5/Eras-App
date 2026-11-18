// On trouve les endroits à remplir
const conseilNom = document.getElementById("conseil-nom");
const listeTailles = document.getElementById("liste-tailles");
const listePoids = document.getElementById("liste-poids");
const listeSexes = document.getElementById("liste-sexes");
const champNom = document.getElementById("nom");

// Le nombre de mots minimum du nom (1 tant qu'on n'a pas lu la race)
let nomMotsMin = 1;

// Si un nom a déjà été écrit, on le remet dans le champ
const nomEnregistre = localStorage.getItem("nom");
if (nomEnregistre !== null) {
  champNom.value = nomEnregistre;
}
// ----------------------------------- La race choisie ---------------------------------

// Cette fonction trouve la race choisie et la RAPPORTE (avec return)
async function trouverRaceChoisie() {
  // 1. On lit le carnet : quelle race a été choisie ?
  const idRace = localStorage.getItem("race");

  // 2. On va chercher la liste des races
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  // 3. On cherche la bonne race, et on la rapporte
  for (const race of races) {
    if (race.id === idRace) {
      return race;
    }
  }

  // 4. Si on arrive ici, aucune race n'a été trouvée
  return null;
}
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
      // On retient le nombre de mots minimum pour la vérification du « Suivant »
      nomMotsMin = race.nomMotsMin;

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
  // On lit le carnet : une taille a-t-elle déjà été choisie ?
  const tailleChoisie = localStorage.getItem("taille");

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
    // Si c'est la taille déjà choisie, on coche son bouton
    if (taille.id === tailleChoisie) {
      bouton.checked = true;
    }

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
  const poidsChoisi = localStorage.getItem("poids");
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
    if (poids.id === poidsChoisi) {
      bouton.checked = true;
    }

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
  const sexeChoisi = localStorage.getItem("sexe");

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
    if (sexe.id === sexeChoisi) {
      bouton.checked = true;
    }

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
// ----------------------------------- Le démarrage de la page ---------------------------------

async function demarrer() {
  // On va chercher la race UNE seule fois
  const race = await trouverRaceChoisie();
  console.log("Race trouvée :", race);

  // Pour l'instant, les fonctions travaillent encore comme avant
  afficherConseilNom();
  chargerTailles();
  chargerSexes();
  chargerPoids();
}

// On lance le démarrage
demarrer();
// ----------------------------------- Le bouton « Suivant » ---------------------------------

const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");

formulaire.addEventListener("submit", function (evenement) {
  // On empêche la page de se recharger
  evenement.preventDefault();

  // Le nom, sans les espaces au début et à la fin
  const nom = champNom.value.trim();
  // Le nombre de mots du nom
  const nombreMots = nom.split(/\s+/).length;

  // Les cartes cochées
  const taille = document.querySelector('input[name="taille"]:checked');
  const poids = document.querySelector('input[name="poids"]:checked');
  const sexe = document.querySelector('input[name="sexe"]:checked');

  // On vérifie dans l'ordre
  if (nom === "") {
    messageErreur.textContent = "Écrire un nom.";
  } else if (nombreMots < nomMotsMin) {
    messageErreur.textContent =
      "Écrire un nom d'au moins " + nomMotsMin + " mots.";
  } else if (taille === null) {
    messageErreur.textContent = "Choisir une taille.";
  } else if (poids === null) {
    messageErreur.textContent = "Choisir un poids.";
  } else if (sexe === null) {
    messageErreur.textContent = "Choisir un sexe.";
  } else {
    // Tout est bon : on écrit les choix dans le carnet
    localStorage.setItem("nom", nom);
    localStorage.setItem("taille", taille.value);
    localStorage.setItem("poids", poids.value);
    localStorage.setItem("sexe", sexe.value);
    // Et on va voir la fiche
    window.location.href = "fiche.html";
  }
});
