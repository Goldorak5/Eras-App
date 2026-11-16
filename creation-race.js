// On trouve la boîte où poser les cartes
const listeRaces = document.getElementById("liste-races");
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
  // 4. On passe chaque race, une par une
  for (const race of races) {
    // 1. La carte (la boîte extérieure)
    const carte = document.createElement("div");
    //CSS : on lui donne la classe carte-choix pour qu'elle ait le bon style
    carte.className = "carte-choix";

    // 2. La partie qu'on touche pour choisir
    const etiquette = document.createElement("label");
    etiquette.className = "choix";

    // 3. Le bouton radio (caché par le CSS)
    const bouton = document.createElement("input");
    bouton.type = "radio";
    bouton.name = "race";
    bouton.value = race.id;

    // 4. Le nom de la race
    const nom = document.createElement("strong");
    nom.textContent = race.nom;

    // 5. Le résumé
    const resume = document.createElement("span");
    resume.textContent = race.resume;

    // 6. Le lien vers la description
    const lien = document.createElement("a");
    lien.className = "lien-description";
    lien.href = "#";
    lien.textContent = "Voir la description ›";

    // On assemble : le bouton, le nom et le résumé vont dans l'étiquette
    etiquette.appendChild(bouton);
    etiquette.appendChild(nom);
    etiquette.appendChild(resume);

    // L'étiquette et le lien vont dans la carte
    carte.appendChild(etiquette);
    carte.appendChild(lien);

    // Et la carte va dans la page
    listeRaces.appendChild(carte);
  }
}

// On lance la fonction
chargerRaces();
