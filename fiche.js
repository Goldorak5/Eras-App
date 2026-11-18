// On trouve les endroits à remplir sur la fiche
const ficheFaction = document.getElementById("fiche-faction");
const ficheRace = document.getElementById("fiche-race");
const ficheNom = document.getElementById("fiche-nom");
const ficheTaille = document.getElementById("fiche-taille");
const fichePoids = document.getElementById("fiche-poids");
const ficheSexe = document.getElementById("fiche-sexe");

// ----------------------------------- La faction (avec son sigle) ---------------------------------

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

// ----------------------------------- Une fonction pour les autres choix ---------------------------------

// cle : le nom de la note dans le carnet (ex. "race")
// fichier : le fichier JSON où chercher (ex. "data/race.json")
// endroit : l'élément de la page où écrire le nom trouvé
async function afficherChoix(cle, fichier, endroit) {
  // 1. On lit le carnet
  const idChoisi = localStorage.getItem(cle);

  // 2. On va chercher la liste dans le fichier
  const reponse = await fetch(fichier);
  const liste = await reponse.json();

  // 3. On cherche l'élément qui a le bon id, et on écrit son nom
  for (const element of liste) {
    if (element.id === idChoisi) {
      endroit.textContent = element.nom;
    }
  }
}

// ----------------------------------- Le nom ---------------------------------

// Le nom est écrit directement dans le carnet : pas besoin de JSON
const nom = localStorage.getItem("nom");
if (nom !== null) {
  ficheNom.textContent = nom;
}

// ----------------------------------- On remplit la fiche ---------------------------------

afficherFaction();
afficherChoix("race", "data/race.json", ficheRace);
afficherChoix("taille", "data/taille.json", ficheTaille);
afficherChoix("poids", "data/poids.json", fichePoids);
afficherChoix("sexe", "data/sexe.json", ficheSexe);
