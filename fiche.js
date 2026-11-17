// On trouve les deux endroits à remplir sur la fiche
const ficheFaction = document.getElementById("fiche-faction");
const ficheRace = document.getElementById("fiche-race");

// ----------------------------------- La faction ---------------------------------

async function afficherFaction() {
  // 1. On lit le carnet : quelle faction a été choisie ?
  const idFaction = localStorage.getItem("faction");

  // 2. On va chercher la liste des factions
  const reponse = await fetch("data/faction.json");
  const factions = await reponse.json();

  // 3. On cherche celle qui a le bon id
  for (const faction of factions) {
    if (faction.id === idFaction) {
      ficheFaction.textContent = faction.nom + " (" + faction.sigle + ")";
    }
  }
}

// ----------------------------------- La race ---------------------------------

async function afficherRace() {
  // 1. On lit le carnet : quelle race a été choisie ?
  const idRace = localStorage.getItem("race");

  // 2. On va chercher la liste des races
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  // 3. On cherche celle qui a le bon id
  for (const race of races) {
    if (race.id === idRace) {
      ficheRace.textContent = race.nom;
    }
  }
}

// On lance les deux fonctions
afficherFaction();
afficherRace();
