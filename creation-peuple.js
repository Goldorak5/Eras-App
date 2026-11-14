// Cette fonction va chercher le fichier des peuples
async function chargerPeuples() {
  // 1. On demande le fichier, et on attend qu'il arrive
  const reponse = await fetch("data/peuple.json");

  // 2. On transforme le texte du fichier en données JavaScript
  const peuples = await reponse.json();

  // 3. On regarde ce qu'on a reçu
  console.log(peuples);
  console.log("Nombre de peuples : " + peuples.length);
  console.log("Le premier peuple : " + peuples[0].nom);
}

// On lance la fonction
chargerPeuples();
