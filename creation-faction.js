// On trouve la boîte où poser les cartes
const listeFactions = document.getElementById("liste-factions");
// Cette fonction va chercher le fichier des factions
async function chargerFactions() {
  // 1. On demande le fichier, et on attend qu'il arrive
  const reponse = await fetch("data/faction.json");
  // 2. On transforme le texte du fichier en données JavaScript
  const factions = await reponse.json();
  // On lit le carnet : une faction a-t-elle déjà été choisie ?
  const factionChoisie = localStorage.getItem("faction");

  // 3. On passe chaque faction, une par une
  for (const faction of factions) {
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
    bouton.name = "faction";
    bouton.value = faction.id;
    // Si c'est la faction déjà choisie, on coche son bouton
    if (faction.id === factionChoisie) {
      bouton.checked = true;
    }

    // 4. Le nom de la faction
    const nom = document.createElement("strong");
    nom.textContent = faction.nom;

    // 5. Le résumé
    const resume = document.createElement("span");
    resume.textContent = faction.resume;

    // 6. Le Sigle
    const sigle = document.createElement("span");
    sigle.textContent = faction.sigle;

    // 7. Le lien vers la description
    const lien = document.createElement("a");
    lien.className = "lien-description";
    lien.href = "faction.html?id=" + faction.id;
    lien.textContent = "Voir la description ›";

    // On assemble : le bouton, le nom et le résumé vont dans l'étiquette
    etiquette.appendChild(bouton);
    etiquette.appendChild(nom);
    etiquette.appendChild(resume);
    etiquette.appendChild(sigle);

    // L'étiquette et le lien vont dans la carte
    carte.appendChild(etiquette);
    carte.appendChild(lien);

    // Et la carte va dans la page
    listeFactions.appendChild(carte);
  }
}

// On lance la fonction
chargerFactions();

// ----------------------------------- Le bouton « Suivant » ---------------------------------

// On trouve le formulaire et le paragraphe d'erreur
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");

// Quand le joueur appuie sur « Suivant »...
formulaire.addEventListener("submit", function (evenement) {
  // ...on empêche la page de se recharger
  evenement.preventDefault();

  // On cherche le bouton radio coché
  const choix = document.querySelector('input[name="faction"]:checked');

  if (choix === null) {
    // Aucune faction n'est choisie
    messageErreur.textContent = "Choisir une faction.";
  } else {
    // On écrit la faction dans le carnet du navigateur
    localStorage.setItem("faction", choix.value);
    // On passe à l'étape suivante
    window.location.href = "creation-race.html";
  }
});
