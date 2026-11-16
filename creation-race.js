// Cette fonction va chercher le fichier des races
async function chargerRaces() {
  // 1. On demande le fichier, et on attend qu'il arrive
  const reponse = await fetch("data/race.json");

  // 2. On transforme le texte du fichier en données JavaScript
  const races = await reponse.json();

  // 3. On regarde ce qu'on a reçu
  console.log(races);
  console.log("Nombre de races : " + races.length);
  console.log("La première race : " + races[0].nom);
}

// On lance la fonction
chargerRaces();
