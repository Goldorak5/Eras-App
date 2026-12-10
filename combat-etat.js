// =================================== combat-etat.js ===================================
// LE CŒUR : l'objet `etat` (armure, vitalité, PM, updates, surchauffes, équipement…).
// Carnet : "combat-" + id du personnage.
//
// Le modèle que suit TOUTE la fiche :
//   un clic change `etat` → enregistrerEtat() → afficherEtat() (qui redessine tout)
//
// Une nouvelle étiquette de `etat` va à 5 endroits : etatDeDepart, nouvellePhase,
// commencerTour / terminerTour (combat-tour.js) si elle se remet à zéro,
// et la réparation des anciens états dans demarrerEtat (=== undefined).
//
// Au démarrage (combat.js) : demarrerEtat() → etatDeDepart() ou la réparation → afficherEtat()

// L'état actuel (ex. { armure: 18, vitalite: 18 }), les maximums, et la clé du carnet
let etat = null;

let valeursMax = {};

// Le total de l'ADN du personnage (ex. { dexterite: 26, ... }), et le nom de chaque branche
let adnCombat = null;

const nomsBranches = {};

// Le modificateur d'une branche (ADN ÷ 10, sans décimales), ou 0 si inconnu
function modBranche(idBranche) {
  if (adnCombat === null || adnCombat[idBranche] === undefined) {
    return 0;
  }
  return Math.floor(adnCombat[idBranche] / 10);
}

let cleEtat = "";

// Les valeurs suivies avec − / + (même ordre que sur la page)
const clesSuivies = ["armure", "vitalite", "pm", "jdc", "dura"];

// Écrit l'état dans le carnet de ce personnage
function enregistrerEtat() {
  localStorage.setItem(cleEtat, JSON.stringify(etat));
}

// Écrit « actuel / maximum » sur la page
function afficherEtat() {
  for (const cle of clesSuivies) {
    document.getElementById("etat-" + cle).textContent =
      etat[cle] + " / " + valeursMax[cle];
  }
  afficherSurchauffes();
  afficherTour();
  afficherUpdates();
  afficherMineures();
  afficherMineuresEnPlus();
  afficherMajeuresEnPlus();
  afficherObjectifs();
  afficherEquipement();
  afficherBoutonsRapides();
  afficherChargesIdentites();
  afficherCyber();
}

// Le tout premier combat du personnage : tout au maximum, aucune update
function etatDeDepart() {
  etat = {
    armure: valeursMax.armure,
    vitalite: valeursMax.vitalite,
    updates: [],
    surchauffes: {},
    ultimes: [],
    competenceDuTour: null,
    tourEnCours: false,
    casesTour: {},
    contreAttaque: false,
    pm: valeursMax.pm,
    jdc: valeursMax.jdc,
    dura: valeursMax.dura,
    mineuresDuTour: [],
    critiquesMineures: 0,
    echangeMajeure: false,
    competencesUtilisees: [],
    critiquesMajeures: 0,
    objectifs: {},
    rapidesUtilisees: [],
    chargesIdentites: {},
    lutteEnCours: false,
    cyberInstances: [],
    chargesEquipement: {},
    equipement: {
      arme: null,
      accessoire: null,
      ceinture: null,
      consommable: null,
    },
    ceintureRestantes: 0,
    consommablesRestants: {},
    chargesConsommable: {},

    ceintureRestantes: 0,
    protocoleActif: null,
    combatCommence: false,
  };
  enregistrerEtat();
  afficherEtat();
}

// Une nouvelle phase de combat : on retire les updates, et le journal ouvre une nouvelle page
// (l'armure et la vitalité restent : on se soigne en phase scénaristique)
function nouvellePhase(titre) {
  etat.updates = [];
  etat.surchauffes = {};
  etat.contreAttaque = false;
  etat.ultimes = [];
  etat.mineuresDuTour = [];
  etat.tourEnCours = false;
  etat.casesTour = {};
  etat.competenceDuTour = null;
  etat.pm = valeursMax.pm;
  etat.jdc = valeursMax.jdc;
  etat.dura = valeursMax.dura;
  etat.critiquesMineures = 0;
  etat.echangeMajeure = false;
  etat.competencesUtilisees = [];
  etat.critiquesMajeures = 0;
  etat.objectifs = {};
  etat.rapidesUtilisees = []; // une fois par combat : elles reviennent
  etat.lutteEnCours = false;
  etat.cyberInstances = [];
  etat.chargesEquipement = {}; // les charges de l'arme et de l'accessoire (par phase)
  // Les charges des identités reviennent (sauf « par cycle d'éveil » : plus long qu'une phase)
  remettreChargesIdentites(["phase", "tourActif", "tourCombat"]);
  etat.ceintureRestantes = maxCeinture(); // un nouveau combat : le maximum revient
  remettreConsommables(); // un nouveau combat : tous les consommables reviennent
  etat.combatCommence = false; // nouvelle phase : on peut refaire sa préparation
  journal.push({ titre: titre, debut: Date.now(), evenements: [] });
  enregistrerEtat();
  choisirALancer(null, 0);
  enregistrerJournal();
  afficherEtat();
  afficherJournal();
}

// Les noms affichés des valeurs suivies
const nomsEtat = {
  armure: "Armure",
  vitalite: "Vitalité",
  pm: "PM",
  jdc: "JDC",
  dura: "Durabilité",
};

// Écrit la phrase d'un changement à la main (ex. « PM −2 »)
function ecrireCorrection(cle, montant) {
  let texte = nomsEtat[cle] + " ";
  if (montant > 0) {
    texte = texte + "+" + montant;
  } else {
    texte = texte + "−" + -montant;
  }
  return texte;
}

// Note une correction ; les touches qui se suivent sur la même valeur sont regroupées
function noterCorrection(cle, changement) {
  const evenements = journal[journal.length - 1].evenements;
  const dernier = evenements[evenements.length - 1];

  if (
    dernier !== undefined &&
    dernier.sorte === "correction" &&
    dernier.cle === cle
  ) {
    // Même valeur que la ligne d'avant : on additionne
    dernier.montant = dernier.montant + changement;
    if (dernier.montant === 0) {
      evenements.pop(); // +1 puis −1 : rien n'a changé, on retire la ligne
    } else {
      dernier.texte = ecrireCorrection(cle, dernier.montant);
    }
  } else {
    // Sinon : une nouvelle ligne
    evenements.push({
      quand: Date.now(),
      sorte: "correction",
      cle: cle,
      montant: changement,
      texte: ecrireCorrection(cle, changement),
    });
  }

  enregistrerJournal();
  afficherJournal();
}

// Ajoute ou enlève 1 point
// cle : une des clesSuivies (ex. "pm")
// changement : 1 pour ajouter, -1 pour enlever
function changerEtat(cle, changement) {
  const nouveau = etat[cle] + changement;

  // Les valeurs plafonnées (niveau.json) ne dépassent jamais leur maximum
  // (les PM, oui : Sprint)
  if (valeursPlafonnees.includes(cle) && nouveau > valeursMax[cle]) {
    return;
  }
  // Seule la vitalité descend sous 0 (inconscient ou mort)
  if (cle !== "vitalite" && nouveau < 0) {
    return;
  }

  etat[cle] = nouveau;
  noterCorrection(cle, changement);
  enregistrerEtat();
  afficherEtat();
}

// Au chargement : on reprend l'état enregistré, ou on commence une phase
async function demarrerEtat() {
  cleEtat = "combat-" + personnageAffiche.id;
  valeursMax = await calculerValeurs();
  adnCombat = await calculerAdnTotal();
  // Les noms des branches (ex. "dexterite" → « Dextérité »)
  const reponseAdn = await fetch("data/adn.json");
  for (const branche of await reponseAdn.json()) {
    nomsBranches[branche.id] = branche.nom;
  }
  const texteEtat = localStorage.getItem(cleEtat);
  if (texteEtat === null) {
    etatDeDepart();
  } else {
    etat = JSON.parse(texteEtat);
    // Un état enregistré avant U1 n'a pas encore ces étiquettes
    if (etat.surchauffes === undefined) {
      etat.surchauffes = {};
    }
    if (etat.ultimes === undefined) {
      etat.ultimes = [];
    }
    if (etat.competenceDuTour === undefined) {
      etat.competenceDuTour = null;
    }
    if (etat.tourEnCours === undefined) {
      etat.tourEnCours = false;
    }
    if (etat.casesTour === undefined) {
      etat.casesTour = {};
    }
    if (etat.contreAttaque === undefined) {
      etat.contreAttaque = false;
    }
    if (etat.mineuresDuTour === undefined) {
      etat.mineuresDuTour = [];
    }
    if (etat.critiquesMineures === undefined) {
      etat.critiquesMineures = 0;
    }
    if (etat.echangeMajeure === undefined) {
      etat.echangeMajeure = false;
    }
    if (etat.competencesUtilisees === undefined) {
      etat.competencesUtilisees = [];
    }
    if (etat.critiquesMajeures === undefined) {
      etat.critiquesMajeures = 0;
    }
    if (etat.objectifs === undefined) {
      etat.objectifs = {};
    }
    if (etat.rapidesUtilisees === undefined) {
      etat.rapidesUtilisees = [];
    }
    if (etat.chargesIdentites === undefined) {
      etat.chargesIdentites = {};
    }
    if (etat.lutteEnCours === undefined) {
      etat.lutteEnCours = false;
    }
    if (etat.cyberInstances === undefined) {
      etat.cyberInstances = [];
    }
    if (etat.chargesEquipement === undefined) {
      etat.chargesEquipement = {};
    }
    if (etat.equipement === undefined) {
      etat.equipement = { arme: null, accessoire: null };
    }
    if (etat.equipement.ceinture === undefined) {
      etat.equipement.ceinture = null;
    }
    if (etat.ceintureRestantes === undefined) {
      etat.ceintureRestantes = 0;
    }
    if (etat.equipement.consommable === undefined) {
      etat.equipement.consommable = null;
    }
    //un tiroir par consommable
    if (typeof etat.consommablesRestants !== "object") {
      etat.consommablesRestants = {};
    }
    if (typeof etat.chargesConsommable !== "object") {
      etat.chargesConsommable = {};
    }
    if (etat.protocoleActif === undefined) {
      etat.protocoleActif = null;
    }
    if (etat.combatCommence === undefined) {
      etat.combatCommence = false;
    }
    // Un état enregistré avant K6d n'a pas encore PM, JDC et Durabilité
    for (const cle of ["pm", "jdc", "dura"]) {
      if (etat[cle] === undefined) {
        etat[cle] = valeursMax[cle];
      }
    }
    afficherEtat();
  }
  // Les bonus de l'équipement (si les listes sont déjà lues)
  recalculerEquipement(false);
}

// Les boutons − / + de chaque valeur suivie
for (const cle of ["pm", "jdc", "dura"]) {
  document
    .getElementById(cle + "-moins")
    .addEventListener("click", function () {
      changerEtat(cle, -1);
    });
  document.getElementById(cle + "-plus").addEventListener("click", function () {
    changerEtat(cle, 1);
  });
}

// Le bouton « Nouvelle phase de combat » : on demande un titre
boutonNouvellePhase.addEventListener("click", function () {
  let titre = prompt(
    "Titre de la nouvelle phase de combat :\n" +
      "(Les updates seront retirées. L'armure et la vitalité ne changent pas.)",
    "Combat " + (journal.length + 1),
  );
  // « Annuler » : on ne fait rien
  if (titre === null) {
    return;
  }
  // Titre vide : on met le titre par défaut
  if (titre.trim() === "") {
    titre = "Combat " + (journal.length + 1);
  }
  nouvellePhase(titre);
});
