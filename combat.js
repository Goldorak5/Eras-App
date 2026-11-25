// Les endroits de la page
const combatNom = document.getElementById("combat-nom");
const messageIntrouvable = document.getElementById("message-introuvable");
const ficheCombat = document.getElementById("fiche-combat");
const combatValeurs = document.getElementById("combat-valeurs");
const combatActions = document.getElementById("combat-actions");
const boutonMineures = document.getElementById("bouton-mineures");
const listeMineures = document.getElementById("liste-mineures");
const combatIdentites = document.getElementById("combat-identites");
const combatProtocoles = document.getElementById("combat-protocoles");
const etatCombat = document.getElementById("etat-combat");
const etatArmure = document.getElementById("etat-armure");
const etatVitalite = document.getElementById("etat-vitalite");
const boutonNouvellePhase = document.getElementById("bouton-nouvelle-phase");
const boiteDegats = document.getElementById("boite-degats");
const degatMontant = document.getElementById("degat-montant");
const degatType = document.getElementById("degat-type");
const descriptionDegat = document.getElementById("description-degat");
const messageDegat = document.getElementById("message-degat");
const boutonRecevoir = document.getElementById("bouton-recevoir");
const zoneDura = document.getElementById("zone-dura");
const degatDura = document.getElementById("degat-dura");
const resultatDegat = document.getElementById("resultat-degat");
// L'étendue du personnage (remplie quand on lit sa taille)
let etendueCombat = 1;

// ----------------------------------- L'état du combat ---------------------------------

// L'état actuel (ex. { armure: 18, vitalite: 18 }), les maximums, et la clé du carnet
let etat = null;
let valeursMax = {};
let cleEtat = "";

// Écrit l'état dans le carnet de ce personnage
function enregistrerEtat() {
  localStorage.setItem(cleEtat, JSON.stringify(etat));
}

// Écrit « actuel / maximum » sur la page
function afficherEtat() {
  etatArmure.textContent = etat.armure + " / " + valeursMax.armure;
  etatVitalite.textContent = etat.vitalite + " / " + valeursMax.vitalite;
}

// Le tout premier combat du personnage : tout au maximum, aucune update
function etatDeDepart() {
  etat = {
    armure: valeursMax.armure,
    vitalite: valeursMax.vitalite,
    updates: [],
  };
  enregistrerEtat();
  afficherEtat();
}

// Une nouvelle phase de combat : on retire les updates
// (l'armure et la vitalité restent : on se soigne en phase scénaristique)
function nouvellePhase() {
  etat.updates = [];
  enregistrerEtat();
  afficherEtat();
}

// Ajoute ou enlève 1 point
// cle : "armure" ou "vitalite"
// changement : 1 pour ajouter, -1 pour enlever
function changerEtat(cle, changement) {
  const nouveau = etat[cle] + changement;

  // Jamais plus haut que le maximum
  if (nouveau > valeursMax[cle]) {
    return;
  }
  // L'armure ne descend pas sous 0 (la vitalité, oui : inconscient ou mort)
  if (cle === "armure" && nouveau < 0) {
    return;
  }

  etat[cle] = nouveau;
  enregistrerEtat();
  afficherEtat();
}

// Au chargement : on reprend l'état enregistré, ou on commence une phase
async function demarrerEtat() {
  cleEtat = "combat-" + personnageAffiche.id;
  valeursMax = await calculerValeurs();

  const texteEtat = localStorage.getItem(cleEtat);
  if (texteEtat === null) {
    etatDeDepart();
  } else {
    etat = JSON.parse(texteEtat);
    afficherEtat();
  }
}

// Les 4 boutons − / +
document.getElementById("armure-moins").addEventListener("click", function () {
  changerEtat("armure", -1);
});
document.getElementById("armure-plus").addEventListener("click", function () {
  changerEtat("armure", 1);
});
document
  .getElementById("vitalite-moins")
  .addEventListener("click", function () {
    changerEtat("vitalite", -1);
  });
document.getElementById("vitalite-plus").addEventListener("click", function () {
  changerEtat("vitalite", 1);
});

// Le bouton « Nouvelle phase de combat » (on demande d'abord)
boutonNouvellePhase.addEventListener("click", function () {
  const accepte = confirm(
    "Commencer une nouvelle phase de combat ?\n\n" +
      "Les updates seront retirées. L'armure et la vitalité ne changent pas.",
  );
  if (accepte === false) {
    return;
  }
  nouvellePhase();
});

// ----------------------------------- Recevoir des dégâts ---------------------------------

// Les 5 types de dégâts (remplis par chargerTypesDegat)
let typesDegat = [];
// "organique" ou "robotique" (selon la race du personnage)
let typeEntite = "";

// Remplit la liste déroulante, et trouve le type d'entité du personnage
async function chargerTypesDegat() {
  const reponse = await fetch("data/type-degat.json");
  typesDegat = await reponse.json();

  for (const type of typesDegat) {
    const choix = document.createElement("option");
    choix.value = type.id;
    choix.textContent = type.nom;
    degatType.appendChild(choix);
  }

  const race = await trouverChoix("race", "data/race.json");
  typeEntite = race.typeEntite;

  afficherDescriptionDegat();
}

// Rapporte le type choisi dans la liste
function trouverTypeDegat() {
  for (const type of typesDegat) {
    if (type.id === degatType.value) {
      return type;
    }
  }
}

// Écrit la règle du type choisi, et montre la Durabilité si le type l'utilise
function afficherDescriptionDegat() {
  const type = trouverTypeDegat();
  descriptionDegat.textContent = type.description;
  zoneDura.hidden = type.reductionParDura === null;
}

// Quand le joueur change de type, on change la description
degatType.addEventListener("change", afficherDescriptionDegat);

// Calcule les dégâts reçus et les retire de l'armure, puis de la vitalité
function recevoirDegats() {
  messageDegat.textContent = "";
  resultatDegat.textContent = "";
  const type = trouverTypeDegat();

  // 1. Le montant annoncé par le DM
  let montant = Number(degatMontant.value);
  if (
    degatMontant.value === "" ||
    Number.isInteger(montant) === false ||
    montant < 0
  ) {
    messageDegat.textContent = "Entrer un montant de dégâts (nombre entier).";
    return;
  }

  // Le calcul écrit étape par étape (ex. « 29 dégâts + 5 (...) − 2 (...) »)
  let calcul = montant + " dégâts";
  // avant : le montant avant chaque étape, pour savoir combien elle a changé
  let avant = montant;

  // 2. Bonus contre l'entité du personnage (ex. +20 %), avant la Résistance
  const bonusEntite = type.bonusContreEntite[typeEntite];
  if (bonusEntite !== undefined) {
    montant = Math.floor((montant * (100 + bonusEntite)) / 100);
    calcul =
      calcul +
      " + " +
      (montant - avant) +
      " (+" +
      bonusEntite +
      " % contre " +
      typeEntite +
      ")";
  }

  // 3. Environnemental : chaque point de Durabilité diminue de 20 %
  if (type.reductionParDura !== null) {
    const dura = Number(degatDura.value);
    if (
      Number.isInteger(dura) === false ||
      dura < 0 ||
      dura > valeursMax.dura
    ) {
      messageDegat.textContent =
        "Entrer une Durabilité de 0 à " + valeursMax.dura + ".";
      return;
    }
    if (dura > 0) {
      avant = montant;
      const reduction = Math.min(100, dura * type.reductionParDura);
      montant = Math.floor((montant * (100 - reduction)) / 100);
      calcul =
        calcul +
        " − " +
        (avant - montant) +
        " (" +
        dura +
        " Durabilité, −" +
        reduction +
        " %)";
    }
  }

  // 4. La Résistance : seulement si le type la permet et s'il reste de l'armure
  if (type.resistance === true && etat.armure > 0) {
    avant = montant;
    montant = Math.max(0, montant - valeursMax.res);
    const retire = avant - montant;
    if (retire >= 0) {
      calcul = calcul + " − " + retire + " (Résistance)";
    } else {
      calcul = calcul + " + " + -retire + " (Résistance négative)";
    }
  }

  // 5. L'armure d'abord, puis le reste dans la vitalité (Vorace : tout dans la vitalité)
  let surArmure = 0;
  if (type.directVitalite === false) {
    surArmure = Math.min(montant, etat.armure);
  }
  const surVitalite = montant - surArmure;
  etat.armure = etat.armure - surArmure;
  etat.vitalite = etat.vitalite - surVitalite;

  // 6. Le calcul complet, puis inconscient ou mort
  let texte =
    calcul +
    " = " +
    montant +
    " → armure −" +
    surArmure +
    ", vitalité −" +
    surVitalite +
    ".";
  if (etat.vitalite <= -11) {
    texte = texte + " Le personnage est mort.";
  } else if (etat.vitalite <= 0) {
    etat.updates = [];
    texte =
      texte + " Le personnage est inconscient : ses updates sont retirées.";
  }
  // 7. On enregistre, on affiche, et on vide les champs
  enregistrerEtat();
  afficherEtat();
  resultatDegat.textContent = texte;
  degatMontant.value = "";
  degatDura.value = 0;
}

boutonRecevoir.addEventListener("click", recevoirDegats);
// ----------------------------------- Les protocoles ---------------------------------

// Fabrique le bloc d'UNE compétence apprise et le rapporte
// competence : la compétence dans protocole.json
// ndc : son niveau de compétence (1 à 3)
// position : sa place dans le protocole (0 = compétence 1, 4 = ultime)
// branches : les branches d'ADN (pour la couleur)
// surchauffe : la liste des tours de surchauffe (de niveau.json)
function fabriquerCompetenceCombat(
  competence,
  ndc,
  position,
  branches,
  surchauffe,
) {
  const bloc = document.createElement("div");
  bloc.className = "competence-combat";

  // La ligne : la boule de la branche, le nom, puis le NDC à droite
  const ligne = document.createElement("div");
  ligne.className = "branche-fiche";

  const boule = document.createElement("span");
  boule.className = "boule";
  for (const branche of branches) {
    if (branche.id === competence.branche) {
      boule.style.backgroundColor = branche.couleur;
    }
  }

  const nom = document.createElement("span");
  nom.textContent = competence.nom;

  const niveau = document.createElement("strong");
  niveau.textContent = "NDC " + ndc;

  ligne.appendChild(boule);
  ligne.appendChild(nom);
  ligne.appendChild(niveau);
  bloc.appendChild(ligne);

  // L'effet
  const effet = document.createElement("span");
  effet.className = "detail-valeur";
  effet.textContent =
    "Effet : " + regrouperDes(calculerParNdc(competence.effet, ndc));
  bloc.appendChild(effet);

  // Cible · Portée · Durée, sur une seule ligne
  const infos = document.createElement("span");
  infos.className = "detail-valeur";
  infos.textContent =
    competence.cible +
    " · " +
    calculerParNdc(competence.portee, ndc) +
    " · " +
    competence.duree;
  bloc.appendChild(infos);

  // La surchauffe (l'ultime : une fois par phase de combat)
  const texteSurchauffe = document.createElement("span");
  texteSurchauffe.className = "detail-valeur";
  if (competence.ultime === true) {
    texteSurchauffe.textContent = "Ultime : 1 fois par phase de combat.";
  } else {
    texteSurchauffe.textContent =
      "Surchauffe : " + surchauffe[position] + " tour(s).";
  }
  bloc.appendChild(texteSurchauffe);

  // Le schéma de portée
  let dessin = null;
  if (competence.portee === "CAC") {
    // Corps à corps : pas de dessin à 1 case ; un losange de la taille de l'étendue sinon
    if (etendueCombat >= 2) {
      dessin = dessinerLosange(etendueCombat);
    }
  } else if (competence.schemaParNdc !== undefined) {
    // Un dessin différent pour chaque NDC (ex. Mensonge visuel)
    dessin = competence.schemaParNdc[ndc - 1];
  } else {
    dessin = competence.schema;
  }
  if (dessin !== null && dessin !== undefined) {
    bloc.appendChild(fabriquerGrille(dessin));
  }

  return bloc;
}

// Fabrique le bloc d'UN protocole (nom, passif, compétences apprises) et le rapporte
// points : les NDC de ce protocole (ex. { homicide: 2, ... })
function fabriquerProtocoleCombat(protocole, points, branches, surchauffe) {
  const bloc = document.createElement("div");
  bloc.className = "branche-bloc";

  const nom = document.createElement("span");
  nom.className = "branche-fiche";
  nom.textContent = protocole.nom;
  bloc.appendChild(nom);

  const passif = document.createElement("span");
  passif.className = "detail-valeur";
  passif.textContent = "Passif : " + protocole.passif;
  bloc.appendChild(passif);

  // Seulement les compétences apprises (NDC 1 ou plus)
  let position = 0;
  for (const competence of protocole.competences) {
    const ndc = points[competence.id] || 0;
    if (ndc > 0) {
      bloc.appendChild(
        fabriquerCompetenceCombat(
          competence,
          ndc,
          position,
          branches,
          surchauffe,
        ),
      );
    }
    position++;
  }

  return bloc;
}

// Affiche les protocoles du personnage
async function afficherProtocolesCombat() {
  // 1. Le protocole enregistré (le Diem peut ne pas en avoir encore)
  const texteProtocole = lireDonnee("protocole");
  if (texteProtocole === null) {
    return;
  }
  const enregistre = JSON.parse(texteProtocole);

  // 2. Les familles, les branches et les règles
  const reponse = await fetch("data/protocole.json");
  const familles = await reponse.json();
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();
  const reponseNiveau = await fetch("data/niveau.json");
  const regles = await reponseNiveau.json();
  // L'étendue vient de la catégorie de taille du personnage
  const taille = await trouverChoix("taille", "data/taille.json");
  etendueCombat = taille.etendu;

  // 3. On efface « Aucun »
  combatProtocoles.textContent = "";

  // 4. La famille choisie, puis chaque protocole choisi
  for (const famille of familles) {
    if (famille.id !== enregistre.famille) {
      continue;
    }
    for (const protocole of famille.protocoles) {
      const points = enregistre.points[protocole.id];
      if (points === undefined) {
        continue;
      }
      combatProtocoles.appendChild(
        fabriquerProtocoleCombat(
          protocole,
          points,
          branches,
          regles.combat.surchauffe,
        ),
      );
    }
  }
}

// ----------------------------------- Les identités de combat ---------------------------------

// Affiche seulement les identités de combat choisies, avec leurs charges
async function afficherIdentitesCombat() {
  // 1. Les identités choisies (une liste d'id)
  const texteIdentites = lireDonnee("identites");
  if (texteIdentites === null) {
    return;
  }
  const choisies = JSON.parse(texteIdentites);

  // 2. La liste complète des identités
  const reponse = await fetch("data/identite.json");
  const identites = await reponse.json();

  // 3. On efface « Aucune »
  combatIdentites.textContent = "";

  // 4. Un bloc par identité de combat choisie
  for (const identite of identites) {
    if (choisies.includes(identite.id) === false) {
      continue;
    }
    if (identite.type !== "combat") {
      continue;
    }

    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    const nom = document.createElement("span");
    nom.className = "branche-fiche";
    nom.textContent = identite.nom;
    bloc.appendChild(nom);

    // Les charges, seulement si l'identité en a (ex. « 2 par phase de combat »)
    if (identite.charges !== null) {
      const charges = document.createElement("span");
      charges.className = "detail-valeur";
      charges.textContent =
        identite.charges.nombre + " " + nomsPar[identite.charges.par];
      bloc.appendChild(charges);
    }

    const description = document.createElement("span");
    description.className = "detail-valeur";
    description.textContent = identite.description;
    bloc.appendChild(description);

    combatIdentites.appendChild(bloc);
  }
}

// ----------------------------------- Les actions mineures générales ---------------------------------

// Fabrique un bloc par action mineure (nom, coût, résumé)
async function chargerActionsMineures() {
  const reponse = await fetch("data/action-mineure.json");
  const actions = await reponse.json();

  for (const action of actions) {
    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    // La ligne : le nom à gauche, le coût à droite
    const ligne = document.createElement("div");
    ligne.className = "branche-fiche";

    const nom = document.createElement("span");
    nom.textContent = action.nom;

    const cout = document.createElement("strong");
    if (action.cout === 1) {
      cout.textContent = "1 mineure";
    } else {
      cout.textContent = action.cout + " mineures";
    }

    // Le résumé en dessous
    const resume = document.createElement("span");
    resume.className = "detail-valeur";
    resume.textContent = action.resume;

    ligne.appendChild(nom);
    ligne.appendChild(cout);
    bloc.appendChild(ligne);
    bloc.appendChild(resume);
    listeMineures.appendChild(bloc);
  }
}

// Le bouton ouvre la liste, ou la referme
boutonMineures.addEventListener("click", function () {
  listeMineures.hidden = !listeMineures.hidden;

  if (listeMineures.hidden) {
    boutonMineures.textContent = "Montrer les actions mineures";
  } else {
    boutonMineures.textContent = "Cacher les actions mineures";
  }
});

// On cherche le personnage de l'adresse (ex. combat.html?id=1763...)
if (choisirPersonnageDeLAdresse() === false) {
  messageIntrouvable.textContent = "Personnage introuvable.";
  ficheCombat.hidden = true;
  etatCombat.hidden = true;
  boiteDegats.hidden = true;
} else {
  remplirBascule();
  combatNom.textContent = personnageAffiche.nom;
  demarrerEtat();
  chargerTypesDegat();
  afficherValeurs(combatValeurs, false, ["armure", "vitalite"]);
  afficherActions(combatActions);
  chargerActionsMineures();
  afficherIdentitesCombat();
  afficherProtocolesCombat();
}
