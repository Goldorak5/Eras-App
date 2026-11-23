// On trouve les endroits à remplir sur la fiche
const ficheFaction = document.getElementById("fiche-faction");
const ficheRace = document.getElementById("fiche-race");
const ficheNom = document.getElementById("fiche-nom");
const ficheTaille = document.getElementById("fiche-taille");
const fichePoids = document.getElementById("fiche-poids");
const ficheSexe = document.getElementById("fiche-sexe");
const ficheAdn = document.getElementById("fiche-adn");
const ligneOrigine = document.getElementById("ligne-origine");
const ficheOrigine = document.getElementById("fiche-origine");
const ficheValeurs = document.getElementById("fiche-valeurs");
const ficheActions = document.getElementById("fiche-actions");
const ficheIdentitesCombat = document.getElementById("fiche-identites-combat");
const ficheIdentitesScenario = document.getElementById(
  "fiche-identites-scenario",
);
const ficheProtocole = document.getElementById("fiche-protocole");

// ----------------------------------- La faction (avec son sigle) ---------------------------------

async function afficherFaction() {
  // 1. On lit le carnet : quelle faction a été choisie ?
  const idFaction = localStorage.getItem("faction");

  // 2. On va chercher la liste des factions
  const reponse = await fetch("data/faction.json");
  const factions = await reponse.json();

  // 3. On cherche celle qui a le bon id
  for (const faction of factions) {
    if (faction.id === idFaction) {
      ficheFaction.textContent = faction.nom + " (" + faction.sigle + ")";
    }
  }
}

// ----------------------------------- Une fonction pour les autres choix ---------------------------------

// cle : le nom de la note dans le carnet (ex. "race")
// fichier : le fichier JSON où chercher (ex. "data/race.json")
// endroit : l'élément de la page où écrire le nom trouvé
async function afficherChoix(cle, fichier, endroit) {
  // 1. On lit le carnet
  const idChoisi = localStorage.getItem(cle);

  // 2. On va chercher la liste dans le fichier
  const reponse = await fetch(fichier);
  const liste = await reponse.json();

  // 3. On cherche l'élément qui a le bon id, et on écrit son nom
  for (const element of liste) {
    if (element.id === idChoisi) {
      endroit.textContent = element.nom;
    }
  }
}

// ----------------------------------- Le nom ---------------------------------

// Le nom est écrit directement dans le carnet : pas besoin de JSON
const nom = localStorage.getItem("nom");
if (nom !== null) {
  ficheNom.textContent = nom;
}

// ----------------------------------- L'ADN ---------------------------------

async function afficherAdn() {
  // 1. On lit le carnet : l'ADN a-t-il été enregistré ?
  const texteAdn = localStorage.getItem("adn");
  if (texteAdn === null) {
    return;
  }
  const adn = JSON.parse(texteAdn);

  // 2. Tous les points distribués (race, combat, Robustesse ou Vitalité)
  const points = calculerDistribues();

  // 3. Tous les bonus fixes (race, origine, niveau scénaristique)
  const bonus = await calculerBonusTotal();

  // 4. On va chercher les branches (noms et couleurs)
  const reponse = await fetch("data/adn.json");
  const branches = await reponse.json();

  // 5. On efface « À lancer »
  ficheAdn.textContent = "";

  // 6. Une ligne par branche
  for (const branche of branches) {
    // Les 3 catégories (0 si la branche n'a rien)
    const des = adn[branche.id];
    const distribues = points[branche.id] || 0;
    const bonusBranche = bonus[branche.id] || 0;
    const total = des + distribues + bonusBranche;

    // Le bloc : la ligne, puis le détail en dessous
    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    const ligne = document.createElement("div");
    ligne.className = "branche-fiche";

    const boule = document.createElement("span");
    boule.className = "boule";
    boule.style.backgroundColor = branche.couleur;

    const nomBranche = document.createElement("span");
    nomBranche.textContent = branche.nom;

    const chiffre = document.createElement("strong");
    chiffre.textContent = total;

    const mod = document.createElement("span");
    mod.className = "mod-adn";
    mod.textContent = "Mod. " + Math.floor(total / 10);

    const detail = document.createElement("span");
    detail.className = "detail-adn";
    detail.textContent =
      "Dés " +
      des +
      " · Distribués +" +
      distribues +
      " · Bonus +" +
      bonusBranche;

    ligne.appendChild(boule);
    ligne.appendChild(nomBranche);
    ligne.appendChild(chiffre);
    ligne.appendChild(mod);
    bloc.appendChild(ligne);
    bloc.appendChild(detail);
    ficheAdn.appendChild(bloc);
  }
}

// ----------------------------------- L'origine de la race ---------------------------------

async function afficherOrigine() {
  // 1. On lit le carnet : une origine a-t-elle été enregistrée ?
  const texteOrigine = localStorage.getItem("origine");
  if (texteOrigine === null) {
    return;
  }
  const origine = JSON.parse(texteOrigine);

  // 2. On cherche la race choisie, pour connaître son fichier d'origines
  const idRace = localStorage.getItem("race");
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  let raceChoisie = null;
  for (const race of races) {
    if (race.id === idRace) {
      raceChoisie = race;
    }
  }
  if (raceChoisie === null || raceChoisie.origines === null) {
    return;
  }

  // 3. On va chercher les groupes de cette race, et les branches d'ADN
  const reponseOrigines = await fetch(raceChoisie.origines);
  const groupes = await reponseOrigines.json();
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();

  // 4. Pour chaque groupe, on trouve l'option choisie et on l'affiche
  for (const groupe of groupes) {
    for (const option of groupe.options) {
      if (origine[groupe.id] === option.id) {
        const choix = document.createElement("div");
        choix.className = "origine-fiche";

        const nom = document.createElement("strong");
        nom.textContent = groupe.nom + " : " + option.nom;

        const bonus = document.createElement("span");
        bonus.className = "bonus";
        bonus.textContent = decrireOption(option, branches);

        choix.appendChild(nom);
        choix.appendChild(bonus);
        ficheOrigine.appendChild(choix);
      }
    }
  }

  // 5. On montre la ligne de l'origine
  ligneOrigine.hidden = false;
}
// ----------------------------------- Les valeurs calculées ---------------------------------

// Rapporte l'élément choisi dans un fichier (ex. la catégorie de poids),
// ou un sac vide s'il n'y a pas encore de choix
// cle : la clé du carnet (ex. "poids")
// fichier : le fichier JSON où chercher (ex. "data/poids.json")
async function trouverChoix(cle, fichier) {
  const idChoisi = localStorage.getItem(cle);
  const reponse = await fetch(fichier);
  const liste = await reponse.json();

  for (const element of liste) {
    if (element.id === idChoisi) {
      return element;
    }
  }
  return {};
}

async function afficherValeurs() {
  // 1. Le total de l'ADN (sans ADN, on ne peut rien calculer)
  const adnTotal = await calculerAdnTotal();
  if (adnTotal === null) {
    return;
  }

  // 2. La catégorie de poids et la taille choisies
  const poids = await trouverChoix("poids", "data/poids.json");
  const taille = await trouverChoix("taille", "data/taille.json");

  // 3. Les recettes des valeurs
  const reponse = await fetch("data/valeur.json");
  const valeurs = await reponse.json();

  // 4. On efface « À calculer »
  ficheValeurs.textContent = "";

  // 5. Un bloc par valeur : le nom et le résultat, puis la description
  for (const valeur of valeurs) {
    const resultat = calculerValeur(valeur, adnTotal, poids, taille);

    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    const ligne = document.createElement("div");
    ligne.className = "branche-fiche";

    const nomValeur = document.createElement("span");
    nomValeur.textContent = valeur.nom;

    const chiffre = document.createElement("strong");
    if (resultat === null) {
      chiffre.textContent = "Aucune";
    } else {
      chiffre.textContent = resultat;
    }

    const description = document.createElement("span");
    description.className = "detail-valeur";
    description.textContent = valeur.description;

    ligne.appendChild(nomValeur);
    ligne.appendChild(chiffre);
    bloc.appendChild(ligne);
    bloc.appendChild(description);
    ficheValeurs.appendChild(bloc);
  }
}
// ----------------------------------- Les actions de branche ---------------------------------

// Fabrique le bloc d'une action et le rapporte
// sorte : "Action mineure" ou "Action rapide"
// action : l'action dans adn.json (ex. branche.actionRapide)
// branche : la branche d'où vient l'action (pour la couleur)
function fabriquerAction(sorte, action, branche) {
  const bloc = document.createElement("div");
  bloc.className = "branche-bloc";

  // La ligne : la boule, la sorte d'action, puis son nom à droite
  const ligne = document.createElement("div");
  ligne.className = "branche-fiche";

  const boule = document.createElement("span");
  boule.className = "boule";
  boule.style.backgroundColor = branche.couleur;

  const texteSorte = document.createElement("span");
  texteSorte.textContent = sorte;

  const nom = document.createElement("strong");
  nom.textContent = action.nom;

  ligne.appendChild(boule);
  ligne.appendChild(texteSorte);
  ligne.appendChild(nom);
  bloc.appendChild(ligne);

  // La description (ou « Description à venir. »)
  const description = document.createElement("span");
  description.className = "detail-valeur";
  description.textContent = action.description || "Description à venir.";
  bloc.appendChild(description);

  // La condition d'activation, seulement si l'action en a une (les rapides)
  if (action.activation !== undefined) {
    const activation = document.createElement("span");
    activation.className = "detail-valeur";
    activation.textContent =
      "Activation : " + (action.activation || "à venir.");
    bloc.appendChild(activation);
  }

  return bloc;
}

async function afficherActions() {
  // 1. Le total de l'ADN (sans ADN, pas d'actions)
  const adnTotal = await calculerAdnTotal();
  if (adnTotal === null) {
    return;
  }

  // 2. Les branches, avec leurs actions
  const reponse = await fetch("data/adn.json");
  const branches = await reponse.json();

  // 3. On cherche le plus haut total
  let plusHaut = 0;
  for (const branche of branches) {
    if (adnTotal[branche.id] > plusHaut) {
      plusHaut = adnTotal[branche.id];
    }
  }

  // 4. On efface « À calculer »
  ficheActions.textContent = "";

  // 5. Chaque branche qui a ce plus haut total donne ses deux actions
  for (const branche of branches) {
    if (adnTotal[branche.id] === plusHaut) {
      ficheActions.appendChild(
        fabriquerAction("Action mineure", branche.actionMineure, branche),
      );
      ficheActions.appendChild(
        fabriquerAction("Action rapide", branche.actionRapide, branche),
      );
    }
  }
}

// ----------------------------------- Les identités ---------------------------------

async function afficherIdentites() {
  // 1. On lit le carnet : des identités ont-elles été choisies ?
  const texteIdentites = localStorage.getItem("identites");
  if (texteIdentites === null) {
    return;
  }
  const choisies = JSON.parse(texteIdentites);

  // 2. On va chercher la liste complète des identités
  const reponse = await fetch("data/identite.json");
  const identites = await reponse.json();

  // 3. On efface les deux « À choisir »
  ficheIdentitesCombat.textContent = "";
  ficheIdentitesScenario.textContent = "";

  // 4. Un bloc par identité choisie, dans la bonne ligne
  for (const identite of identites) {
    if (choisies.includes(identite.id) === false) {
      continue;
    }

    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    const nom = document.createElement("span");
    nom.className = "branche-fiche";
    nom.textContent = identite.nom;

    const description = document.createElement("span");
    description.className = "detail-valeur";
    description.textContent = identite.description;

    bloc.appendChild(nom);
    bloc.appendChild(description);

    if (identite.type === "combat") {
      ficheIdentitesCombat.appendChild(bloc);
    } else {
      ficheIdentitesScenario.appendChild(bloc);
    }
  }
}

// ----------------------------------- Le protocole ---------------------------------

async function afficherProtocole() {
  // 1. On lit le carnet : un protocole a-t-il été enregistré ?
  const texteProtocole = localStorage.getItem("protocole");
  if (texteProtocole === null) {
    return;
  }
  const enregistre = JSON.parse(texteProtocole);

  // 2. On va chercher toutes les familles
  const reponse = await fetch("data/protocole.json");
  const familles = await reponse.json();

  // 3. On efface texte par défaut « À choisir »
  ficheProtocole.textContent = "";

  // 4. On cherche la famille enregistrée
  for (const famille of familles) {
    if (famille.id !== enregistre.famille) {
      continue;
    }

    const nomFamille = document.createElement("span");
    nomFamille.className = "detail-valeur";
    nomFamille.textContent = famille.nom;
    ficheProtocole.appendChild(nomFamille);

    // 5. Pour chaque protocole choisi (ceux qui ont un tiroir de points)
    for (const protocole of famille.protocoles) {
      const points = enregistre.points[protocole.id];
      if (points === undefined) {
        continue;
      }

      const bloc = document.createElement("div");
      bloc.className = "branche-bloc";

      const nomProtocole = document.createElement("span");
      nomProtocole.className = "branche-fiche";
      nomProtocole.textContent = protocole.nom;
      bloc.appendChild(nomProtocole);

      const passif = document.createElement("span");
      passif.className = "detail-valeur";
      passif.textContent = "Passif : " + protocole.passif;
      bloc.appendChild(passif);

      // 6. Une ligne par compétence, avec son NDC (« — » si 0)
      for (const competence of protocole.competences) {
        const ndc = points[competence.id] || 0;

        const ligne = document.createElement("div");
        ligne.className = "branche-fiche";

        const nomCompetence = document.createElement("span");
        nomCompetence.textContent = competence.nom;

        const niveau = document.createElement("strong");
        if (ndc === 0) {
          niveau.textContent = "—";
        } else {
          niveau.textContent = "NDC " + ndc;
        }

        ligne.appendChild(nomCompetence);
        ligne.appendChild(niveau);
        bloc.appendChild(ligne);
      }

      ficheProtocole.appendChild(bloc);
    }
  }
}

// ----------------------------------- Terminer le personnage ---------------------------------

const boutonTerminer = document.getElementById("bouton-terminer");
const messageErreur = document.getElementById("message-erreur");

// Les étapes que tout personnage doit avoir faites
// cle : la clé du carnet (localStorage)
// etape : ce qu'on écrit au joueur s'il manque cette étape
const etapesObligatoires = [
  { cle: "faction", etape: "la faction" },
  { cle: "race", etape: "la race" },
  { cle: "nom", etape: "le nom" },
  { cle: "taille", etape: "la taille" },
  { cle: "poids", etape: "la catégorie de poids" },
  { cle: "sexe", etape: "le sexe" },
  { cle: "niveauCombat", etape: "le niveau de combat" },
  { cle: "niveauScenario", etape: "le niveau scénaristique" },
  { cle: "adn", etape: "l'ADN" },
  { cle: "pointsCombat", etape: "les points de combat (page de l'ADN)" },
  {
    cle: "pointsRobVit",
    etape: "les points de Robustesse ou Vitalité (page de l'ADN)",
  },
  { cle: "identites", etape: "les identités" },
];
// Toutes les clés du carnet qui forment un personnage, rangées selon ce qu'elles contiennent
// Un simple texte (un id ou un nom)
const clesTexte = ["faction", "race", "nom", "taille", "poids", "sexe"];
// Un nombre
const clesNombre = ["niveauCombat", "niveauScenario"];
// Un objet ou une liste écrits en JSON
const clesJson = [
  "origine",
  "adn",
  "pointsRace",
  "pointsCombat",
  "pointsRobVit",
  "identites",
  "protocole",
];

// Les clés de travail, utiles seulement pendant la création
const clesTravail = ["adnResultats"];

// Rassemble tout le carnet de création dans un seul objet
function rassemblerPersonnage() {
  // Un numéro unique : le nombre de millisecondes depuis 1970
  const personnage = { id: Date.now() };

  for (const cle of clesTexte) {
    personnage[cle] = localStorage.getItem(cle);
  }
  for (const cle of clesNombre) {
    personnage[cle] = Number(localStorage.getItem(cle));
  }
  for (const cle of clesJson) {
    const texte = localStorage.getItem(cle);
    if (texte === null) {
      personnage[cle] = null; // ex. pas d'origine pour un Humain
    } else {
      personnage[cle] = JSON.parse(texte);
    }
  }
  return personnage;
}

// Ajoute le personnage à la liste "personnages" du carnet
function enregistrerPersonnage(personnage) {
  // La liste déjà enregistrée, ou une liste vide la première fois
  let personnages = [];
  const texteListe = localStorage.getItem("personnages");
  if (texteListe !== null) {
    personnages = JSON.parse(texteListe);
  }

  personnages.push(personnage);
  localStorage.setItem("personnages", JSON.stringify(personnages));
}

// Efface les clés de création, pour commencer le prochain personnage à neuf
function viderCreation() {
  const toutesLesCles = clesTexte.concat(clesNombre, clesJson, clesTravail);
  for (const cle of toutesLesCles) {
    localStorage.removeItem(cle);
  }
}

// Rapporte la liste des étapes pas encore faites (vide si tout est fait)
async function trouverEtapesManquantes() {
  const manquantes = [];

  // 1. Les étapes obligatoires pour tout le monde
  for (const etape of etapesObligatoires) {
    if (localStorage.getItem(etape.cle) === null) {
      manquantes.push(etape.etape);
    }
  }

  // 2. Les étapes qui dépendent de la race (seulement si une race est choisie)
  const idRace = localStorage.getItem("race");
  if (idRace !== null) {
    // 2a. L'origine et les points de race, selon race.json
    const reponseRace = await fetch("data/race.json");
    const races = await reponseRace.json();
    for (const race of races) {
      if (race.id === idRace) {
        if (
          race.origines !== null &&
          localStorage.getItem("origine") === null
        ) {
          manquantes.push("l'origine");
        }
        if (
          race.adnADistribuer > 0 &&
          localStorage.getItem("pointsRace") === null
        ) {
          manquantes.push("les points de race (page de l'ADN)");
        }
      }
    }

    // 2b. Le protocole, s'il existe au moins une famille permise à cette race
    const reponseProtocole = await fetch("data/protocole.json");
    const familles = await reponseProtocole.json();
    let famillesPermises = 0;
    for (const famille of familles) {
      if (famille.interditA.includes(idRace) === false) {
        famillesPermises++;
      }
    }
    if (famillesPermises > 0 && localStorage.getItem("protocole") === null) {
      manquantes.push("le protocole");
    }
  }

  return manquantes;
}

boutonTerminer.addEventListener("click", async function () {
  // 1. Il manque des étapes : on les nomme et on s'arrête
  const manquantes = await trouverEtapesManquantes();
  if (manquantes.length > 0) {
    messageErreur.textContent =
      "Terminer d'abord : " + manquantes.join(", ") + ".";
    return;
  }

  // 2. Tout est fait : on demande confirmation
  const accepte = confirm(
    "Terminer le personnage ?\n\n" +
      "Une fois terminé, il sera enregistré et ne pourra plus être modifié.",
  );
  if (accepte === false) {
    return;
  }

  // 3. Le joueur a dit OK : on enregistre le personnage
  const personnage = rassemblerPersonnage();
  enregistrerPersonnage(personnage);

  // 4. On vide le carnet de création et on retourne à l'accueil
  viderCreation();
  window.location.href = "accueil.html";
});

// ----------------------------------- On remplit la fiche ---------------------------------

afficherFaction();
afficherValeurs();
afficherChoix("race", "data/race.json", ficheRace);
afficherOrigine();
afficherChoix("taille", "data/taille.json", ficheTaille);
afficherChoix("poids", "data/poids.json", fichePoids);
afficherChoix("sexe", "data/sexe.json", ficheSexe);
afficherAdn();
afficherProtocole();
afficherActions();
afficherIdentites();
