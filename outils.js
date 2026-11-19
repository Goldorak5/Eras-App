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
