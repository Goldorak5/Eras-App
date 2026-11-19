// On trouve la boîte où poser les cartes
const listeAdn = document.getElementById("liste-adn");

// Cette fonction fabrique une carte pour chaque branche d'ADN
async function chargerBranches() {
  // 1. On va chercher la liste des branches
  const reponse = await fetch("data/adn.json");
  const branches = await reponse.json();

  // 2. On fabrique une carte pour chaque branche
  for (const branche of branches) {
    // La carte
    const carte = document.createElement("div");
    carte.className = "carte-adn";

    // L'en-tête : la boule de couleur et le nom
    const entete = document.createElement("div");
    entete.className = "entete-adn";

    const boule = document.createElement("span");
    boule.className = "boule";
    boule.style.backgroundColor = branche.couleur;

    const nom = document.createElement("strong");
    nom.textContent = branche.nom;

    // La case où l'on posera un jeton (vide au début)
    const caseAdn = document.createElement("span");
    caseAdn.className = "case-adn";
    caseAdn.id = "case-" + branche.id;

    // On assemble
    entete.appendChild(boule);
    entete.appendChild(nom);
    entete.appendChild(caseAdn);
    carte.appendChild(entete);
    listeAdn.appendChild(carte);
  }
}

// On lance la fonction
chargerBranches();
// ----------------------------------- La consigne ---------------------------------

// On trouve le paragraphe de la consigne
const consigneAdn = document.getElementById("consigne-adn");

// Cette fonction écrit la consigne à partir des règles
async function afficherConsigne() {
  // On va chercher la feuille de règles
  const reponse = await fetch("data/regle.json");
  const regles = await reponse.json();

  // On écrit la consigne avec les valeurs des règles
  consigneAdn.textContent =
    "Lancer " +
    regles.adnDes +
    " " +
    regles.adnLancers +
    " fois. " +
    "Écrire ensuite chaque total dans la branche de son choix. " +
    "Un total sous " +
    regles.adnMin +
    " doit être relancé.";

  // On fabrique autant de champs que de lancers
  fabriquerChampsResultats(regles.adnLancers);
}

// On lance la fonction
afficherConsigne();

// ----------------------------------- Les champs des résultats ---------------------------------

// On trouve la boîte des champs
const champsResultats = document.getElementById("champs-resultats");

// Cette fonction fabrique un champ par lancer
// nombre : combien de champs fabriquer (ex. 7)
function fabriquerChampsResultats(nombre) {
  for (let numero = 1; numero <= nombre; numero++) {
    const champ = document.createElement("input");
    champ.type = "number";
    champ.inputMode = "numeric";
    champ.className = "champ-resultat";
    champ.placeholder = "#" + numero;
    champsResultats.appendChild(champ);
  }
}
