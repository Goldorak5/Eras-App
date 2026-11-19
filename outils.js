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
