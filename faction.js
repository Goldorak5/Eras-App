// On lit la partie de l'adresse après le « ? » trouver adresse de la bonne description
const parametres = new URLSearchParams(window.location.search);

// On prend la valeur du paramètre « id » (ex. "pseumalion")
const idFaction = parametres.get("id");

// On trouve les endroits de la page à remplir
const factionNom = document.getElementById("faction-nom");
const factionResume = document.getElementById("faction-resume");

// Cette fonction remplit la page avec la faction demandée
async function afficherFaction() {
  // 1. On va chercher la liste des factions
  const reponse = await fetch("data/faction.json");
  const factions = await reponse.json();

  // 2. On passe chaque faction, et on garde celle qui a le bon id
  for (const faction of factions) {
    if (faction.id === idFaction) {
      factionNom.textContent = faction.nom;
      factionResume.textContent = faction.resume;
    }
  }
}

// On lance la fonction
afficherFaction();
