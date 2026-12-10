// =================================== combat-equipement.js ===================================
// La préparation du combat (arme, accessoire, arme de ceinture), ses bonus (ADN, dégâts,
// identités), le bouton « Commencer le combat » et le tiroir « Équipement ».
//
// Flow au démarrage (combat.js) : chargerEquipement() → remplirMenu() → recalculerEquipement()
//        Changer d'arme / d'accessoire → choisirEquipement() → recalculerEquipement(true)
//          → bonusEquipement (outils.js) → valeursMax, adnCombat → afficherEtat
//        « Commencer le combat » → commencerCombat() → la préparation se cache
// Données : data/arme.json, data/accessoire.json, data/arme-ceinture.json, data/sorte-arme.json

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

// Une ligne « Charge de … : 1 / 1 » avec son bouton « Utiliser la charge »
function ajouterChargeObjet(objet) {
  const utilisees = etat.chargesEquipement[objet.id] || 0;
  const restantes = objet.charges.nombre - utilisees;
  ajouterLigneResume(
    "Charge de " + objet.nom,
    restantes +
      " / " +
      objet.charges.nombre +
      " (" +
      nomsPar[objet.charges.par] +
      ") ",
  );
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "bouton-utiliser";
  bouton.textContent = "Utiliser la charge";
  bouton.disabled = restantes <= 0;
  bouton.addEventListener("click", function () {
    utiliserChargeObjet(objet);
  });
  // Le bouton va dans la dernière ligne ajoutée
  resumePreparation.lastElementChild.appendChild(bouton);
}

// Utilise une charge de l'arme ou de l'accessoire
function utiliserChargeObjet(objet) {
  etat.chargesEquipement[objet.id] = (etat.chargesEquipement[objet.id] || 0) + 1;
  ajouterAuJournal("equipement", 0, "Charge utilisée : " + objet.nom + ".");

  // Ex. l'accessoire robuste : retire l'update Plaie Ouverte (si elle est active)
  const idUpdate = objet.charges.retireUpdate;
  let active = false;
  for (const update of etat.updates) {
    if (update.id === idUpdate) {
      active = true;
    }
  }
  if (active) {
    retirerUpdate(idUpdate); // enregistre et affiche aussi
  } else {
    enregistrerEtat();
    afficherEtat();
  }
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

  // Les charges de l'arme et de l'accessoire (ex. retirer Plaie Ouverte, 1 par phase)
  const objetsAvecCharges = [
    trouverParId(armes, etat.equipement.arme),
    trouverParId(accessoires, etat.equipement.accessoire),
  ];
  for (const objet of objetsAvecCharges) {
    if (objet !== null && objet.charges !== null && objet.charges !== undefined) {
      ajouterChargeObjet(objet);
    }
  }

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
