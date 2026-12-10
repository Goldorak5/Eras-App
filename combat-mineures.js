// =================================== combat-mineures.js ===================================
// Les actions mineures : un bloc par action (coût, « Faire » ou « Réussie » / « Ratée »,
// « Annuler une fois »), et les mineures en plus (un 20 sur une mineure, échange).
//
// Flow : « Faire » → faireMineure(action, ratee) → son effet (gains) → etat.mineuresDuTour
//          → consommable, lutte, arme de ceinture, changement de protocole selon l'action
//        « Annuler une fois » → annulerMineure() → rend exactement les gains
//        afficherMineures() : chaque bouton permis ou grisé (effetImpossible, coût…)
// Données : data/action-mineure.json, data/niveau.json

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
  // La lutte : réussie, elle commence ; « Maintenir » ratée, elle finit
  // (on garde l'état d'avant pour « Annuler une fois »)
  const lutteAvant = etat.lutteEnCours;
  if (actionMineure.commenceLutte === true && ratee === false) {
    etat.lutteEnCours = true;
  }
  if (actionMineure.finitLutteSiRatee === true && ratee === true) {
    etat.lutteEnCours = false;
  }

  etat.mineuresDuTour.push({
    id: actionMineure.id,
    nom: actionMineure.nom,
    cout: cout,
    gains: gains,
    ratee: ratee,
    consommable: consommableUtilise,
    chargesAjoutees: chargesAjoutees,
    lutteAvant: lutteAvant,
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

  // La lutte revient comme avant cette action
  if (faite.lutteAvant !== undefined) {
    etat.lutteEnCours = faite.lutteAvant;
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
  // Déplacer ou maintenir : seulement pendant une lutte
  if (action.requiertLutte === true && etat.lutteEnCours !== true) {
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
    boutonEchange.textContent = "Annuler la séparation";
    boutonEchange.classList.add("choisie");
    boutonEchange.disabled = utilisees > permises - 2;
  } else {
    boutonEchange.textContent = "Séparer ma majeure en 2 mineures";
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
