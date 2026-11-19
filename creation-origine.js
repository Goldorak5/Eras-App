// ----------------------------------- Les endroits de la page ---------------------------------

const listeGroupes = document.getElementById("liste-groupes");
const raceOrigine = document.getElementById("race-origine");

// Le formulaire et le message d'erreur
const formulaire = document.querySelector("form");
const messageErreur = document.getElementById("message-erreur");

// Les groupes de la race (remplis plus bas, pour le bouton « Suivant »)
let groupesOrigine = [];

// L'origine déjà enregistrée ({} = rien encore)
let origineEnregistree = {};
// La liste des branches d'ADN (pour leurs vrais noms, remplie plus bas)
let branchesAdn = [];

// ----------------------------------- Les origines de la race choisie ---------------------------------

async function chargerOrigines() {
  // 1. On lit le carnet : quelle race a été choisie ?
  const idRace = localStorage.getItem("race");

  // 2. On cherche cette race dans race.json
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  let raceChoisie = null;
  for (const race of races) {
    if (race.id === idRace) {
      raceChoisie = race;
    }
  }

  // 3. Pas de race, ou une race sans origines : rien à choisir ici,
  //    on passe directement à la création du personnage
  if (raceChoisie === null || raceChoisie.origines === null) {
    window.location.replace("creation-personnage.html");
    return;
  }
  raceOrigine.textContent = "Race : " + raceChoisie.nom;

  // 4. On va chercher le fichier d'origines de cette race
  const reponseOrigines = await fetch(raceChoisie.origines);
  const groupes = await reponseOrigines.json();
  // On garde les groupes pour le bouton « Suivant »
  groupesOrigine = groupes;

  // Une origine a-t-elle déjà été enregistrée ?
  const texteOrigine = localStorage.getItem("origine");
  if (texteOrigine !== null) {
    origineEnregistree = JSON.parse(texteOrigine);
  }
  // On va chercher les branches d'ADN, pour écrire leurs vrais noms
  const reponseAdn = await fetch("data/adn.json");
  branchesAdn = await reponseAdn.json();

  // 5. On fabrique chaque groupe
  for (const groupe of groupes) {
    fabriquerGroupe(groupe);
  }
}

// ----------------------------------- Un groupe : un titre et ses cartes ---------------------------------

// groupe : un chapitre du catalogue (ex. « Membre supérieur »)
function fabriquerGroupe(groupe) {
  // Le titre du groupe
  const titre = document.createElement("h2");
  titre.textContent = groupe.nom;

  // La boîte des cartes de ce groupe
  const liste = document.createElement("div");
  liste.className = "liste-choix";

  // Une carte pour chaque option du groupe
  for (const option of groupe.options) {
    const carte = fabriquerCarte(groupe, option);
    liste.appendChild(carte);
  }

  listeGroupes.appendChild(titre);
  listeGroupes.appendChild(liste);
}

// ----------------------------------- Une carte ---------------------------------

// groupe : le chapitre auquel la carte appartient
// option : l'article de la carte (ex. « Bras de carbone »)
function fabriquerCarte(groupe, option) {
  const carte = document.createElement("div");
  carte.className = "carte-choix";

  const etiquette = document.createElement("label");
  etiquette.className = "choix";

  // Le bouton radio : un seul choix PAR GROUPE
  const bouton = document.createElement("input");
  bouton.type = "radio";
  bouton.name = groupe.id;
  bouton.value = option.id;
  // Si c'est l'option déjà choisie pour ce groupe, on la coche
  if (origineEnregistree[groupe.id] === option.id) {
    bouton.checked = true;
  }

  const nom = document.createElement("strong");
  nom.textContent = option.nom;

  // Ce que donne cette option, en vert
  const bonus = document.createElement("span");
  bonus.className = "bonus";
  bonus.textContent = decrireOption(option);

  etiquette.appendChild(bouton);
  etiquette.appendChild(nom);
  etiquette.appendChild(bonus);
  carte.appendChild(etiquette);

  // On rapporte la carte à celui qui l'a demandée
  return carte;
}

// ----------------------------------- Ce que donne une option ---------------------------------

// option : l'article à décrire (ex. « Félin »)
// Rapporte un texte comme « +3 Dextérité, +3 Vitesse »
function decrireOption(option) {
  const parties = [];

  // 1. Les bonus d'ADN, dans l'ordre des branches
  for (const branche of branchesAdn) {
    const points = option.bonusAdn[branche.id];
    if (points !== undefined) {
      parties.push("+" + points + " " + branche.nom);
    }
  }

  // 2. Les identités données
  for (const identite of option.identitesDonnees) {
    parties.push("Identité : " + identite);
  }

  // 3. Les points de profession
  for (const idProfession in option.pointsProfession) {
    const points = option.pointsProfession[idProfession];
    parties.push("+" + points + " point de profession : " + idProfession);
  }

  // 4. Rien du tout ? (ex. les dieux, en attendant les règles)
  if (parties.length === 0) {
    return "Bonus à venir.";
  }

  return parties.join(", ");
}

// ----------------------------------- Le bouton « Suivant » ---------------------------------

formulaire.addEventListener("submit", function (evenement) {
  // On empêche la page de se recharger
  evenement.preventDefault();

  // 1. Un objet vide pour ranger un choix par groupe
  const origine = {};

  // 2. On vérifie chaque groupe, un par un
  for (const groupe of groupesOrigine) {
    // On cherche le bouton coché DE CE GROUPE
    const choix = document.querySelector(
      'input[name="' + groupe.id + '"]:checked',
    );

    // Rien de coché dans ce groupe : on arrête et on le dit
    if (choix === null) {
      messageErreur.textContent = "Faire un choix pour « " + groupe.nom + " ».";
      return;
    }

    // Sinon, on range l'option sous l'id du groupe
    origine[groupe.id] = choix.value;
  }

  // 3. Tout est choisi : on écrit l'origine dans le carnet
  localStorage.setItem("origine", JSON.stringify(origine));

  // 4. Et on passe à la création du personnage
  window.location.href = "creation-personnage.html";
});
// ----------------------------------- Le démarrage ---------------------------------

chargerOrigines();
