// On lit la partie de l'adresse après le « ? »
const parametres = new URLSearchParams(window.location.search);

// On prend la valeur du paramètre « id » (ex. "pseumalion")
const idRace = parametres.get("id");

// On trouve les endroits de la page à remplir
const raceNom = document.getElementById("race-nom");
const raceResume = document.getElementById("race-resume");
const raceDescription = document.getElementById("race-description");
const raceTailles = document.getElementById("race-tailles");
const racePoids = document.getElementById("race-poids");
const raceSexes = document.getElementById("race-sexes");
const raceRegleNom = document.getElementById("race-regle-nom");

// Cette fonction transforme une liste d'id en liste de noms, puis l'affiche
// idPermis : les id permis (ex. ["petit", "standard"])
// fichier : le fichier où trouver les noms (ex. "data/taille.json")
// endroit : l'élément de la page à remplir
async function afficherPermis(idPermis, fichier, endroit) {
  // 1. On va chercher le fichier
  const reponse = await fetch(fichier);
  const liste = await reponse.json();

  // 2. Une liste vide, pour ramasser les noms
  const noms = [];

  // 3. On garde seulement les éléments permis
  for (const element of liste) {
    if (idPermis.includes(element.id)) {
      noms.push(element.nom);
    }
  }

  // 4. On colle les noms avec une virgule entre chacun
  endroit.textContent = noms.join(", ");
}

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
      // La description complète (pas encore écrite pour toutes les races)
      if (race.description === null) {
        raceDescription.textContent = "Description à venir.";
      } else {
        raceDescription.textContent = race.description;
      }

      // 3. Les listes permises (les noms viennent des autres fichiers)
      afficherPermis(race.taillesPermises, "data/taille.json", raceTailles);
      afficherPermis(race.poidsPermis, "data/poids.json", racePoids);
      afficherPermis(race.sexesPermis, "data/sexe.json", raceSexes);

      // 4. La règle du nom
      if (race.conseilNom === null) {
        raceRegleNom.textContent = "Aucune règle particulière.";
      } else {
        raceRegleNom.textContent = race.conseilNom;
      }
    }
  }
}

// On lance la fonction
afficherRace();
