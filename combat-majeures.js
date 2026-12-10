// =================================== combat-majeures.js ===================================
// Les actions majeures : utiliser une compétence, sa surchauffe, les objectifs des ultimes,
// et les majeures en plus (un 20 sur une majeure, échange contre 2 mineures).
//
// Flow : « Utiliser » → utiliserCompetence() → choisirALancer() (combat-lancer.js)
//        afficherEtat → afficherSurchauffes() : chaque bouton « Utiliser » est permis,
//          grisé (surchauffe, déjà utilisée, protocole inactif…) ou « Utilisée ce tour »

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
      element.bouton.textContent = "Majeure séparée";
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
