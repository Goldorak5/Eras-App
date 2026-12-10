// =================================== combat-identites.js ===================================
// Les identités de combat : celles choisies à la création + celles données par l'équipement,
// avec leurs charges (« 1 / 1 par tour de combat ») et le bouton « Nouveau tour de combat ».
//
// Flow : afficherIdentitesCombat() → un bloc par identité → boutonsIdentites
//        « Utiliser une charge » → utiliserCharge() → etat.chargesIdentites
//        Les charges reviennent : remettreChargesIdentites([...sortes])
//          (Début du tour, « Nouveau tour de combat », Nouvelle phase)
// Données : data/identite.json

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

// Les compteurs et les boutons des identités qui ont des charges
let boutonsIdentites = [];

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
  boutonsIdentites = [];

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

    // Les charges, seulement si l'identité en a : un compteur et deux boutons
    if (identite.charges !== null) {
      const texte = document.createElement("span");
      texte.className = "detail-valeur";
      bloc.appendChild(texte);

      const boutonUtiliser = document.createElement("button");
      boutonUtiliser.type = "button";
      boutonUtiliser.className = "bouton-utiliser";
      boutonUtiliser.textContent = "Utiliser une charge";
      boutonUtiliser.addEventListener("click", function () {
        utiliserCharge(identite);
      });
      bloc.appendChild(boutonUtiliser);

      const boutonAnnuler = document.createElement("button");
      boutonAnnuler.type = "button";
      boutonAnnuler.className = "bouton-utiliser";
      boutonAnnuler.textContent = "Annuler";
      boutonAnnuler.addEventListener("click", function () {
        annulerCharge(identite);
      });
      bloc.appendChild(boutonAnnuler);

      boutonsIdentites.push({
        identite: identite,
        texte: texte,
        boutonUtiliser: boutonUtiliser,
        boutonAnnuler: boutonAnnuler,
      });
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
  afficherChargesIdentites();
}

// Le nombre de charges qu'il reste à une identité (ex. 1 sur 1)
function chargesRestantes(identite) {
  const utilisees = etat.chargesIdentites[identite.id] || 0;
  return identite.charges.nombre - utilisees;
}

// Met chaque compteur et chaque bouton à jour
function afficherChargesIdentites() {
  if (etat === null) {
    return;
  }
  for (const element of boutonsIdentites) {
    const identite = element.identite;
    const restantes = chargesRestantes(identite);
    element.texte.textContent =
      "Charges : " +
      restantes +
      " / " +
      identite.charges.nombre +
      " (" +
      nomsPar[identite.charges.par] +
      ")";
    element.boutonUtiliser.disabled = restantes <= 0;
    element.boutonAnnuler.hidden = restantes >= identite.charges.nombre;
  }
}

// Utilise une charge de l'identité
function utiliserCharge(identite) {
  if (chargesRestantes(identite) <= 0) {
    return;
  }
  etat.chargesIdentites[identite.id] =
    (etat.chargesIdentites[identite.id] || 0) + 1;
  ajouterAuJournal(
    "identite",
    0,
    "Identité : " +
      identite.nom +
      " (charges restantes : " +
      chargesRestantes(identite) +
      " / " +
      identite.charges.nombre +
      ").",
  );
  enregistrerEtat();
  afficherEtat();
}

// Rend une charge (un clic de trop)
function annulerCharge(identite) {
  const utilisees = etat.chargesIdentites[identite.id] || 0;
  if (utilisees <= 0) {
    return;
  }
  etat.chargesIdentites[identite.id] = utilisees - 1;
  ajouterAuJournal("correction", 0, "Charge rendue : " + identite.nom + ".");
  enregistrerEtat();
  afficherEtat();
}

// Les charges de ces sortes reviennent (ex. ["tourActif"] au début du tour)
function remettreChargesIdentites(sortes) {
  for (const element of boutonsIdentites) {
    if (sortes.includes(element.identite.charges.par)) {
      etat.chargesIdentites[element.identite.id] = 0;
    }
  }
}

// Tout le monde a joué : un nouveau tour de combat commence
function nouveauTourCombat() {
  remettreChargesIdentites(["tourCombat"]);
  ajouterAuJournal("tourCombat", 0, "Nouveau tour de combat.");
  enregistrerEtat();
  afficherEtat();
}

boutonTourCombat.addEventListener("click", nouveauTourCombat);
