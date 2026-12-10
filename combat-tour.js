// =================================== combat-tour.js ===================================
// Mon tour : « Début du tour » / « Terminer le tour », l'aide-mémoire (cases à cocher),
// la Contre-attaque et la fin d'une lutte.
//
// Flow : bouton du tour → basculerTour() → commencerTour() ou terminerTour()
//   commencerTour : Régénération, surchauffes −1, PM au maximum, charges « par tour actif »,
//                   charges du Backup → journal → afficherEtat
//   terminerTour  : la surchauffe de la compétence du tour commence
// Données : data/action-tour.json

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
  remettreChargesIdentites(["tourActif"]); // les charges « par tour actif » reviennent

  // 4. Le journal, puis on enregistre et on affiche tout
  texte = texte + ".";
  ajouterAuJournal("debutTour", gagne, texte);
  choisirALancer(null, 0);
  enregistrerEtat();
  afficherEtat();
}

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
  // Le titre du tiroir garde l'essentiel quand il est fermé
  if (etat.tourEnCours) {
    titreTour.textContent = "Mon tour (en cours)";
  } else {
    titreTour.textContent = "Mon tour";
  }
  // La lutte : un rappel et un bouton pour la finir (la cible s'est libérée…)
  ligneLutte.hidden = etat.lutteEnCours !== true;
  boutonFinLutte.hidden = etat.lutteEnCours !== true;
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

// La lutte est finie (la cible s'est libérée, ou on la lâche)
boutonFinLutte.addEventListener("click", function () {
  etat.lutteEnCours = false;
  ajouterAuJournal("lutte", 0, "Fin de la lutte.");
  enregistrerEtat();
  afficherEtat();
});
