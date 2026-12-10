// =================================== combat-rapides.js ===================================
// L'action rapide de la (des) branche(s) la plus haute : une seule fois par phase.
// Barrière (+5 Dura), Surperception (JDC au maximum), Vigueur (soin) font leur effet ;
// les autres se jouent sur la table (l'application note seulement « Utilisée »).
//
// Flow : afficherRapides() → un bloc par action + « Utiliser » / « Annuler »
//        « Utiliser » → utiliserRapide() → effet / remplit / soinMods → etat.rapidesUtilisees
// Données : data/adn.json (actionRapide de chaque branche)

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
    // Vigueur : + 1 par tour actif qui reste dans le tour de combat
    // (l'application ne connaît pas les autres joueurs : on demande)
    if (action.parTourActifRestant !== undefined) {
      const reponse = prompt(
        "Combien de tours actifs reste-t-il dans ce tour de combat ?",
        "0",
      );
      const restants = Math.max(0, Number(reponse) || 0);
      montant = montant + restants * action.parTourActifRestant;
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
