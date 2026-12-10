// Les endroits de la page
const combatNom = document.getElementById("combat-nom");
const messageIntrouvable = document.getElementById("message-introuvable");
const ficheCombat = document.getElementById("fiche-combat");
const combatValeurs = document.getElementById("combat-valeurs");
const combatActions = document.getElementById("combat-actions");
const listeMineures = document.getElementById("liste-mineures");
const combatIdentites = document.getElementById("combat-identites");
const combatProtocoles = document.getElementById("combat-protocoles");
const etatCombat = document.getElementById("etat-combat");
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
const boiteJournal = document.getElementById("boite-journal");
const journalListe = document.getElementById("journal-liste");
const boiteRegagner = document.getElementById("boite-regagner");
const regagnerMontant = document.getElementById("regagner-montant");
const messageRegagner = document.getElementById("message-regagner");
const resultatRegagner = document.getElementById("resultat-regagner");
const boutonReparer = document.getElementById("bouton-reparer");
const boutonSoigner = document.getElementById("bouton-soigner");
const boiteTour = document.getElementById("boite-tour");
const boutonTour = document.getElementById("bouton-tour");
const listeCasesTour = document.getElementById("cases-tour");
const boutonContre = document.getElementById("bouton-contre");
const boiteLancer = document.getElementById("boite-lancer");
const lancerTitre = document.getElementById("lancer-titre");
const lancerDes = document.getElementById("lancer-des");
const lancerMoyenne = document.getElementById("lancer-moyenne");
const lancerEquipement = document.getElementById("lancer-equipement");
const lancerBonus = document.getElementById("lancer-bonus");
const zoneCibles = document.getElementById("zone-cibles");
const lancerCibles = document.getElementById("lancer-cibles");
const zoneChoixZone = document.getElementById("zone-choix-zone");
const lancerZone = document.getElementById("lancer-zone");
const lancerTotal = document.getElementById("lancer-total");
const messageLancer = document.getElementById("message-lancer");
const resultatLancer = document.getElementById("resultat-lancer");
const boutonInfliger = document.getElementById("bouton-infliger");
const boutonEchec = document.getElementById("bouton-echec");
const boiteUpdates = document.getElementById("boite-updates");
const listeUpdates = document.getElementById("liste-updates");
const updateChoix = document.getElementById("update-choix");
const boutonAjouterUpdate = document.getElementById("bouton-ajouter-update");
const boiteVie = document.getElementById("boite-vie");
const ongletDegats = document.getElementById("onglet-degats");
const ongletSoins = document.getElementById("onglet-soins");
const compteMineures = document.getElementById("compte-mineures");
const boutonCritiqueMineure = document.getElementById(
  "bouton-critique-mineure",
);
const boutonAnnulerCritique = document.getElementById(
  "bouton-annuler-critique",
);
const boutonEchange = document.getElementById("bouton-echange");
const compteMajeures = document.getElementById("compte-majeures");
const boutonCritiqueMajeure = document.getElementById(
  "bouton-critique-majeure",
);
const boutonAnnulerCritiqueMajeure = document.getElementById(
  "bouton-annuler-critique-majeure",
);
const boitePreparation = document.getElementById("boite-preparation");
const choixArme = document.getElementById("choix-arme");
const descriptionArme = document.getElementById("description-arme");
const choixAccessoire = document.getElementById("choix-accessoire");
const descriptionAccessoire = document.getElementById("description-accessoire");
const choixCeinture = document.getElementById("choix-ceinture");
const descriptionCeinture = document.getElementById("description-ceinture");
const choixConsommable = document.getElementById("choix-consommable");
const descriptionConsommable = document.getElementById(
  "description-consommable",
);
const boutonCommencer = document.getElementById("bouton-commencer");
const zoneProtocole = document.getElementById("zone-protocole");
const choixProtocole = document.getElementById("choix-protocole");
const resumePreparation = document.getElementById("resume-preparation");
const ligneEquipement = document.getElementById("ligne-equipement");
// L'étendue du personnage (remplie quand on lit sa taille)
let etendueCombat = 1;

// ----------------------------------- Le journal du combat ---------------------------------

// Toutes les phases de combat du personnage, la plus récente à la fin
// ex. [ { titre: "Combat 1", debut: 1764..., evenements: [ ... ] } ]
let journal = [];
// La phase en cours est-elle ouverte ? (fermée au départ)
let journalOuvert = false;

// Écrit le journal dans le carnet de ce personnage
function enregistrerJournal() {
  localStorage.setItem(
    "journal-" + personnageAffiche.id,
    JSON.stringify(journal),
  );
}

// Reprend le journal enregistré, ou en commence un avec une première phase
function chargerJournal() {
  const texteJournal = localStorage.getItem("journal-" + personnageAffiche.id);
  if (texteJournal === null) {
    journal = [{ titre: "Combat 1", debut: Date.now(), evenements: [] }];
    enregistrerJournal();
  } else {
    journal = JSON.parse(texteJournal);
  }
  afficherJournal();
}

// Ajoute un événement à la phase en cours (la dernière de la liste)
// sorte : ce qui est arrivé (ex. "degatRecu", "correction")
// montant : le nombre en jeu (ex. 32)
// texte : la phrase à montrer
function ajouterAuJournal(sorte, montant, texte) {
  const phaseEnCours = journal[journal.length - 1];
  phaseEnCours.evenements.push({
    quand: Date.now(),
    sorte: sorte,
    montant: montant,
    texte: texte,
  });
  enregistrerJournal();
  afficherJournal();
}

// Fabrique la ligne d'UN événement (l'heure, puis le texte) et la rapporte
function fabriquerLigneJournal(evenement) {
  const ligne = document.createElement("div");
  ligne.className = "ligne-journal";

  const heure = document.createElement("strong");
  heure.textContent = new Date(evenement.quand).toLocaleTimeString("fr", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const texte = document.createElement("span");
  texte.textContent = evenement.texte;

  ligne.appendChild(heure);
  ligne.appendChild(texte);
  return ligne;
}

// Fabrique le tiroir d'UNE phase de combat et le rapporte
// position : sa place dans le journal (pour pouvoir la supprimer)
// enCours : true pour la phase en cours (ouverte, sans bouton Supprimer)
function fabriquerPhaseJournal(phase, position, enCours) {
  const tiroir = document.createElement("details");
  // La phase en cours : on garde le choix du joueur (ouvert ou fermé)
  if (enCours) {
    tiroir.open = journalOuvert;
    tiroir.addEventListener("toggle", function () {
      journalOuvert = tiroir.open;
    });
  }

  // Le titre, toujours visible
  const titre = document.createElement("summary");
  if (enCours) {
    titre.textContent = phase.titre + " (en cours)";
  } else {
    titre.textContent = phase.titre;
  }
  tiroir.appendChild(titre);

  // Les événements, le plus récent en haut
  if (phase.evenements.length === 0) {
    const vide = document.createElement("p");
    vide.className = "detail-valeur";
    vide.textContent = "Rien pour l'instant.";
    tiroir.appendChild(vide);
  }
  for (let i = phase.evenements.length - 1; i >= 0; i--) {
    tiroir.appendChild(fabriquerLigneJournal(phase.evenements[i]));
  }

  // Un combat passé peut être supprimé
  if (enCours === false) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "bouton-danger";
    bouton.textContent = "Supprimer ce combat";
    bouton.addEventListener("click", function () {
      const accepte = confirm(
        "Supprimer « " +
          phase.titre +
          " » du journal ?\n\n" +
          "Cette action est impossible à annuler.",
      );
      if (accepte === false) {
        return;
      }
      journal.splice(position, 1);
      enregistrerJournal();
      afficherJournal();
    });
    tiroir.appendChild(bouton);
  }

  return tiroir;
}

// Montre toutes les phases, la plus récente (en cours) en haut
function afficherJournal() {
  journalListe.textContent = "";
  for (let i = journal.length - 1; i >= 0; i--) {
    const enCours = i === journal.length - 1;
    journalListe.appendChild(fabriquerPhaseJournal(journal[i], i, enCours));
  }
}

// ----------------------------------- L'état du combat ---------------------------------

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
    if (Number.isInteger(dura) === false || dura < 0 || dura > etat.dura) {
      messageDegat.textContent =
        "Entrer une Durabilité de 0 à " + etat.dura + ".";
      return;
    }
    if (dura > 0) {
      etat.dura = etat.dura - dura; // la Durabilité consommée est retirée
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
  ajouterAuJournal("degatRecu", montant, texte);
  enregistrerEtat();
  afficherEtat();
  resultatDegat.textContent = texte;
  degatMontant.value = "";
  degatDura.value = 0;
}

boutonRecevoir.addEventListener("click", recevoirDegats);

// ----------------------------------- Regagner (réparation, soin, régénération) ---------------------------------

// Ajoute un montant à l'armure ou à la vitalité, sans dépasser le maximum
// cle : "armure" ou "vitalite"
// montant : ce qu'on veut regagner
// sorte : pour le journal ("reparation", "soin", "regeneration")
// nom : le mot affiché (ex. "Soin")
function appliquerGain(cle, montant, sorte, nom) {
  const avant = etat[cle];
  etat[cle] = Math.min(valeursMax[cle], avant + montant);
  const gagne = etat[cle] - avant;

  // La phrase (ex. « Soin 10 → Vitalité +6 (maximum atteint). »)
  let texte = nom + " " + montant + " → " + nomsEtat[cle] + " +" + gagne;
  if (gagne < montant) {
    texte = texte + " (maximum atteint)";
  }
  texte = texte + ".";

  // La vitalité repasse au-dessus de 0 : le personnage revient au jeu
  if (cle === "vitalite" && avant <= 0 && etat.vitalite > 0) {
    texte = texte + " Le personnage reprend conscience.";
  }

  ajouterAuJournal(sorte, gagne, texte);
  enregistrerEtat();
  afficherEtat();
  resultatRegagner.textContent = texte;
}

// Lit le montant écrit dans le champ, puis l'ajoute
function regagnerDuChamp(cle, sorte, nom) {
  messageRegagner.textContent = "";
  resultatRegagner.textContent = "";

  const montant = Number(regagnerMontant.value);
  if (
    regagnerMontant.value === "" ||
    Number.isInteger(montant) === false ||
    montant < 0
  ) {
    messageRegagner.textContent = "Entrer un montant (nombre entier).";
    return;
  }

  appliquerGain(cle, montant, sorte, nom);
  regagnerMontant.value = "";
}

boutonReparer.addEventListener("click", function () {
  regagnerDuChamp("armure", "reparation", "Réparation");
});

boutonSoigner.addEventListener("click", function () {
  regagnerDuChamp("vitalite", "soin", "Soin");
});

// ----------------------------------- Les protocoles ---------------------------------
// Met à jour chaque bouton « Utiliser » selon l'état
function afficherSurchauffes() {
  // L'état n'est peut-être pas encore chargé
  if (etat === null) {
    return;
  }
  for (const element of boutonsCompetences) {
    const id = element.competence.id;
    const tours = etat.surchauffes[id] || 0;
    const duTour = etat.competenceDuTour;

    // On enlève le contour ; on le remet seulement sur les compétences du tour
    element.bouton.classList.remove("choisie");

    if (estUtiliseeCeTour(id)) {
      // Lancée ce tour : verrouillée
      element.bouton.disabled = true;
      element.bouton.classList.add("choisie");
      element.bouton.textContent = "Utilisée ce tour";
    } else if (estInactive(id)) {
      // L'autre protocole : visible, mais pas utilisable
      element.bouton.disabled = true;
      element.bouton.textContent = "Protocole inactif";
    } else if (
      element.competence.ultime === true &&
      etat.ultimes.includes(id)
    ) {
      element.bouton.disabled = true;
      element.bouton.textContent = "Déjà utilisée (cette phase)";
    } else if (objectifManquant(element.competence)) {
      // L'ultime attend que son objectif soit atteint
      element.bouton.disabled = true;
      element.bouton.textContent = "Objectif pas encore atteint";
    } else if (tours > 0) {
      element.bouton.disabled = true;
      element.bouton.textContent = "Surchauffe : " + tours + " tour(s)";
    } else if (etat.tourEnCours === false && etat.contreAttaque === false) {
      // Hors de son tour : seulement en contre-attaque
      element.bouton.disabled = true;
      element.bouton.textContent = "Hors de mon tour";
    } else if (etat.echangeMajeure) {
      // La majeure a été échangée contre 2 mineures : plus de compétence ce tour
      element.bouton.disabled = true;
      element.bouton.textContent = "Majeure échangée";
    } else if (etat.tourEnCours && degatsEnAttente()) {
      // Une compétence lancée attend encore ses dégâts
      element.bouton.disabled = true;
      element.bouton.textContent = "Infliger d'abord les dégâts";
    } else if (duTour !== null && duTour.id === id) {
      // La compétence choisie : la toucher encore l'annule
      element.bouton.disabled = false;
      element.bouton.classList.add("choisie");
      element.bouton.textContent = "Choisie ce tour (toucher pour annuler)";
    } else if (etat.tourEnCours && majeureDisponible() === false) {
      // Plus de majeure (il faut un 20 pour en avoir une autre)
      element.bouton.disabled = true;
      element.bouton.textContent = "Action majeure déjà faite";
    } else {
      element.bouton.disabled = false;
      element.bouton.textContent = "Utiliser";
    }
  }
}

// ----------------------------------- Les objectifs des ultimes ---------------------------------
// Combien de l'objectif de cet ultime est rempli (0 au départ)
function lireObjectif(id) {
  return etat.objectifs[id] || 0;
}

// Rapporte true si cette compétence a un objectif pas encore atteint
function objectifManquant(competence) {
  if (competence.objectif === null || competence.objectif === undefined) {
    return false;
  }
  return lireObjectif(competence.id) < competence.objectif;
}

// Les boutons − / + d'un objectif
// changement : 1 pour ajouter, -1 pour enlever
function changerObjectif(competence, changement) {
  const avant = lireObjectif(competence.id);
  // Jamais sous 0, jamais plus haut que l'objectif
  const apres = Math.max(0, Math.min(competence.objectif, avant + changement));
  if (apres === avant) {
    return;
  }

  etat.objectifs[competence.id] = apres;
  if (apres === competence.objectif) {
    ajouterAuJournal(
      "objectif",
      apres,
      "Objectif de " + competence.nom + " atteint : ultime prêt.",
    );
  }
  enregistrerEtat();
  afficherEtat();
}

// Écrit « 23 / 50 » dans chaque compteur
function afficherObjectifs() {
  // L'état n'est peut-être pas encore chargé
  if (etat === null) {
    return;
  }
  for (const element of compteursObjectifs) {
    const competence = element.competence;
    const nombre = lireObjectif(competence.id);
    let texte = nombre + " / " + competence.objectif;
    if (nombre >= competence.objectif) {
      texte = texte + " ✓";
    }
    element.compte.textContent = texte;
  }
}

// Fin du tour : la compétence encore choisie est verrouillée, puis tout est noté au journal
function terminerTour() {
  let texte = "Fin du tour.";

  // Une compétence choisie mais pas lancée (ex. sans dégâts) : sa surchauffe commence ici
  verrouillerCompetence();

  // Les compétences utilisées ce tour
  if (etat.competencesUtilisees.length > 0) {
    const noms = [];
    for (const utilisee of etat.competencesUtilisees) {
      let texteCompetence = utilisee.nom + " (NDC " + utilisee.ndc;
      if (utilisee.cibles > 1) {
        texteCompetence = texteCompetence + ", " + utilisee.cibles + " ennemis";
      }
      noms.push(texteCompetence + ")");
    }
    texte = texte + " Compétences : " + noms.join(", ") + ".";
  }
  if (etat.critiquesMajeures > 0) {
    texte =
      texte +
      " 20 sur une action majeure : " +
      etat.critiquesMajeures +
      " fois.";
  }
  etat.competencesUtilisees = [];
  etat.critiquesMajeures = 0;

  // Les updates qui comptent en tours actifs perdent 1 ; à 0, elles finissent
  const gardees = [];
  for (const active of etat.updates) {
    const update = trouverUpdate(active.id);
    if (
      update !== null &&
      update.compteur !== null &&
      update.compteur.finDeTour
    ) {
      active.compteur = active.compteur - 1;
    }
    if (active.compteur !== null && active.compteur <= 0) {
      texte = texte + " Fin de l'update " + update.nom + ".";
    } else {
      gardees.push(active);
    }
  }
  etat.updates = gardees;
  // Les actions mineures faites ce tour
  if (etat.mineuresDuTour.length > 0) {
    const noms = [];
    for (const faite of etat.mineuresDuTour) {
      if (faite.ratee === true) {
        noms.push(faite.nom + " (ratée)");
      } else {
        noms.push(faite.nom);
      }
    }
    texte = texte + " Actions mineures : " + noms.join(", ") + ".";
  }
  etat.mineuresDuTour = [];
  if (etat.critiquesMineures > 0) {
    texte =
      texte +
      " 20 sur une action mineure : " +
      etat.critiquesMineures +
      " fois.";
  }
  if (etat.echangeMajeure) {
    texte = texte + " Action majeure échangée contre 2 mineures.";
  }
  etat.critiquesMineures = 0;
  etat.echangeMajeure = false;
  etat.tourEnCours = false;
  ajouterAuJournal("finTour", 0, texte);
  enregistrerEtat();
  afficherEtat();
}

// Début du tour : on regarde tout ce que le personnage a
function commencerTour() {
  // 0. Une compétence choisie hors du tour : sa surchauffe commence d'abord
  if (etat.competenceDuTour !== null) {
    terminerTour();
  }

  let texte = "Début du tour";

  // 1. La Régénération, dans la vitalité (pas si le personnage est mort)
  let gagne = 0;
  if (etat.vitalite > -11) {
    const avant = etat.vitalite;
    etat.vitalite = Math.min(valeursMax.vitalite, avant + valeursMax.regen);
    gagne = etat.vitalite - avant;
    texte = texte + " : Régénération +" + gagne + " vitalité";
    if (avant <= 0 && etat.vitalite > 0) {
      texte = texte + " (le personnage reprend conscience)";
    }
  }

  // 1b. Une charge de Backup qui attendait (sa propre ligne de journal)
  appliquerChargeConsommable();

  // 2. Chaque compétence en surchauffe perd 1 tour
  for (const id in etat.surchauffes) {
    if (etat.surchauffes[id] > 0) {
      etat.surchauffes[id] = etat.surchauffes[id] - 1;
    }
  }

  // 3. Un tour tout neuf : aucune case cochée
  etat.tourEnCours = true;
  etat.casesTour = {};
  etat.mineuresDuTour = [];
  etat.contreAttaque = false;
  etat.competencesUtilisees = [];
  etat.critiquesMajeures = 0;
  etat.pm = valeursMax.pm; // les PM dépensés reviennent
  etat.critiquesMineures = 0;
  etat.echangeMajeure = false;

  // 4. Le journal, puis on enregistre et on affiche tout
  texte = texte + ".";
  ajouterAuJournal("debutTour", gagne, texte);
  choisirALancer(null, 0);
  enregistrerEtat();
  afficherEtat();
}

// ----------------------------------- Lancer les dégâts ---------------------------------

// La compétence dont on lance les dégâts, ou null :
// { competence, ndc, cibles (nombre d'ennemis), faites (ennemis réglés), fait (tous réglés), multi }
let aLancer = null;

// La compétence mise de côté pendant qu'on lance une arme de ceinture (ou null)
let lancerEnPause = null;

// « Réussie » sur « Lancer une arme de ceinture » : la boîte prend les dés de l'arme
// idAction : l'id de l'action mineure (pour placer la boîte sous elle)
function lancerCeinture(idAction) {
  const arme = trouverParId(ceintures, etat.equipement.ceinture);
  if (arme === null) {
    return;
  }
  // Une compétence attend encore ses dégâts : on la met de côté
  if (aLancer !== null && aLancer.ceinture !== true && aLancer.fait === false) {
    lancerEnPause = aLancer;
  }
  // L'arme se présente comme une compétence : ses dés, son type, sans branche
  const commeCompetence = {
    id: idAction,
    nom: arme.nom,
    des: arme.des,
    typeDegat: arme.typeDegat,
    branche: null,
  };
  choisirALancer(commeCompetence, 1, false);
  aLancer.ceinture = true;
  afficherLancer();
}

function reprendreLancer() {
  aLancer = lancerEnPause;
  lancerEnPause = null;
  remplirZones(); // le menu reprend les zones de la compétence revenue
  afficherLancer();
}

// Choisit la compétence à lancer (null : on ferme la boîte)
// peutChoisirCibles : true pendant son tour, false en contre-attaque (toujours 1 ennemi)
function choisirALancer(competence, ndc, peutChoisirCibles) {
  if (competence === null) {
    aLancer = null;
    lancerEnPause = null; // nouveau tour, nouvelle phase : rien ne reste de côté
  } else {
    aLancer = {
      competence: competence,
      ndc: ndc,
      cibles: 1,
      faites: 0,
      fait: false,
      // Le champ « Nombre d'ennemis » : seulement pour une compétence multi-cibles
      multi: peutChoisirCibles === true && competence.multiCible === true,
    };
  }
  lancerBonus.value = "";
  lancerTotal.value = "";
  lancerCibles.value = 1;
  remplirZones();
  messageLancer.textContent = "";
  resultatLancer.textContent = "";
  afficherLancer();
}

// Le nom de l'attaque en cours, avec l'ennemi si plusieurs et la zone si multi-zones
// (ex. « Tranche Balançoire (ennemi 2/4) · Instance 2 (case centrale) »)
function nomInstance() {
  let nom = aLancer.competence.nom;
  if (aLancer.cibles > 1) {
    nom = nom + " (ennemi " + (aLancer.faites + 1) + "/" + aLancer.cibles + ")";
  }
  const zoneTouchee = zoneChoisie();
  if (zoneTouchee !== null) {
    nom = nom + " · " + zoneTouchee.nom;
  }
  return nom;
}

// Rapporte la zone choisie dans le menu, ou null si la compétence n'a pas de zones
function zoneChoisie() {
  if (aLancer === null || aLancer.competence.zones === undefined) {
    return null;
  }
  return trouverParId(aLancer.competence.zones, lancerZone.value);
}

// Remplit le menu avec les zones de la compétence (vide si elle n'en a pas)
function remplirZones() {
  lancerZone.textContent = "";
  if (aLancer === null || aLancer.competence.zones === undefined) {
    return;
  }
  for (const zone of aLancer.competence.zones) {
    const option = document.createElement("option");
    option.value = zone.id;
    option.textContent = zone.nom;
    lancerZone.appendChild(option);
  }
}

// Rapporte le type de dégât qui a cet id (dans type-degat.json)
function trouverTypeParId(id) {
  for (const type of typesDegat) {
    if (type.id === id) {
      return type;
    }
  }
  return null;
}

// Rapporte le texte des dés de dégâts en plus de l'arme et de l'accessoire
// (ex. « + 1D6 Vorace (Collier vorace) »), ou "" s'il n'y en a pas
function texteBonusDegats() {
  if (etat === null) {
    return "";
  }
  const morceaux = [];
  const objets = [
    trouverParId(armes, etat.equipement.arme),
    trouverParId(accessoires, etat.equipement.accessoire),
  ];
  for (const objet of objets) {
    if (objet === null || objet.bonusDegats === undefined) {
      continue;
    }
    for (const idType in objet.bonusDegats) {
      // Le nom du type (« Vorace »), ou son id si le type est inconnu
      const type = trouverTypeParId(idType);
      let nomType = idType;
      if (type !== null) {
        nomType = type.nom;
      }
      morceaux.push(
        "+ " +
          objet.bonusDegats[idType] +
          " " +
          nomType +
          " (" +
          objet.nom +
          ")",
      );
    }
  }
  return morceaux.join(" ");
}

// Montre les dés à lancer (avec les dés bonus), ou cache la boîte
function afficherLancer() {
  // Pas de compétence, une compétence sans dégâts, ou tous les ennemis réglés : pas de boîte
  if (
    aLancer === null ||
    aLancer.competence.typeDegat === null ||
    aLancer.competence.typeDegat === undefined ||
    aLancer.fait
  ) {
    boiteLancer.hidden = true;
    return;
  }
  boiteLancer.hidden = false;
  // La boîte va se placer à côté du schéma de la compétence choisie
  const zone = zonesLancer[aLancer.competence.id];
  if (zone !== undefined && boiteLancer.parentElement !== zone) {
    zone.appendChild(boiteLancer);
  }

  // Déjà infligés (ou échec) : les deux boutons sont grisés
  boutonInfliger.disabled = aLancer.fait;
  boutonEchec.disabled = aLancer.fait;
  // Une arme de ceinture : la réussite est déjà décidée (« Réussie »), pas de bouton Échec
  boutonEchec.hidden = aLancer.ceinture === true;
  // Le nombre d'ennemis : seulement si permis, et grisé dès le 1er ennemi réglé
  zoneCibles.hidden = aLancer.multi === false;
  lancerCibles.disabled = aLancer.faites > 0;
  // Le menu des zones : seulement pour une compétence multi-zones
  zoneChoixZone.hidden = aLancer.competence.zones === undefined;
  const competence = aLancer.competence;
  const type = trouverTypeParId(competence.typeDegat);
  lancerTitre.textContent = "Dégâts : " + nomInstance();

  // Les dés au NDC, plus les dés bonus, regroupés par sorte
  let texte = "Aucun dé : entrer le montant calculé.";
  let des = "";
  // Une compétence multi-zones : les dés de la zone choisie
  let desCompetence = competence.des;
  const zoneTouchee = zoneChoisie();
  if (zoneTouchee !== null) {
    desCompetence = zoneTouchee.des;
  }
  if (desCompetence !== null) {
    des = calculerParNdc(desCompetence, aLancer.ndc);
    const bonus = lancerBonus.value.trim().toUpperCase();
    if (bonus !== "") {
      des = des + " + " + bonus;
    }
    des = regrouperDes(des);
    texte = "À lancer : " + des;
  }

  // Les bonus fixes : le modificateur de la branche, puis le DMG (seulement pour certains types)
  let fixe = 0;
  const mod = modBranche(competence.branche);
  if (mod !== 0) {
    fixe = fixe + mod;
    texte =
      texte + " (+ " + mod + " mod. " + nomsBranches[competence.branche] + ")";
  }
  if (type.ajouteDmg) {
    fixe = fixe + valeursMax.dmg;
    texte = texte + " (+ " + valeursMax.dmg + " DMG)";
  }
  lancerDes.textContent = texte + " · Type : " + type.nom;

  // La moyenne, le minimum et le maximum (seulement s'il y a des dés)
  if (des === "") {
    lancerMoyenne.textContent = "";
  } else {
    const stats = calculerStatsDes(des);
    lancerMoyenne.textContent =
      "Moyenne : " +
      Math.ceil(stats.moyenne + fixe) +
      " (de " +
      (stats.min + fixe) +
      " à " +
      (stats.max + fixe) +
      ")";
  }

  // Les dés en plus de l'équipement (ex. le collier : + 1D6 vorace), à infliger à part
  const bonusEquipementTexte = texteBonusDegats();
  lancerEquipement.hidden = bonusEquipementTexte === "";
  lancerEquipement.textContent =
    "Équipement : " + bonusEquipementTexte + ", à infliger à part.";
}

// Les dés bonus changent : on réécrit la ligne « À lancer »
lancerBonus.addEventListener("input", afficherLancer);

// Le joueur change le nombre d'ennemis dans la boîte
function changerCibles() {
  const nombre = Number(lancerCibles.value);
  if (Number.isInteger(nombre) === false || nombre < 1) {
    messageLancer.textContent = "Entrer un nombre d'ennemis (1 ou plus).";
    return;
  }
  messageLancer.textContent = "";
  aLancer.cibles = nombre;

  // La compétence garde ce nombre, qu'elle soit choisie ou déjà verrouillée par un 20
  const id = aLancer.competence.id;
  if (etat.competenceDuTour !== null && etat.competenceDuTour.id === id) {
    etat.competenceDuTour.cibles = nombre;
  }
  for (const utilisee of etat.competencesUtilisees) {
    if (utilisee.id === id) {
      utilisee.cibles = nombre;
    }
  }

  enregistrerEtat();
  afficherEtat();
  afficherLancer();
}

lancerCibles.addEventListener("input", changerCibles);

// Le joueur change la zone touchée : les dés changent
lancerZone.addEventListener("change", afficherLancer);

// La même routine pour « Infliger » et « Échec » :
// note au journal, commence la surchauffe, verrouille la compétence
// sorte, montant, texte : pour le journal
function terminerCompetence(sorte, montant, texte) {
  ajouterAuJournal(sorte, montant, texte);

  // La compétence choisie : verrouillée, sa surchauffe commence maintenant
  // (contre-attaque ou déjà verrouillée par un 20 : competenceDuTour est null, rien à faire)
  if (
    etat.competenceDuTour !== null &&
    etat.competenceDuTour.id === aLancer.competence.id
  ) {
    verrouillerCompetence();
  }

  // Un ennemi de plus est réglé ; la boîte est finie quand tous le sont
  aLancer.faites = aLancer.faites + 1;
  aLancer.fait = aLancer.faites >= aLancer.cibles;
  resultatLancer.textContent = texte;

  // L'arme de ceinture est réglée : la compétence mise de côté revient dans la boîte
  if (aLancer.ceinture === true && aLancer.fait) {
    reprendreLancer();
  }
  enregistrerEtat();
  afficherEtat();
  afficherLancer();
}

// Le total lancé + le DMG = les dégâts infligés
function infligerDegats() {
  messageLancer.textContent = "";

  const total = Number(lancerTotal.value);
  if (
    lancerTotal.value === "" ||
    Number.isInteger(total) === false ||
    total < 0
  ) {
    messageLancer.textContent = "Entrer le total des dés (nombre entier).";
    return;
  }

  const competence = aLancer.competence;
  const type = trouverTypeParId(competence.typeDegat);
  let montant = total;
  let texte = nomInstance() + " : " + total;

  // Le modificateur de la branche de l'attaque (ex. Dextérité 26 → +2)
  const mod = modBranche(competence.branche);
  if (mod !== 0) {
    montant = montant + mod;
    texte =
      texte + " + " + mod + " (mod. " + nomsBranches[competence.branche] + ")";
  }

  if (type.ajouteDmg) {
    montant = montant + valeursMax.dmg;
    texte = texte + " + " + valeursMax.dmg + " (DMG)";
  }
  texte = texte + " = " + montant + " dégâts (" + type.nom + ").";

  lancerTotal.value = "";
  terminerCompetence("degatInflige", montant, texte);
}

// Le défenseur a réussi sa défense : compétence utilisée, aucun dégât
function echecCompetence() {
  messageLancer.textContent = "";
  const texte =
    nomInstance() +
    " (NDC " +
    aLancer.ndc +
    ") : échec, le défenseur a réussi sa défense.";
  terminerCompetence("echec", 0, texte);
}

boutonInfliger.addEventListener("click", infligerDegats);
boutonEchec.addEventListener("click", echecCompetence);

// ----------------------------------- Les updates ---------------------------------

// Toutes les updates de update.json (remplies par chargerUpdates)
let toutesUpdates = [];

// Les noms affichés des 4 catégories
const nomsCategories = {
  benefique: "Bénéfique",
  incapacitant: "Incapacitant",
  malicieux: "Malicieux",
  mobilite: "Mobilité",
};

// Lit update.json et remplit la liste déroulante
async function chargerUpdates() {
  const reponse = await fetch("data/update.json");
  toutesUpdates = await reponse.json();
  // On range les updates par ordre alphabétique de leur nom
  toutesUpdates.sort(function (a, b) {
    return a.nom.localeCompare(b.nom, "fr");
  });

  for (const update of toutesUpdates) {
    const choix = document.createElement("option");
    choix.value = update.id;
    choix.textContent =
      update.nom + " (" + nomsCategories[update.categorie] + ")";
    updateChoix.appendChild(choix);
  }

  afficherUpdates();
}

// Rapporte l'update de update.json qui a cet id (null si elle n'existe pas)
function trouverUpdate(id) {
  for (const update of toutesUpdates) {
    if (update.id === id) {
      return update;
    }
  }
  return null;
}

// Ajoute l'update choisie ; déjà active : son compteur recommence
function ajouterUpdate() {
  const update = trouverUpdate(updateChoix.value);

  // Le compteur de départ (null si l'update n'en a pas)
  let compteur = null;
  if (update.compteur !== null) {
    compteur = update.compteur.nombre;
  }

  // Déjà active ? On recommence son compteur (elle ne s'empile pas)
  let dejaActive = false;
  for (const active of etat.updates) {
    if (active.id === update.id) {
      active.compteur = compteur;
      dejaActive = true;
    }
  }
  if (dejaActive === false) {
    etat.updates.push({ id: update.id, compteur: compteur });
  }

  let texte = "Update reçue : " + update.nom + ".";
  if (dejaActive) {
    texte =
      "Update réappliquée : " + update.nom + " (compteur remis au départ).";
  }
  ajouterAuJournal("update", 0, texte);
  enregistrerEtat();
  afficherEtat();
}

boutonAjouterUpdate.addEventListener("click", ajouterUpdate);

// Retire une update (bouton « Retirer » ou compteur à 0)
function retirerUpdate(id) {
  const gardees = [];
  for (const active of etat.updates) {
    if (active.id !== id) {
      gardees.push(active);
    }
  }
  etat.updates = gardees;

  const update = trouverUpdate(id);
  ajouterAuJournal("update", 0, "Fin de l'update " + update.nom + ".");
  enregistrerEtat();
  afficherEtat();
}

// Change le compteur d'une update de 1 ; à 0, elle est retirée
function changerCompteur(id, changement) {
  for (const active of etat.updates) {
    if (active.id === id) {
      active.compteur = active.compteur + changement;
      if (active.compteur <= 0) {
        retirerUpdate(id);
        return;
      }
    }
  }
  enregistrerEtat();
  afficherEtat();
}

// Fabrique la carte d'UNE update active et la rapporte
// active : { id, compteur } (dans etat.updates)
function fabriquerCarteUpdate(active) {
  const update = trouverUpdate(active.id);

  const carte = document.createElement("div");
  carte.className = "carte-update update-" + update.categorie;

  const nom = document.createElement("strong");
  nom.textContent = update.nom;
  carte.appendChild(nom);

  const infos = document.createElement("span");
  infos.className = "detail-valeur";
  infos.textContent = nomsCategories[update.categorie] + " · " + update.fin;
  carte.appendChild(infos);

  const description = document.createElement("span");
  description.className = "detail-valeur";
  description.textContent = update.description;
  carte.appendChild(description);

  // Le compteur, avec − / + (seulement si l'update en a un)
  if (active.compteur !== null) {
    const ligne = document.createElement("div");
    ligne.className = "ligne-points";

    const unite = document.createElement("span");
    unite.className = "nom-branche";
    unite.textContent = update.compteur.unite;

    const moins = document.createElement("button");
    moins.type = "button";
    moins.className = "bouton-points";
    moins.textContent = "−";
    moins.addEventListener("click", function () {
      changerCompteur(active.id, -1);
    });

    const nombre = document.createElement("strong");
    nombre.textContent = active.compteur;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "bouton-points";
    plus.textContent = "+";
    plus.addEventListener("click", function () {
      changerCompteur(active.id, 1);
    });

    ligne.appendChild(unite);
    ligne.appendChild(moins);
    ligne.appendChild(nombre);
    ligne.appendChild(plus);
    carte.appendChild(ligne);
  }

  const retirer = document.createElement("button");
  retirer.type = "button";
  retirer.className = "bouton-danger";
  retirer.textContent = "Retirer";
  retirer.addEventListener("click", function () {
    retirerUpdate(active.id);
  });
  carte.appendChild(retirer);

  return carte;
}

// Montre toutes les updates actives
function afficherUpdates() {
  // L'état ou le fichier ne sont peut-être pas encore chargés
  if (etat === null || toutesUpdates.length === 0) {
    return;
  }

  listeUpdates.textContent = "";
  if (etat.updates.length === 0) {
    const vide = document.createElement("p");
    vide.className = "detail-valeur";
    vide.textContent = "Aucune update.";
    listeUpdates.appendChild(vide);
  }
  for (const active of etat.updates) {
    listeUpdates.appendChild(fabriquerCarteUpdate(active));
  }
}

// ----------------------------------- L'aide-mémoire du tour ---------------------------------

// Toutes les cases du tour, avec leur action (de action-tour.json)
let casesDuTour = [];

// Fabrique une case à cocher par action du tour
async function chargerActionsTour() {
  const reponse = await fetch("data/action-tour.json");
  const actions = await reponse.json();

  for (const action of actions) {
    const etiquette = document.createElement("label");
    etiquette.className = "case-tour";

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.addEventListener("change", function () {
      etat.casesTour[action.id] = caseACocher.checked;
      enregistrerEtat();
    });

    const nom = document.createElement("span");
    nom.textContent = action.nom;

    etiquette.appendChild(caseACocher);
    etiquette.appendChild(nom);
    listeCasesTour.appendChild(etiquette);
    casesDuTour.push({ caseACocher: caseACocher, action: action });
  }

  afficherTour();
}

// Écrit le texte du bouton et coche les cases selon l'état
function afficherTour() {
  // L'état n'est peut-être pas encore chargé
  if (etat === null) {
    return;
  }

  // Pas de tour avant d'avoir commencé le combat (la préparation d'abord)
  boutonTour.disabled = etat.combatCommence === false;
  if (etat.combatCommence === false) {
    boutonTour.textContent = "Commencer le combat d'abord";
  } else if (etat.tourEnCours) {
    boutonTour.textContent = "Terminer le tour";
  } else {
    boutonTour.textContent = "Début du tour";
  }

  for (const element of casesDuTour) {
    element.caseACocher.checked = etat.casesTour[element.action.id] === true;
    // On coche seulement pendant son tour
    element.caseACocher.disabled = etat.tourEnCours === false;
  }
  // La Contre-attaque : seulement hors de son tour
  boutonContre.hidden = etat.tourEnCours;
  boutonContre.classList.remove("choisie");
  if (etat.contreAttaque) {
    boutonContre.textContent = "Annuler la contre-attaque";
    boutonContre.classList.add("choisie");
  } else {
    boutonContre.textContent = "Contre-attaque";
  }
}

// Le bouton du tour : commencer, ou terminer (avec un avertissement)
function basculerTour() {
  if (etat.tourEnCours === false) {
    commencerTour();
    return;
  }

  // Les actions obligatoires pas encore cochées
  const oubliees = [];
  for (const element of casesDuTour) {
    if (
      element.action.obligatoire === true &&
      etat.casesTour[element.action.id] !== true
    ) {
      oubliees.push(element.action.nom);
    }
  }

  if (oubliees.length > 0) {
    const accepte = confirm(
      "Pas encore fait : " +
        oubliees.join(", ") +
        ".\n\nTerminer le tour quand même ?",
    );
    if (accepte === false) {
      return;
    }
  }

  terminerTour();
}

boutonTour.addEventListener("click", basculerTour);

// Contre-attaque : débloque les compétences (toucher encore pour annuler)
boutonContre.addEventListener("click", function () {
  etat.contreAttaque = !etat.contreAttaque;
  enregistrerEtat();
  afficherEtat();
});

// Tous les boutons « Utiliser » de la page, avec leur compétence
let boutonsCompetences = [];
// Tous les compteurs d'objectifs des ultimes, avec leur compétence
let compteursObjectifs = [];
// La place de la boîte des dégâts dans chaque compétence (ex. { homicide: div })
const zonesLancer = {};

// ----------------------------------- Le protocole actif ---------------------------------
// Les protocoles du personnage (ex. [{ id: "assassin", nom: "Assassin" }])
// et le protocole de chaque compétence (ex. { homicide: "assassin" })
const protocolesPersonnage = [];
const protocoleDeCompetence = {};

// Rapporte l'id du protocole actif : le choix enregistré, sinon le premier protocole
function protocoleActifId() {
  if (
    etat !== null &&
    trouverParId(protocolesPersonnage, etat.protocoleActif) !== null
  ) {
    return etat.protocoleActif;
  }
  if (protocolesPersonnage.length > 0) {
    return protocolesPersonnage[0].id;
  }
  return null;
}

// Rapporte true si cette compétence appartient à un protocole qui n'est pas actif
function estInactive(idCompetence) {
  const actif = protocoleActifId();
  const sonProtocole = protocoleDeCompetence[idCompetence];
  return actif !== null && sonProtocole !== undefined && sonProtocole !== actif;
}

// Passe à l'autre protocole (le suivant dans la liste, puis on revient au premier)
function changerProtocole() {
  if (protocolesPersonnage.length < 2) {
    return;
  }
  const actif = protocoleActifId();
  let position = 0;
  for (let i = 0; i < protocolesPersonnage.length; i++) {
    if (protocolesPersonnage[i].id === actif) {
      position = i;
    }
  }
  let suivant = position + 1;
  if (suivant >= protocolesPersonnage.length) {
    suivant = 0;
  }
  etat.protocoleActif = protocolesPersonnage[suivant].id;
}

// Remplit le menu du protocole actif (caché s'il n'y a qu'un protocole)
function remplirProtocoles() {
  choixProtocole.textContent = "";
  for (const protocole of protocolesPersonnage) {
    const option = document.createElement("option");
    option.value = protocole.id;
    option.textContent = protocole.nom;
    choixProtocole.appendChild(option);
  }
  zoneProtocole.hidden = protocolesPersonnage.length < 2;
}

// Le joueur choisit une compétence pour ce tour (ou annule son choix)
// tours : sa surchauffe (de niveau.json) ; l'ultime n'en a pas
function utiliserCompetence(competence, ndc, tours) {
  // En contre-attaque : la compétence est utilisée tout de suite
  if (etat.contreAttaque) {
    if (competence.ultime === true) {
      etat.ultimes.push(competence.id);
    } else {
      etat.surchauffes[competence.id] = tours;
    }
    etat.contreAttaque = false;
    ajouterAuJournal(
      "contreAttaque",
      ndc,
      "Contre-attaque : " + competence.nom + " (NDC " + ndc + ") utilisée.",
    );
    enregistrerEtat();
    afficherEtat();
    choisirALancer(competence, ndc, false);
    return;
  }

  const duTour = etat.competenceDuTour;

  if (duTour !== null && duTour.id === competence.id) {
    // Toucher la compétence déjà choisie : on annule
    etat.competenceDuTour = null;
  } else {
    // Elle devient LA compétence du tour (elle remplace l'autre)
    // 1 ennemi au départ ; le champ de la boîte des dégâts peut le changer
    etat.competenceDuTour = {
      id: competence.id,
      nom: competence.nom,
      ndc: ndc,
      tours: tours,
      ultime: competence.ultime === true,
      cibles: 1,
    };
  }

  // Une compétence de combat, c'est l'action majeure du tour
  cocherMajeure();

  // La boîte des dégâts suit le choix (annulé : on la ferme)
  if (etat.competenceDuTour === null) {
    choisirALancer(null, 0);
  } else {
    choisirALancer(competence, ndc, true);
  }

  enregistrerEtat();
  afficherEtat();
}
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
  // L'objectif de l'ultime (ex. « 23 / 50 »), avec − / +
  if (
    competence.ultime === true &&
    competence.objectif !== null &&
    competence.objectif !== undefined
  ) {
    const condition = document.createElement("span");
    condition.className = "detail-valeur";
    condition.textContent = "Condition : " + competence.condition;
    bloc.appendChild(condition);

    const ligneObjectif = document.createElement("div");
    ligneObjectif.className = "ligne-points";

    const nomObjectif = document.createElement("span");
    nomObjectif.className = "nom-branche";
    nomObjectif.textContent = "Objectif";

    const moins = document.createElement("button");
    moins.type = "button";
    moins.className = "bouton-points";
    moins.textContent = "−";
    moins.addEventListener("click", function () {
      changerObjectif(competence, -1);
    });

    const compte = document.createElement("strong");

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "bouton-points";
    plus.textContent = "+";
    plus.addEventListener("click", function () {
      changerObjectif(competence, 1);
    });

    ligneObjectif.appendChild(nomObjectif);
    ligneObjectif.appendChild(moins);
    ligneObjectif.appendChild(compte);
    ligneObjectif.appendChild(plus);
    bloc.appendChild(ligneObjectif);

    // On garde le compte pour le remplir plus tard (afficherObjectifs)
    compteursObjectifs.push({ compte: compte, competence: competence });
  }
  // Le bouton « Utiliser » (son texte est écrit par afficherSurchauffes)
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "bouton-utiliser";
  bouton.addEventListener("click", function () {
    utiliserCompetence(competence, ndc, surchauffe[position]);
  });
  bloc.appendChild(bouton);
  boutonsCompetences.push({ bouton: bouton, competence: competence });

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
  // Le schéma et la place de la boîte des dégâts, côte à côte
  // (la boîte vient s'y mettre quand on choisit cette compétence)
  const zone = document.createElement("div");
  zone.className = "schema-et-lancer";
  if (dessin !== null && dessin !== undefined) {
    zone.appendChild(fabriquerGrille(dessin));
  }
  bloc.appendChild(zone);
  zonesLancer[competence.id] = zone;

  return bloc;
}

// Fabrique le tiroir d'UN protocole (nom, passif, compétences apprises) et le rapporte
// points : les NDC de ce protocole (ex. { homicide: 2, ... })
function fabriquerProtocoleCombat(protocole, points, branches, surchauffe) {
  // Le tiroir, ouvert au départ, avec le nom du protocole comme titre
  const tiroir = document.createElement("details");
  tiroir.open = false;

  const titre = document.createElement("summary");
  titre.textContent = protocole.nom;
  tiroir.appendChild(titre);

  // Le contenu : le passif, puis les compétences
  const bloc = document.createElement("div");
  bloc.className = "branche-bloc";

  const passif = document.createElement("span");
  passif.className = "detail-valeur";
  passif.textContent = "Passif : " + protocole.passif;
  bloc.appendChild(passif);

  // Seulement les compétences apprises (NDC 1 ou plus)
  let position = 0;
  for (const competence of protocole.competences) {
    protocoleDeCompetence[competence.id] = protocole.id;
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

  tiroir.appendChild(bloc);
  return tiroir;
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
      protocolesPersonnage.push({ id: protocole.id, nom: protocole.nom });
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
  remplirProtocoles();
  afficherEquipement();
  afficherSurchauffes();
  afficherObjectifs();
  afficherMineures(); // « Changement de protocole » dépend du nombre de protocoles
}

// Rapporte les identités données par l'arme et l'accessoire choisis
// (ex. { suspension: "Dayser de suspension" } : l'id de l'identité → le nom de l'objet)
function identitesEquipement() {
  const donnees = {};
  if (etat === null) {
    return donnees;
  }
  const objets = [
    trouverParId(armes, etat.equipement.arme),
    trouverParId(accessoires, etat.equipement.accessoire),
  ];
  for (const objet of objets) {
    if (objet === null || objet.identitesDonnees === undefined) {
      continue;
    }
    for (const id of objet.identitesDonnees) {
      donnees[id] = objet.nom;
    }
  }
  return donnees;
}

// ----------------------------------- Les identités de combat ---------------------------------

// Affiche seulement les identités de combat choisies, avec leurs charges
async function afficherIdentitesCombat() {
  // 1. Les identités choisies (une liste d'id)
  // (aucune identité choisie : une liste vide, l'équipement peut quand même en donner)
  let choisies = [];
  const texteIdentites = lireDonnee("identites");
  if (texteIdentites !== null) {
    choisies = JSON.parse(texteIdentites);
  }
  // Les identités données par l'arme et l'accessoire
  const donnees = identitesEquipement();

  // 2. La liste complète des identités
  const reponse = await fetch("data/identite.json");
  const identites = await reponse.json();

  // 3. On efface « Aucune »
  combatIdentites.textContent = "";

  // 4. Un bloc par identité de combat choisie
  for (const identite of identites) {
    // Ni choisie à la création, ni donnée par l'équipement : on la saute
    if (
      choisies.includes(identite.id) === false &&
      donnees[identite.id] === undefined
    ) {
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

    // Donnée par l'équipement : on dit par quoi
    if (donnees[identite.id] !== undefined) {
      const source = document.createElement("span");
      source.className = "detail-valeur";
      source.textContent = "Donnée par : " + donnees[identite.id];
      bloc.appendChild(source);
    }
    bloc.appendChild(description);

    combatIdentites.appendChild(bloc);
  }
}

// ----------------------------------- Les actions mineures générales ---------------------------------

// Tous les boutons « Faire », avec leur action mineure
let boutonsMineures = [];

// Fabrique un bloc par action mineure (nom, coût, résumé, bouton « Faire »)
async function chargerActionsMineures() {
  const reponse = await fetch("data/action-mineure.json");
  const actions = await reponse.json();

  // Les actions mineures des branches les plus hautes, en premier
  const gagnantes = await trouverBranchesPlusHautes();
  const speciales = [];
  for (const branche of gagnantes) {
    speciales.push({
      id: "branche-" + branche.id,
      nom: branche.actionMineure.nom,
      cout: 1,
      resume: branche.actionMineure.description || "Description à venir.",
      effet: null,
      couleur: branche.couleur,
    });
  }
  const toutes = speciales.concat(actions);

  for (const action of toutes) {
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

    // Deux boutons : faire (encore), et annuler la dernière fois
    const boutons = document.createElement("div");
    boutons.className = "boutons-mineure";

    const boutonFaire = document.createElement("button");
    boutonFaire.type = "button";
    boutonFaire.className = "bouton-utiliser";
    boutonFaire.addEventListener("click", function () {
      faireMineure(action, false);
    });

    // Une action contre un ennemi peut rater : un bouton « Ratée » en plus
    let boutonRatee = null;
    if (action.contreEnnemi === true) {
      boutonRatee = document.createElement("button");
      boutonRatee.type = "button";
      boutonRatee.className = "bouton-utiliser";
      boutonRatee.textContent = "Ratée";
      boutonRatee.addEventListener("click", function () {
        faireMineure(action, true);
      });
    }

    const boutonAnnuler = document.createElement("button");
    boutonAnnuler.type = "button";
    boutonAnnuler.className = "bouton-utiliser";
    boutonAnnuler.textContent = "Annuler une fois";
    boutonAnnuler.addEventListener("click", function () {
      annulerMineure(action);
    });

    boutons.appendChild(boutonFaire);
    if (boutonRatee !== null) {
      boutons.appendChild(boutonRatee);
    }
    boutons.appendChild(boutonAnnuler);
    boutonsMineures.push({
      boutonFaire: boutonFaire,
      boutonRatee: boutonRatee,
      boutonAnnuler: boutonAnnuler,
      action: action,
    });

    // Une action de branche : la boule de sa couleur, devant le nom
    if (action.couleur !== undefined) {
      const boule = document.createElement("span");
      boule.className = "boule";
      boule.style.backgroundColor = action.couleur;
      ligne.appendChild(boule);
    }

    ligne.appendChild(nom);
    ligne.appendChild(cout);
    bloc.appendChild(ligne);
    bloc.appendChild(resume);
    bloc.appendChild(boutons);

    // L'arme de ceinture : sa boîte des dégâts viendra se placer sous l'action
    if (action.lanceCeinture === true) {
      zonesLancer[action.id] = bloc;
    }
    listeMineures.appendChild(bloc);
  }

  afficherMineures();
}
// Cherche la DERNIÈRE fois où cette action mineure a été faite ce tour (-1 = jamais)
function derniereMineure(id) {
  for (let i = etat.mineuresDuTour.length - 1; i >= 0; i--) {
    if (etat.mineuresDuTour[i].id === id) {
      return i;
    }
  }
  return -1;
}

// Compte combien de fois cette action mineure a été faite ce tour
function compterMineure(id) {
  let nombre = 0;
  for (const faite of etat.mineuresDuTour) {
    if (faite.id === id) {
      nombre = nombre + 1;
    }
  }
  return nombre;
}

// Faire une action mineure (encore une fois)
// ratee : true si l'action contre un ennemi a raté (elle coûte quand même)
function faireMineure(actionMineure, ratee) {
  // On applique son effet (seulement si réussie) et on note ce qui est vraiment gagné
  const gains = {};
  if (
    actionMineure.effet !== null &&
    (ratee === false || actionMineure.effetMemeRatee === true)
  ) {
    for (const cle in actionMineure.effet) {
      const avant = etat[cle];
      let apres = avant + actionMineure.effet[cle];
      // Consolidation, Focus : jamais plus haut que le maximum
      // (mais on n'enlève rien si on est déjà au-dessus, ex. Barrière)
      if (actionMineure.limiteAuMaximum === true) {
        apres = Math.max(avant, Math.min(valeursMax[cle], apres));
      }
      etat[cle] = apres;
      gains[cle] = apres - avant;
    }
  }

  // Un consommable : la réparation ou le soin, noté dans les gains (pour « Annuler »)
  // Le coût est lu AVANT (il dépend du consommable choisi)
  const cout = coutMineure(actionMineure);
  let consommableUtilise = null;
  let chargesAjoutees = 0;
  if (actionMineure.utiliseConsommable === true) {
    consommableUtilise = etat.equipement.consommable;
    chargesAjoutees = utiliserConsommable(gains);
  }
  etat.mineuresDuTour.push({
    id: actionMineure.id,
    nom: actionMineure.nom,
    cout: cout,
    gains: gains,
    ratee: ratee,
    consommable: consommableUtilise,
    chargesAjoutees: chargesAjoutees,
  });

  // Une action mineure faite (même ratée) : la case du tour est cochée
  etat.casesTour.mineure = true;

  // Une arme de ceinture réussie : la boîte des dégâts s'ouvre avec ses dés
  if (actionMineure.lanceCeinture === true && ratee === false) {
    lancerCeinture(actionMineure.id);
  }

  // Changement de protocole : l'autre protocole devient actif
  if (actionMineure.changeProtocole === true) {
    changerProtocole();
  }

  enregistrerEtat();
  afficherEtat();
}

// Annuler la dernière fois où cette action mineure a été faite
function annulerMineure(action) {
  const position = derniereMineure(action.id);
  if (position === -1) {
    return;
  }

  // On rend exactement ce que cette fois-là avait donné
  const faite = etat.mineuresDuTour[position];
  for (const cle in faite.gains) {
    etat[cle] = Math.max(0, etat[cle] - faite.gains[cle]);
  }
  etat.mineuresDuTour.splice(position, 1);

  // Un consommable annulé : il revient dans son tiroir, ses charges à venir aussi
  if (faite.consommable !== undefined && faite.consommable !== null) {
    etat.consommablesRestants[faite.consommable] =
      etat.consommablesRestants[faite.consommable] + 1;
    etat.chargesConsommable[faite.consommable] = Math.max(
      0,
      etat.chargesConsommable[faite.consommable] - faite.chargesAjoutees,
    );
  }

  // Changement de protocole annulé : on revient à l'autre protocole
  if (action.changeProtocole === true) {
    changerProtocole();
  }

  // Une arme de ceinture annulée avant ses dégâts : sa boîte se ferme
  if (
    action.lanceCeinture === true &&
    aLancer !== null &&
    aLancer.ceinture === true
  ) {
    reprendreLancer();
  }

  // Plus aucune action mineure : la case du tour se décoche
  etat.casesTour.mineure = etat.mineuresDuTour.length > 0;

  enregistrerEtat();
  afficherEtat();
}

// Rapporte true si l'effet de l'action ferait descendre une valeur sous 0
// (ex. lancer une arme de ceinture quand il n'en reste plus)
function effetImpossible(action) {
  // Changer de protocole : impossible avec un seul protocole
  if (action.changeProtocole === true && protocolesPersonnage.length < 2) {
    return true;
  }
  // Un consommable : il faut en avoir choisi un, et qu'il en reste
  if (action.utiliseConsommable === true) {
    const id = etat.equipement.consommable;
    return id === null || !(etat.consommablesRestants[id] > 0);
  }
  if (action.effet === null) {
    return false;
  }
  for (const cle in action.effet) {
    if (etat[cle] + action.effet[cle] < 0) {
      return true;
    }
  }
  return false;
}

// Met à jour les boutons de chaque action mineure selon l'état
function afficherMineures() {
  // L'état n'est peut-être pas encore chargé
  if (etat === null) {
    return;
  }
  for (const element of boutonsMineures) {
    const nombre = compterMineure(element.action.id);
    // Une action contre un ennemi a un bouton « Ratée »
    const contreEnnemi = element.boutonRatee !== null;

    // « Annuler » : seulement si l'action a été faite au moins une fois
    element.boutonAnnuler.hidden = nombre === 0;
    element.boutonFaire.classList.remove("choisie");

    let bloque = false;
    let texte = "Faire";
    if (contreEnnemi) {
      texte = "Réussie";
    }

    if (etat.tourEnCours === false) {
      bloque = true;
      texte = "Hors de mon tour";
    } else if (
      mineuresUtilisees() + coutMineure(element.action) >
      mineuresPermises()
    ) {
      // Plus assez d'actions mineures pour celle-ci
      bloque = true;
      texte = "Pas assez d'actions mineures";
    } else if (effetImpossible(element.action)) {
      // Plus rien à utiliser (ex. plus d'arme de ceinture)
      bloque = true;
      texte = element.action.texteVide || "Plus rien à utiliser";
    } else if (nombre > 0) {
      element.boutonFaire.classList.add("choisie");
      if (contreEnnemi) {
        texte = "Réussie (faite " + nombre + " fois)";
      } else {
        texte = "Faite " + nombre + " fois (refaire)";
      }
    }

    element.boutonFaire.disabled = bloque;
    element.boutonFaire.textContent = texte;
    // « Ratée » : caché quand l'action ne peut pas être faite
    if (contreEnnemi) {
      element.boutonRatee.hidden = bloque;
    }
  }
}

// ----------------------------------- Les actions mineures en plus ---------------------------------
// Le nombre d'actions mineures de chaque tour (lu dans niveau.json)
let mineuresDeBase = 0;
// Les valeurs qui ne dépassent jamais leur maximum (lues dans niveau.json)
let valeursPlafonnees = [];

// Lit la règle du tour dans niveau.json, puis met à jour les boutons
async function chargerReglesTour() {
  const reponse = await fetch("data/niveau.json");
  const regles = await reponse.json();
  mineuresDeBase = regles.combat.mineuresParTour;
  valeursPlafonnees = regles.combat.valeursPlafonnees;
  afficherMineures();
  afficherMineuresEnPlus();
}

// Combien d'actions mineures sont permises ce tour
function mineuresPermises() {
  // 2 de base, + 2 par 20 obtenu sur une action mineure
  let permises = mineuresDeBase + etat.critiquesMineures * 2;
  // + 2 si l'action majeure a été échangée
  if (etat.echangeMajeure) {
    permises = permises + 2;
  }
  return permises;
}

// Combien d'actions mineures sont déjà dépensées ce tour
function mineuresUtilisees() {
  let utilisees = 0;
  for (const faite of etat.mineuresDuTour) {
    // Une ancienne action enregistrée sans coût compte pour 1
    utilisees = utilisees + (faite.cout || 1);
  }
  return utilisees;
}

// Écrit le compte, puis bloque ou débloque les 3 boutons
function afficherMineuresEnPlus() {
  // L'état n'est peut-être pas encore chargé
  if (etat === null) {
    return;
  }
  const permises = mineuresPermises();
  const utilisees = mineuresUtilisees();
  const horsTour = etat.tourEnCours === false;

  compteMineures.textContent =
    "Actions mineures : " + utilisees + " / " + permises;

  // Il faut une majeure libre (de base ou gagnée par un 20), et aucune compétence choisie
  boutonEchange.disabled =
    horsTour || etat.competenceDuTour !== null || majeureDisponible() === false;

  // Annuler un 20 : seulement s'il y en a un, et si les 2 mineures ne sont pas déjà dépensées
  boutonAnnulerCritique.hidden = etat.critiquesMineures === 0;
  boutonAnnulerCritique.disabled = utilisees > permises - 2;

  // L'échange de la majeure
  boutonEchange.classList.remove("choisie");
  if (etat.echangeMajeure) {
    boutonEchange.textContent = "Annuler l'échange";
    boutonEchange.classList.add("choisie");
    boutonEchange.disabled = utilisees > permises - 2;
  } else {
    boutonEchange.textContent = "Échanger ma majeure contre 2 mineures";
    // Impossible si une compétence est déjà choisie (la majeure est prise)
    boutonEchange.disabled = horsTour || etat.competenceDuTour !== null;
  }
}

// Un 20 pendant une action mineure : 2 actions mineures de plus
boutonCritiqueMineure.addEventListener("click", function () {
  etat.critiquesMineures = etat.critiquesMineures + 1;
  enregistrerEtat();
  afficherEtat();
});

// Erreur : on retire un 20
boutonAnnulerCritique.addEventListener("click", function () {
  etat.critiquesMineures = etat.critiquesMineures - 1;
  enregistrerEtat();
  afficherEtat();
});

// Échanger (ou annuler l'échange) : la case « Action majeure » suit
boutonEchange.addEventListener("click", function () {
  etat.echangeMajeure = !etat.echangeMajeure;
  cocherMajeure();
  enregistrerEtat();
  afficherEtat();
});

// ----------------------------------- Les actions majeures en plus ---------------------------------

// Verrouille la compétence choisie : sa surchauffe commence, elle passe dans la liste des utilisées
function verrouillerCompetence() {
  const duTour = etat.competenceDuTour;
  if (duTour === null) {
    return; // rien de choisi (ex. déjà verrouillée par un 20)
  }
  if (duTour.ultime) {
    etat.ultimes.push(duTour.id);
  } else {
    etat.surchauffes[duTour.id] = duTour.tours;
  }
  etat.competencesUtilisees.push({
    id: duTour.id,
    nom: duTour.nom,
    ndc: duTour.ndc,
    cibles: duTour.cibles || 1,
  });
  etat.competenceDuTour = null;
}

// Cette compétence a-t-elle déjà été lancée ce tour ?
function estUtiliseeCeTour(id) {
  for (const utilisee of etat.competencesUtilisees) {
    if (utilisee.id === id) {
      return true;
    }
  }
  return false;
}

// 1 majeure de base, + 1 par 20
function majeuresPermises() {
  return 1 + etat.critiquesMajeures;
}

// Les compétences de ce tour : les utilisées + celle choisie en ce moment
function compterCompetencesDuTour() {
  let nombre = etat.competencesUtilisees.length;
  if (etat.competenceDuTour !== null) {
    nombre = nombre + 1;
  }
  return nombre;
}

// Les attaques de ce tour : une par ennemi touché (une compétence normale = 1)
// Sert à limiter les 20 : un 20 possible par ennemi attaqué
function compterInstancesDuTour() {
  let nombre = 0;
  for (const utilisee of etat.competencesUtilisees) {
    nombre = nombre + (utilisee.cibles || 1);
  }
  if (etat.competenceDuTour !== null) {
    nombre = nombre + (etat.competenceDuTour.cibles || 1);
  }
  return nombre;
}

// Les majeures dépensées : les compétences + l'échange
function majeuresDepensees() {
  let depensees = compterCompetencesDuTour();
  if (etat.echangeMajeure) {
    depensees = depensees + 1;
  }
  return depensees;
}

// Reste-t-il une majeure pour une NOUVELLE compétence ?
// (la compétence choisie ne compte pas : on peut toujours changer d'idée)
function majeureDisponible() {
  let bloquees = etat.competencesUtilisees.length;
  if (etat.echangeMajeure) {
    bloquees = bloquees + 1;
  }
  return majeuresPermises() > bloquees;
}

// La case « Action majeure » est cochée quand TOUTES les majeures permises sont dépensées
// (un 20 en donne une de plus : la case se décoche jusqu'à ce qu'on l'utilise)
function cocherMajeure() {
  etat.casesTour.majeure = majeuresDepensees() >= majeuresPermises();
}

// Une compétence verrouillée par un 20 attend encore ses dégâts ?
function degatsEnAttente() {
  if (aLancer === null || aLancer.fait) {
    return false;
  }
  const typeDegat = aLancer.competence.typeDegat;
  if (typeDegat === null || typeDegat === undefined) {
    return false; // pas de dégâts à lancer
  }
  return estUtiliseeCeTour(aLancer.competence.id);
}

// Écrit le compte des majeures, puis bloque ou débloque les 2 boutons du 20
function afficherMajeuresEnPlus() {
  if (etat === null) {
    return;
  }
  const horsTour = etat.tourEnCours === false;

  compteMajeures.textContent =
    "Actions majeures : " + majeuresDepensees() + " / " + majeuresPermises();

  // Un 20 : pendant son tour, pas après un échange, et pas plus de 20 que de compétences lancées
  boutonCritiqueMajeure.disabled =
    horsTour ||
    etat.echangeMajeure ||
    etat.critiquesMajeures >= compterInstancesDuTour();

  // Annuler un 20 : seulement si la majeure gagnée n'est pas déjà dépensée
  boutonAnnulerCritiqueMajeure.hidden = etat.critiquesMajeures === 0;
  boutonAnnulerCritiqueMajeure.disabled =
    majeuresDepensees() >= majeuresPermises();
}

// Un 20 pendant une action majeure : la compétence est lancée (verrouillée), +1 majeure
boutonCritiqueMajeure.addEventListener("click", function () {
  verrouillerCompetence();
  etat.critiquesMajeures = etat.critiquesMajeures + 1;
  cocherMajeure();
  enregistrerEtat();
  afficherEtat();
});

// Erreur : on retire un 20 (la compétence reste utilisée)
boutonAnnulerCritiqueMajeure.addEventListener("click", function () {
  etat.critiquesMajeures = etat.critiquesMajeures - 1;
  cocherMajeure();
  enregistrerEtat();
  afficherEtat();
});

// ----------------------------------- Les onglets dégâts / soins ---------------------------------

// Montre une seule partie de la boîte : les dégâts (true) ou les soins (false)
function montrerOnglet(montrerDegats) {
  boiteDegats.hidden = !montrerDegats;
  boiteRegagner.hidden = montrerDegats;

  ongletDegats.classList.remove("actif");
  ongletSoins.classList.remove("actif");
  if (montrerDegats) {
    ongletDegats.classList.add("actif");
  } else {
    ongletSoins.classList.add("actif");
  }
}

ongletDegats.addEventListener("click", function () {
  montrerOnglet(true);
});
ongletSoins.addEventListener("click", function () {
  montrerOnglet(false);
});

// ----------------------------------- La préparation du combat ---------------------------------
// Les armes permises (de la sorte des protocoles) et tous les accessoires
let armes = [];
let accessoires = [];
// Les armes de ceinture (arme-ceinture.json)
let ceintures = [];
// true quand armes.json et accessoire.json sont lus
let equipementCharge = false;
// Combien d'armes de ceinture on a au début d'un combat (0 si aucune n'est choisie)
function maxCeinture() {
  const ceinture = trouverParId(ceintures, etat.equipement.ceinture);
  if (ceinture === null) {
    return 0;
  }
  return ceinture.maxParCombat;
}

// ----------------------------------- Les consommables ---------------------------------
// Tous les consommables (de consommable.json)
let consommables = [];

// Une nouvelle phase : chaque consommable revient à son maximum, aucune charge en attente
function remettreConsommables() {
  etat.consommablesRestants = {};
  etat.chargesConsommable = {};
  completerConsommables();
}

// Donne le maximum à chaque consommable qui n'a pas encore de tiroir
function completerConsommables() {
  for (const consommable of consommables) {
    if (etat.consommablesRestants[consommable.id] === undefined) {
      etat.consommablesRestants[consommable.id] = consommable.maxParCombat;
    }
    if (etat.chargesConsommable[consommable.id] === undefined) {
      etat.chargesConsommable[consommable.id] = 0;
    }
  }
}

// Le montant réparé ou soigné par UNE charge (arrondi vers le haut)
function montantConsommable(consommable) {
  let montant = consommable.fixe;
  if (consommable.pourcentArmure !== null) {
    montant =
      montant +
      Math.ceil((valeursMax.armure * consommable.pourcentArmure) / 100);
  }
  if (consommable.diviseurNiveau !== null) {
    const niveau = Number(lireDonnee("niveauCombat")) || 1;
    montant = montant + Math.ceil(niveau / consommable.diviseurNiveau);
  }
  return montant;
}

// « reparation » pour l'armure, « soin » pour la vitalité (pour le journal)
function sorteGain(cle) {
  if (cle === "armure") {
    return "reparation";
  }
  return "soin";
}

// Utilise le consommable choisi : la 1re charge tout de suite, les autres aux prochains tours
// gains : les gains de l'action mineure (pour pouvoir l'annuler)
// Rapporte le nombre de charges ajoutées pour plus tard (Backup : 2)
function utiliserConsommable(gains) {
  const consommable = trouverParId(consommables, etat.equipement.consommable);
  if (consommable === null) {
    return 0;
  }
  // Un de moins dans son tiroir
  etat.consommablesRestants[consommable.id] =
    etat.consommablesRestants[consommable.id] - 1;

  // La 1re charge, tout de suite
  const cle = consommable.cible;
  const avant = etat[cle];
  appliquerGain(
    cle,
    montantConsommable(consommable),
    sorteGain(cle),
    consommable.nom,
  );
  gains[cle] = etat[cle] - avant;

  // Les charges suivantes, une à chaque « Début du tour »
  const plusTard = consommable.charges - 1;
  etat.chargesConsommable[consommable.id] =
    (etat.chargesConsommable[consommable.id] || 0) + plusTard;
  return plusTard;
}

// Au début du tour : une charge de chaque consommable qui en attend
function appliquerChargeConsommable() {
  for (const consommable of consommables) {
    const charges = etat.chargesConsommable[consommable.id] || 0;
    if (charges <= 0) {
      continue;
    }
    etat.chargesConsommable[consommable.id] = charges - 1;
    appliquerGain(
      consommable.cible,
      montantConsommable(consommable),
      sorteGain(consommable.cible),
      consommable.nom + " (charge suivante)",
    );
  }
}

// Le coût d'une action mineure (le consommable a son propre coût : Backup premium = 2)
function coutMineure(action) {
  if (action.utiliseConsommable === true) {
    const consommable = trouverParId(consommables, etat.equipement.consommable);
    if (consommable !== null) {
      return consommable.coutMineures;
    }
  }
  return action.cout;
}

// Remplit un menu avec une liste d'objets ; la 1re option veut dire « aucun »
// texteAucun : ex. « Aucune arme »
function remplirMenu(menu, objets, texteAucun) {
  menu.textContent = "";
  const aucune = document.createElement("option");
  aucune.value = "";
  aucune.textContent = texteAucun;
  menu.appendChild(aucune);
  for (const objet of objets) {
    const option = document.createElement("option");
    option.value = objet.id;
    option.textContent = objet.nom;
    menu.appendChild(option);
  }
}

// Rapporte l'objet de cette liste qui a cet id, ou null
function trouverParId(liste, id) {
  for (const objet of liste) {
    if (objet.id === id) {
      return objet;
    }
  }
  return null;
}

// Rapporte les sortes d'armes des protocoles du personnage (ex. ["dayser"])
async function trouverSortesArme() {
  const sortes = [];
  const texteProtocole = lireDonnee("protocole");
  if (texteProtocole === null) {
    return sortes;
  }
  const enregistre = JSON.parse(texteProtocole);

  const reponse = await fetch("data/protocole.json");
  const familles = await reponse.json();
  for (const famille of familles) {
    for (const protocole of famille.protocoles) {
      // Un protocole du personnage, dont la sorte n'est pas déjà dans la liste
      if (
        enregistre.points[protocole.id] !== undefined &&
        sortes.includes(protocole.arme) === false
      ) {
        sortes.push(protocole.arme);
      }
    }
  }
  return sortes;
}

// Lit les armes et les accessoires, puis remplit les deux menus
async function chargerEquipement() {
  const sortes = await trouverSortesArme();

  const reponseArmes = await fetch("data/arme.json");
  armes = [];
  for (const arme of await reponseArmes.json()) {
    if (sortes.includes(arme.sorte)) {
      armes.push(arme);
    }
  }

  const reponseAccessoires = await fetch("data/accessoire.json");
  accessoires = await reponseAccessoires.json();

  const reponseCeintures = await fetch("data/arme-ceinture.json");
  ceintures = await reponseCeintures.json();

  remplirMenu(choixArme, armes, "Aucune arme");
  remplirMenu(choixAccessoire, accessoires, "Aucun accessoire");
  remplirMenu(choixCeinture, ceintures, "Aucune arme de ceinture");

  const reponseConsommables = await fetch("data/consommable.json");
  consommables = await reponseConsommables.json();
  remplirMenu(choixConsommable, consommables, "Aucun consommable");
  equipementCharge = true;
  recalculerEquipement(false);
}

// Le bonus d'ADN de l'arme et de l'accessoire, puis tout ce qui en dépend
// ajuster : true quand le joueur vient de changer d'équipement
//           (une valeur au maximum suit le nouveau maximum)
async function recalculerEquipement(ajuster) {
  // Il faut l'état ET les listes d'équipement : le premier arrivé attend l'autre
  if (etat === null || equipementCharge === false) {
    return;
  }

  // Un consommable sans tiroir (nouveau personnage, ancien état) : le maximum
  completerConsommables();

  // 1. Les bonus de l'arme et de l'accessoire, additionnés
  const bonus = {};
  const arme = trouverParId(armes, etat.equipement.arme);
  if (arme !== null) {
    ajouterBonus(bonus, arme.bonusAdn);
  }
  const accessoire = trouverParId(accessoires, etat.equipement.accessoire);
  if (accessoire !== null) {
    ajouterBonus(bonus, accessoire.bonusAdn);
  }
  bonusEquipement = bonus;

  // 2. On recalcule les maximums et l'ADN (calculerAdnTotal lit bonusEquipement)
  const anciens = valeursMax;
  valeursMax = await calculerValeurs();
  adnCombat = await calculerAdnTotal();

  // 3. Une valeur qui était au maximum suit le nouveau maximum ;
  //    les autres ne dépassent pas le nouveau maximum
  if (ajuster === true) {
    for (const cle of clesSuivies) {
      if (etat[cle] === anciens[cle]) {
        etat[cle] = valeursMax[cle];
      } else {
        etat[cle] = Math.min(etat[cle], valeursMax[cle]);
      }
    }
  }

  // 4. On redessine les valeurs et l'action rapide (la branche la plus haute peut changer)
  afficherValeurs(combatValeurs, false, [
    "armure",
    "vitalite",
    "pm",
    "jdc",
    "dura",
  ]);
  afficherRapides();
  afficherIdentitesCombat(); // l'arme ou l'accessoire peut donner une identité
  enregistrerEtat();
  afficherEtat();
}

// Ajoute une ligne à la liste courte (ex. « Arme : Dayser de suspension »)
function ajouterLigneResume(etiquette, texte) {
  const ligne = document.createElement("li");
  const gras = document.createElement("strong");
  gras.textContent = etiquette + " : ";
  ligne.appendChild(gras);
  ligne.appendChild(document.createTextNode(texte));
  resumePreparation.appendChild(ligne);
}

// Rapporte le nom d'un objet, ou le texte donné s'il n'y en a pas
function nomOu(objet, texteAucun) {
  if (objet === null) {
    return texteAucun;
  }
  return objet.nom;
}

// La liste courte de l'équipement choisi (une fois le combat commencé)
function afficherResumePreparation() {
  resumePreparation.textContent = "";

  // Le protocole : seulement s'il y en a deux (sinon, rien à rappeler)
  if (protocolesPersonnage.length > 1) {
    const protocole = trouverParId(protocolesPersonnage, protocoleActifId());
    ajouterLigneResume("Protocole", nomOu(protocole, "Aucun"));
  }

  ajouterLigneResume(
    "Arme",
    nomOu(trouverParId(armes, etat.equipement.arme), "Aucune"),
  );
  ajouterLigneResume(
    "Accessoire",
    nomOu(trouverParId(accessoires, etat.equipement.accessoire), "Aucun"),
  );

  // L'arme de ceinture : avec combien il en reste
  const ceinture = trouverParId(ceintures, etat.equipement.ceinture);
  if (ceinture === null) {
    ajouterLigneResume("Arme de ceinture", "Aucune");
  } else {
    ajouterLigneResume(
      "Arme de ceinture",
      ceinture.nom +
        " (" +
        etat.ceintureRestantes +
        " / " +
        ceinture.maxParCombat +
        ")",
    );
  }
}

// Met les menus sur le choix enregistré et écrit les descriptions
function afficherEquipement() {
  // L'état n'est peut-être pas encore chargé
  if (etat === null) {
    return;
  }
  // null → "" (l'option « Aucune »)
  choixArme.value = etat.equipement.arme || "";
  choixAccessoire.value = etat.equipement.accessoire || "";

  const arme = trouverParId(armes, etat.equipement.arme);
  if (arme === null) {
    descriptionArme.textContent = "";
  } else {
    descriptionArme.textContent = arme.description;
  }

  const accessoire = trouverParId(accessoires, etat.equipement.accessoire);
  if (accessoire === null) {
    descriptionAccessoire.textContent = "";
  } else {
    descriptionAccessoire.textContent = accessoire.description;
  }

  // L'arme de ceinture : sa description, ses dés et combien il en reste
  choixCeinture.value = etat.equipement.ceinture || "";
  const ceinture = trouverParId(ceintures, etat.equipement.ceinture);
  if (ceinture === null) {
    descriptionCeinture.textContent = "";
  } else {
    descriptionCeinture.textContent =
      ceinture.description +
      " À lancer : " +
      ceinture.des +
      ". Restantes : " +
      etat.ceintureRestantes +
      " / " +
      ceinture.maxParCombat +
      ".";
  }

  // Le protocole actif dans son menu
  choixProtocole.value = protocoleActifId() || "";

  // Une fois le combat commencé (1er « Début du tour »), plus rien ne change ici
  choixArme.disabled = etat.combatCommence;
  choixAccessoire.disabled = etat.combatCommence;
  choixCeinture.disabled = etat.combatCommence;
  choixProtocole.disabled = etat.combatCommence;

  // Le bouton « Commencer le combat » : une seule fois par phase
  boutonCommencer.disabled = etat.combatCommence;
  if (etat.combatCommence) {
    boutonCommencer.textContent = "Combat commencé";
  } else {
    boutonCommencer.textContent = "Commencer le combat";
  }

  // Combat commencé : la préparation se cache, la liste « Équipement » la remplace
  // (dans la fiche, juste au-dessus des identités)
  boitePreparation.hidden = etat.combatCommence;
  ligneEquipement.hidden = !etat.combatCommence;
  if (etat.combatCommence) {
    afficherResumePreparation();
  }

  // Le consommable choisi : sa description, son montant, son coût
  choixConsommable.value = etat.equipement.consommable || "";
  const consommable = trouverParId(consommables, etat.equipement.consommable);
  let texteConsommable = "";
  if (consommable !== null) {
    texteConsommable =
      consommable.description +
      " Montant : " +
      montantConsommable(consommable) +
      ". Coût : " +
      consommable.coutMineures +
      " action(s) mineure(s). ";
  }

  // Le stock de TOUS les consommables (ex. « Backup 4 / 5 (2 charges à venir) »)
  const stock = [];
  for (const objet of consommables) {
    let morceau =
      objet.nom +
      " " +
      (etat.consommablesRestants[objet.id] || 0) +
      " / " +
      objet.maxParCombat;
    const charges = etat.chargesConsommable[objet.id] || 0;
    if (charges > 0) {
      morceau = morceau + " (" + charges + " charges à venir)";
    }
    stock.push(morceau);
  }
  descriptionConsommable.textContent =
    texteConsommable + "Restants : " + stock.join(" · ") + ".";
}

// Le joueur change son arme ou son accessoire
function choisirEquipement() {
  // "" (l'option « Aucune ») → null
  etat.equipement.arme = choixArme.value || null;
  etat.equipement.accessoire = choixAccessoire.value || null;
  // Les bonus changent : on recalcule tout (et on enregistre)
  recalculerEquipement(true);
}

// Le joueur choisit son arme de ceinture : il en a le maximum pour ce combat
function choisirCeinture() {
  // "" (l'option « Aucune ») → null
  etat.equipement.ceinture = choixCeinture.value || null;
  etat.ceintureRestantes = maxCeinture();
  enregistrerEtat();
  afficherEtat();
}

choixArme.addEventListener("change", choisirEquipement);
choixAccessoire.addEventListener("change", choisirEquipement);
choixCeinture.addEventListener("change", choisirCeinture);

// Le joueur choisit le consommable que « Utiliser un consommable » va prendre
// (permis pendant le combat : il a toutes les sortes sur lui)
function choisirConsommable() {
  // "" (l'option « Aucun ») → null
  etat.equipement.consommable = choixConsommable.value || null;
  enregistrerEtat();
  afficherEtat();
}

choixConsommable.addEventListener("change", choisirConsommable);

// Le joueur choisit son protocole actif (seulement avant le premier tour)
function choisirProtocole() {
  etat.protocoleActif = choixProtocole.value;
  enregistrerEtat();
  afficherEtat();
}

choixProtocole.addEventListener("change", choisirProtocole);

// Le joueur a fini sa préparation : le combat commence, l'équipement est bloqué
function commencerCombat() {
  etat.combatCommence = true;

  // Le journal garde ce qui a été choisi (ex. « Dayser de suspension, Collier vorace »)
  const choisis = [];
  const protocole = trouverParId(protocolesPersonnage, protocoleActifId());
  const objets = [
    protocole,
    trouverParId(armes, etat.equipement.arme),
    trouverParId(accessoires, etat.equipement.accessoire),
    trouverParId(ceintures, etat.equipement.ceinture),
  ];
  for (const objet of objets) {
    if (objet !== null) {
      choisis.push(objet.nom);
    }
  }
  let texte = "Début du combat";
  if (choisis.length > 0) {
    texte = texte + " : " + choisis.join(", ");
  }
  ajouterAuJournal("debutCombat", 0, texte + ".");

  enregistrerEtat();
  afficherEtat();
}

boutonCommencer.addEventListener("click", commencerCombat);

// ----------------------------------- Les actions rapides ---------------------------------
// Les boutons de chaque action rapide affichée
let boutonsRapides = [];

// Affiche l'action rapide de la (des) branche(s) la (les) plus haute(s), avec ses boutons
async function afficherRapides() {
  const gagnantes = await trouverBranchesPlusHautes();
  if (gagnantes.length === 0) {
    return;
  }
  combatActions.textContent = "";
  boutonsRapides = [];

  for (const branche of gagnantes) {
    const bloc = fabriquerAction(
      "Action rapide",
      branche.actionRapide,
      branche,
    );

    const boutonUtiliser = document.createElement("button");
    boutonUtiliser.type = "button";
    boutonUtiliser.className = "bouton-utiliser";
    boutonUtiliser.addEventListener("click", function () {
      utiliserRapide(branche);
    });
    bloc.appendChild(boutonUtiliser);

    const boutonAnnuler = document.createElement("button");
    boutonAnnuler.type = "button";
    boutonAnnuler.className = "bouton-utiliser";
    boutonAnnuler.textContent = "Annuler";
    boutonAnnuler.addEventListener("click", function () {
      annulerRapide(branche);
    });
    bloc.appendChild(boutonAnnuler);

    combatActions.appendChild(bloc);
    boutonsRapides.push({
      branche: branche,
      boutonUtiliser: boutonUtiliser,
      boutonAnnuler: boutonAnnuler,
    });
  }
  afficherBoutonsRapides();
}

// Rapporte la position de cette action rapide dans la liste des utilisées (-1 = pas encore)
function positionRapide(idBranche) {
  for (let i = 0; i < etat.rapidesUtilisees.length; i++) {
    if (etat.rapidesUtilisees[i].id === idBranche) {
      return i;
    }
  }
  return -1;
}

// Met chaque bouton à jour : « Utiliser » ou « Utilisée (prochaine phase) »
function afficherBoutonsRapides() {
  if (etat === null) {
    return;
  }
  for (const element of boutonsRapides) {
    const utilisee = positionRapide(element.branche.id) !== -1;
    element.boutonUtiliser.disabled = utilisee;
    if (utilisee) {
      element.boutonUtiliser.textContent = "Utilisée (prochaine phase)";
    } else {
      element.boutonUtiliser.textContent = "Utiliser";
    }
    element.boutonAnnuler.hidden = !utilisee;
  }
}

// Utilise l'action rapide : son effet (s'il y en a un), le journal, une fois par phase
function utiliserRapide(branche) {
  const action = branche.actionRapide;
  const gains = {};

  // Barrière : on ajoute, même au-dessus du maximum
  if (action.effet !== undefined) {
    for (const cle in action.effet) {
      etat[cle] = etat[cle] + action.effet[cle];
      gains[cle] = action.effet[cle];
    }
  }

  // Surperception : la valeur revient au maximum
  if (action.remplit !== undefined) {
    for (const cle of action.remplit) {
      const avant = etat[cle];
      etat[cle] = Math.max(avant, valeursMax[cle]);
      gains[cle] = etat[cle] - avant;
    }
  }

  // Vigueur : la somme des modificateurs, dans l'armure et dans la vitalité
  if (action.soinMods !== undefined) {
    let montant = 0;
    for (const idBranche of action.soinMods) {
      montant = montant + modBranche(idBranche);
    }
    for (const cle of ["armure", "vitalite"]) {
      const avant = etat[cle];
      etat[cle] = Math.min(valeursMax[cle], avant + montant);
      gains[cle] = etat[cle] - avant;
    }
  }

  // Le journal (ex. « Action rapide : Barrière (Durabilité +5). »)
  let texte = "Action rapide : " + action.nom;
  const details = [];
  for (const cle in gains) {
    details.push(nomsEtat[cle] + " +" + gains[cle]);
  }
  if (details.length > 0) {
    texte = texte + " (" + details.join(", ") + ")";
  }
  texte = texte + ".";

  etat.rapidesUtilisees.push({ id: branche.id, gains: gains });
  ajouterAuJournal("rapide", 0, texte);
  enregistrerEtat();
  afficherEtat();
}

// Annule l'action rapide : on rend exactement ce qu'elle avait donné
function annulerRapide(branche) {
  const position = positionRapide(branche.id);
  if (position === -1) {
    return;
  }
  const faite = etat.rapidesUtilisees[position];
  for (const cle in faite.gains) {
    etat[cle] = etat[cle] - faite.gains[cle];
  }
  etat.rapidesUtilisees.splice(position, 1);
  ajouterAuJournal(
    "correction",
    0,
    "Action rapide annulée : " + branche.actionRapide.nom + ".",
  );
  enregistrerEtat();
  afficherEtat();
}

// On cherche le personnage de l'adresse (ex. combat.html?id=1763...)
if (choisirPersonnageDeLAdresse() === false) {
  messageIntrouvable.textContent = "Personnage introuvable.";
  ficheCombat.hidden = true;
  etatCombat.hidden = true;
  boiteJournal.hidden = true;
  boiteTour.hidden = true;
  boiteUpdates.hidden = true;
  boiteVie.hidden = true;
  boitePreparation.hidden = true;
} else {
  remplirBascule();
  combatNom.textContent = personnageAffiche.nom;
  demarrerEtat();
  chargerJournal();
  chargerTypesDegat();
  afficherValeurs(combatValeurs, false, [
    "armure",
    "vitalite",
    "pm",
    "jdc",
    "dura",
  ]);
  chargerActionsMineures();
  afficherIdentitesCombat();
  afficherProtocolesCombat();
  chargerActionsTour();
  chargerUpdates();
  chargerReglesTour();
  chargerEquipement();
  afficherRapides();
}
