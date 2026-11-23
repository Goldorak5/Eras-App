// ----------------------------------- Terminer le personnage ---------------------------------

const boutonTerminer = document.getElementById("bouton-terminer");
const messageErreur = document.getElementById("message-erreur");

// Les étapes que tout personnage doit avoir faites
// cle : la clé du carnet (localStorage)
// etape : ce qu'on écrit au joueur s'il manque cette étape
const etapesObligatoires = [
  { cle: "faction", etape: "la faction" },
  { cle: "race", etape: "la race" },
  { cle: "nom", etape: "le nom" },
  { cle: "taille", etape: "la taille" },
  { cle: "poids", etape: "la catégorie de poids" },
  { cle: "sexe", etape: "le sexe" },
  { cle: "niveauCombat", etape: "le niveau de combat" },
  { cle: "niveauScenario", etape: "le niveau scénaristique" },
  { cle: "adn", etape: "l'ADN" },
  { cle: "pointsCombat", etape: "les points de combat (page de l'ADN)" },
  {
    cle: "pointsRobVit",
    etape: "les points de Robustesse ou Vitalité (page de l'ADN)",
  },
  { cle: "identites", etape: "les identités" },
];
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
  "identites",
  "protocole",
];

// Les clés de travail, utiles seulement pendant la création
const clesTravail = ["adnResultats"];

// Rassemble tout le carnet de création dans un seul objet
function rassemblerPersonnage() {
  // Un numéro unique : le nombre de millisecondes depuis 1970
  const personnage = { id: Date.now() };

  for (const cle of clesTexte) {
    personnage[cle] = localStorage.getItem(cle);
  }
  for (const cle of clesNombre) {
    personnage[cle] = Number(localStorage.getItem(cle));
  }
  for (const cle of clesJson) {
    const texte = localStorage.getItem(cle);
    if (texte === null) {
      personnage[cle] = null; // ex. pas d'origine pour un Humain
    } else {
      personnage[cle] = JSON.parse(texte);
    }
  }
  return personnage;
}

// Ajoute le personnage à la liste "personnages" du carnet
function enregistrerPersonnage(personnage) {
  // La liste déjà enregistrée, ou une liste vide la première fois
  let personnages = [];
  const texteListe = localStorage.getItem("personnages");
  if (texteListe !== null) {
    personnages = JSON.parse(texteListe);
  }

  personnages.push(personnage);
  localStorage.setItem("personnages", JSON.stringify(personnages));
}

// Efface les clés de création, pour commencer le prochain personnage à neuf
function viderCreation() {
  const toutesLesCles = clesTexte.concat(clesNombre, clesJson, clesTravail);
  for (const cle of toutesLesCles) {
    localStorage.removeItem(cle);
  }
}

// Rapporte la liste des étapes pas encore faites (vide si tout est fait)
async function trouverEtapesManquantes() {
  const manquantes = [];

  // 1. Les étapes obligatoires pour tout le monde
  for (const etape of etapesObligatoires) {
    if (localStorage.getItem(etape.cle) === null) {
      manquantes.push(etape.etape);
    }
  }

  // 2. Les étapes qui dépendent de la race (seulement si une race est choisie)
  const idRace = localStorage.getItem("race");
  if (idRace !== null) {
    // 2a. L'origine et les points de race, selon race.json
    const reponseRace = await fetch("data/race.json");
    const races = await reponseRace.json();
    for (const race of races) {
      if (race.id === idRace) {
        if (
          race.origines !== null &&
          localStorage.getItem("origine") === null
        ) {
          manquantes.push("l'origine");
        }
        if (
          race.adnADistribuer > 0 &&
          localStorage.getItem("pointsRace") === null
        ) {
          manquantes.push("les points de race (page de l'ADN)");
        }
      }
    }

    // 2b. Le protocole, s'il existe au moins une famille permise à cette race
    const reponseProtocole = await fetch("data/protocole.json");
    const familles = await reponseProtocole.json();
    let famillesPermises = 0;
    for (const famille of familles) {
      if (famille.interditA.includes(idRace) === false) {
        famillesPermises++;
      }
    }
    if (famillesPermises > 0 && localStorage.getItem("protocole") === null) {
      manquantes.push("le protocole");
    }
  }

  return manquantes;
}

boutonTerminer.addEventListener("click", async function () {
  // 1. Il manque des étapes : on les nomme et on s'arrête
  const manquantes = await trouverEtapesManquantes();
  if (manquantes.length > 0) {
    messageErreur.textContent =
      "Terminer d'abord : " + manquantes.join(", ") + ".";
    return;
  }

  // 2. Tout est fait : on demande confirmation
  const accepte = confirm(
    "Terminer le personnage ?\n\n" +
      "Une fois terminé, il sera enregistré et ne pourra plus être modifié.",
  );
  if (accepte === false) {
    return;
  }

  // 3. Le joueur a dit OK : on enregistre le personnage
  const personnage = rassemblerPersonnage();
  enregistrerPersonnage(personnage);

  // 4. On vide le carnet de création et on retourne à l'accueil
  viderCreation();
  window.location.href = "accueil.html";
});

// ----------------------------------- On remplit la fiche ---------------------------------

afficherFiche();
