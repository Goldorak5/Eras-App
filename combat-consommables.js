// =================================== combat-consommables.js ===================================
// Les consommables (Backup, Backup +, Backup premium, Trousse d'urgence) : toutes les sortes
// à la fois, un compteur par sorte, et les charges du Backup aux prochains tours.
//
// Flow : menu « Consommable à utiliser » → choisirConsommable()
//        action mineure « Utiliser un consommable » → utiliserConsommable() → appliquerGain()
//        Début du tour → appliquerChargeConsommable()
// Données : data/consommable.json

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

// Le joueur choisit le consommable que « Utiliser un consommable » va prendre
// (permis pendant le combat : il a toutes les sortes sur lui)
function choisirConsommable() {
  // "" (l'option « Aucun ») → null
  etat.equipement.consommable = choixConsommable.value || null;
  enregistrerEtat();
  afficherEtat();
}

choixConsommable.addEventListener("change", choisirConsommable);
