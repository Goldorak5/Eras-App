// On trouve la boîte où poser les cartes
const listeRaces = document.getElementById("liste-races");

// Cette fonction va chercher le fichier des races
async function chargerRaces() {
  // 1. On demande le fichier, et on attend qu'il arrive
  const reponse = await fetch("data/race.json");
  //race deja sauvegarde
  const raceChoisie = localStorage.getItem("race");
  // 2. On transforme le texte du fichier en données JavaScript
  const races = await reponse.json();

  // 3. On passe chaque race, une par une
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
    if (race.id === raceChoisie) {
      bouton.checked = true;
    }

    // 4. Le nom de la race
    const nom = document.createElement("strong");
    nom.textContent = race.nom;

    // 5. Le résumé
    const resume = document.createElement("span");
    resume.textContent = race.resume;

    // 6. Le lien vers la description
    const lien = document.createElement("a");
    lien.className = "lien-description";
    lien.href = "race.html?id=" + race.id;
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

// ----------------------------------- Le récapitulatif de la faction ---------------------------------

// On trouve les deux bouts de texte du récapitulatif
const recapSigle = document.getElementById("recap-sigle");
const recapNom = document.getElementById("recap-nom");

// Cette fonction affiche la faction choisie à l'étape 1
async function afficherFaction() {
  // 1. On lit le carnet du navigateur : quelle faction a été choisie ?
  const idFaction = localStorage.getItem("faction");

  // 2. On va chercher la liste des factions
  const reponse = await fetch("data/faction.json");
  const factions = await reponse.json();

  // 3. On passe chaque faction, et on garde celle qui a le bon id
  for (const faction of factions) {
    if (faction.id === idFaction) {
      recapSigle.textContent = faction.sigle;
      recapNom.textContent = "Faction : " + faction.nom;
    }
  }
}

// On lance la fonction
afficherFaction();

// ----------------------------------- Le bouton « Suivant » ---------------------------------

// On trouve le formulaire et le paragraphe d'erreur
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");

// Quand le joueur appuie sur « Suivant »...
formulaire.addEventListener("submit", function (evenement) {
  // ...on empêche la page de se recharger
  evenement.preventDefault();

  // On cherche le bouton radio coché
  const choix = document.querySelector('input[name="race"]:checked');

  if (choix === null) {
    // Aucune race n'est choisie
    messageErreur.textContent = "Choisir une race.";
  } else {
    // Si le joueur change de race, les choix liés à l'ancienne race ne valent plus
    const ancienneRace = localStorage.getItem("race");
    if (choix.value !== ancienneRace) {
      localStorage.removeItem("origine");
      localStorage.removeItem("pointsRace");
    }

    // On écrit la race dans le carnet du navigateur
    localStorage.setItem("race", choix.value);

    // La page Origine décide : elle s'affiche, ou elle passe au personnage
    window.location.href = "creation-origine.html";
  }
});
