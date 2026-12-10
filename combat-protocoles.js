// =================================== combat-protocoles.js ===================================
// Affiche les protocoles du personnage, avec chaque compétence (schéma, dés, bouton « Utiliser »),
// et gère le protocole ACTIF (l'autre est visible mais grisé).
//
// Flow au démarrage (combat.js) : afficherProtocolesCombat()
//   → fabriquerProtocoleCombat() → fabriquerCompetenceCombat() pour chaque compétence
//   → remplirProtocoles() (le menu) → afficherSurchauffes() (combat-majeures.js)
// Changer de protocole : menu → choisirProtocole() ; action mineure → changerProtocole()
// Données : data/protocole.json, data/adn.json, data/niveau.json, data/taille.json

// L'étendue du personnage (remplie quand on lit sa taille)
let etendueCombat = 1;

// Tous les boutons « Utiliser » de la page, avec leur compétence
let boutonsCompetences = [];

// Tous les compteurs d'objectifs des ultimes, avec leur compétence
let compteursObjectifs = [];

// La place de la boîte des dégâts dans chaque compétence (ex. { homicide: div })
const zonesLancer = {};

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

// Le joueur choisit son protocole actif (seulement avant le premier tour)
function choisirProtocole() {
  etat.protocoleActif = choixProtocole.value;
  enregistrerEtat();
  afficherEtat();
}

choixProtocole.addEventListener("change", choisirProtocole);
