// =================================== combat-lancer.js ===================================
// La boîte « Dégâts » qui se place à côté de la compétence choisie : les dés à lancer,
// la moyenne, le nombre d'ennemis, la zone touchée, puis « Dégâts » ou « Échec ».
// Sert aussi aux armes de ceinture (une fausse compétence).
//
// Flow : choisirALancer(competence, ndc) → `aLancer` → afficherLancer()
//        « Dégâts » → infligerDegats() → terminerCompetence() → journal + surchauffe
//        « Échec »  → echecCompetence() → terminerCompetence()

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
  // Cybernétique : le nombre d'instances (tours actifs) à donner
  zoneLancerInstances.hidden = type.plusieursInstances !== true;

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

  // Cybernétique : le même montant à chaque instance (un tour actif chacune)
  if (type.plusieursInstances === true) {
    const instances = Math.max(1, Number(lancerInstances.value) || 1);
    if (instances > 1) {
      texte =
        texte.slice(0, -1) +
        " × " +
        instances +
        " instances (une par tour actif).";
    }
    lancerInstances.value = 1;
  }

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
