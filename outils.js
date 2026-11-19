// ----------------------------------- Outils partagés par plusieurs pages ---------------------------------

// Rapporte ce que donne une option d'origine (ex. « +3 Dextérité, +3 Vitesse »)
// option : l'option à décrire
// branches : la liste des branches d'ADN (lue dans adn.json)
function decrireOption(option, branches) {
  const parties = [];

  // 1. Les bonus d'ADN, dans l'ordre des branches
  for (const branche of branches) {
    const points = option.bonusAdn[branche.id];
    if (points !== undefined) {
      parties.push("+" + points + " " + branche.nom);
    }
  }

  // 2. Les identités données
  for (const identite of option.identitesDonnees) {
    parties.push("Identité : " + identite);
  }

  // 3. Les points de profession
  for (const idProfession in option.pointsProfession) {
    const points = option.pointsProfession[idProfession];
    parties.push("+" + points + " point de profession : " + idProfession);
  }

  // 4. Rien du tout ? (ex. les dieux, en attendant les règles)
  if (parties.length === 0) {
    return "Bonus à venir.";
  }

  return parties.join(", ");
}

// ----------------------------------- Le total des bonus fixes ---------------------------------

// Ajoute les points d'un petit bonus dans le grand total
// total : l'objet qui ramasse tout (ex. { dexterite: 2 })
// bonusAAjouter : le bonus à ajouter (ex. { dexterite: 2, vitesse: 1 })
function ajouterBonus(total, bonusAAjouter) {
  for (const idBranche in bonusAAjouter) {
    // Si cette branche n'a encore rien dans le total, elle commence à 0
    if (total[idBranche] === undefined) {
      total[idBranche] = 0;
    }
    total[idBranche] = total[idBranche] + bonusAAjouter[idBranche];
  }
}

// Rapporte le total des bonus fixes de la race et de l'origine choisies
// (ex. { dexterite: 4, vitalite: 3, logique: 1, precision: 1 })
async function calculerBonusRace() {
  const bonus = {};

  // 1. On cherche la race choisie
  const idRace = localStorage.getItem("race");
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  let raceChoisie = null;
  for (const race of races) {
    if (race.id === idRace) {
      raceChoisie = race;
    }
  }
  if (raceChoisie === null) {
    return bonus;
  }

  // 2. Le bonus de la race elle-même (ex. +3 Vitesse pour le Lunestrien)
  ajouterBonus(bonus, raceChoisie.bonusAdn);

  // 3. Pas d'origine pour cette race, ou pas encore choisie : on s'arrête là
  const texteOrigine = localStorage.getItem("origine");
  if (raceChoisie.origines === null || texteOrigine === null) {
    return bonus;
  }
  const origine = JSON.parse(texteOrigine);

  // 4. Le bonus de chaque option choisie dans l'origine
  const reponseOrigines = await fetch(raceChoisie.origines);
  const groupes = await reponseOrigines.json();

  for (const groupe of groupes) {
    for (const option of groupe.options) {
      if (origine[groupe.id] === option.id) {
        ajouterBonus(bonus, option.bonusAdn);
      }
    }
  }

  return bonus;
}

// ----------------------------------- Le total de l'ADN ---------------------------------

// Rapporte le total de chaque branche : dés + points distribués + bonus
// (ex. { force: 26, dexterite: 18, ... }), ou null si l'ADN n'est pas encore lancé
async function calculerAdnTotal() {
  // 1. Les dés
  const texteAdn = localStorage.getItem("adn");
  if (texteAdn === null) {
    return null;
  }
  const adn = JSON.parse(texteAdn);

  // 2. Les points distribués (ou un sac vide)
  const textePoints = localStorage.getItem("pointsRace");
  let pointsRace = {};
  if (textePoints !== null) {
    pointsRace = JSON.parse(textePoints);
  }

  // 3. Les bonus fixes
  const bonus = await calculerBonusRace();

  // 4. On additionne, branche par branche
  const total = {};
  for (const idBranche in adn) {
    const des = adn[idBranche];
    const distribues = pointsRace[idBranche] || 0;
    const bonusBranche = bonus[idBranche] || 0;
    total[idBranche] = des + distribues + bonusBranche;
  }
  return total;
}

// ----------------------------------- Le calcul d'une valeur ---------------------------------

// Suit la recette d'une valeur de valeur.json et rapporte le résultat
// valeur : une valeur de valeur.json (ex. l'Armure)
// adnTotal : le total de chaque branche (ex. { robustesse: 22, ... })
// poids : la catégorie de poids choisie (de poids.json), ou {} si aucune
// taille : la taille choisie (de taille.json), ou {} si aucune
// Rapporte un nombre, ou null s'il manque quelque chose
function calculerValeur(valeur, adnTotal, poids, taille) {
  let resultat = 0;

  for (const terme of valeur.calcul) {
    // 1. On trouve le nombre de ce terme, selon sa source
    let nombre = null;
    if (terme.source === "adn") {
      nombre = adnTotal[terme.branche];
    }
    if (terme.source === "mod") {
      nombre = Math.floor(adnTotal[terme.branche] / 10);
    }
    if (terme.source === "poids") {
      nombre = poids[terme.etiquette];
    }
    if (terme.source === "taille") {
      nombre = taille[terme.etiquette];
    }

    // 2. Il manque ce nombre (ex. l'acrobatie du Titanesque) : pas de résultat
    if (nombre === null || nombre === undefined) {
      return null;
    }

    // 3. On l'ajoute, multiplié si la recette le demande (sinon × 1)
    resultat = resultat + nombre * (terme.fois || 1);
  }

  return resultat;
}
