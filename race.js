// On lit la partie de l'adresse après le « ? » trouver adresse de la bonne description
const parametres = new URLSearchParams(window.location.search);

// On prend la valeur du paramètre « id » (ex. "pseumalion")
const idRace = parametres.get("id");

// On trouve les endroits de la page à remplir
const raceNom = document.getElementById("race-nom");
const raceResume = document.getElementById("race-resume");

// Cette fonction remplit la page avec la race demandée
async function afficherRace() {
  // 1. On va chercher la liste des races
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  // 2. On passe chaque race, et on garde celle qui a le bon id
  for (const race of races) {
    if (race.id === idRace) {
      raceNom.textContent = race.nom;
      raceResume.textContent = race.resume;
    }
  }
}

// On lance la fonction
afficherRace();
