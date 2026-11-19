// ----------------------------------- Les endroits de la page ---------------------------------

const listeGroupes = document.getElementById("liste-groupes");
const raceOrigine = document.getElementById("race-origine");

// ----------------------------------- Les origines de la race choisie ---------------------------------

async function chargerOrigines() {
  // 1. On lit le carnet : quelle race a été choisie ?
  const idRace = localStorage.getItem("race");

  // 2. On cherche cette race dans race.json
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  let raceChoisie = null;
  for (const race of races) {
    if (race.id === idRace) {
      raceChoisie = race;
    }
  }

  // 3. Pas de race, ou une race sans origines : rien à choisir ici,
  //    on passe directement à la création du personnage
  if (raceChoisie === null || raceChoisie.origines === null) {
    window.location.replace("creation-personnage.html");
    return;
  }
  raceOrigine.textContent = "Race : " + raceChoisie.nom;

  // 4. On va chercher le fichier d'origines de cette race
  const reponseOrigines = await fetch(raceChoisie.origines);
  const groupes = await reponseOrigines.json();

  // 5. On fabrique chaque groupe
  for (const groupe of groupes) {
    fabriquerGroupe(groupe);
  }
}

// ----------------------------------- Un groupe : un titre et ses cartes ---------------------------------

// groupe : un chapitre du catalogue (ex. « Membre supérieur »)
function fabriquerGroupe(groupe) {
  // Le titre du groupe
  const titre = document.createElement("h2");
  titre.textContent = groupe.nom;

  // La boîte des cartes de ce groupe
  const liste = document.createElement("div");
  liste.className = "liste-choix";

  // Une carte pour chaque option du groupe
  for (const option of groupe.options) {
    const carte = fabriquerCarte(groupe, option);
    liste.appendChild(carte);
  }

  listeGroupes.appendChild(titre);
  listeGroupes.appendChild(liste);
}

// ----------------------------------- Une carte ---------------------------------

// groupe : le chapitre auquel la carte appartient
// option : l'article de la carte (ex. « Bras de carbone »)
function fabriquerCarte(groupe, option) {
  const carte = document.createElement("div");
  carte.className = "carte-choix";

  const etiquette = document.createElement("label");
  etiquette.className = "choix";

  // Le bouton radio : un seul choix PAR GROUPE
  const bouton = document.createElement("input");
  bouton.type = "radio";
  bouton.name = groupe.id;
  bouton.value = option.id;

  const nom = document.createElement("strong");
  nom.textContent = option.nom;

  etiquette.appendChild(bouton);
  etiquette.appendChild(nom);
  carte.appendChild(etiquette);

  // On rapporte la carte à celui qui l'a demandée
  return carte;
}

// ----------------------------------- Le démarrage ---------------------------------

chargerOrigines();
