// =================================== combat.js ===================================
// Le DÉMARRAGE de la fiche de combat. Chargé EN DERNIER : toutes les fonctions
// des fichiers combat-*.js existent déjà quand ce code s'exécute.
//
// Ordre de chargement (dans combat.html) :
//   outils.js → combat-elements.js → combat-journal.js → combat-etat.js → combat-degats.js
//   → combat-updates.js → combat-tour.js → combat-protocoles.js → combat-majeures.js
//   → combat-lancer.js → combat-identites.js → combat-mineures.js → combat-consommables.js
//   → combat-equipement.js → combat-rapides.js → combat.js
//
// Règle : un `addEventListener("click", maFonction)` doit être dans le même fichier que
// maFonction (ou plus loin), parce que la ligne s'exécute dès que le fichier est lu.

// On cherche le personnage de l'adresse (ex. combat.html?id=1763...)
if (choisirPersonnageDeLAdresse() === false) {
  messageIntrouvable.textContent = "Personnage introuvable.";
  ficheCombat.hidden = true;
  etatCombat.hidden = true;
  boiteJournal.hidden = true;
  boiteTour.hidden = true;
  boiteUpdates.hidden = true;
  boiteVie.hidden = true;
  boitePreparation.hidden = true;
} else {
  remplirBascule();
  combatNom.textContent = personnageAffiche.nom;
  demarrerEtat();
  chargerJournal();
  chargerTypesDegat();
  afficherValeurs(combatValeurs, false, [
    "armure",
    "vitalite",
    "pm",
    "jdc",
    "dura",
  ]);
  chargerActionsMineures();
  afficherIdentitesCombat();
  afficherProtocolesCombat();
  chargerActionsTour();
  chargerUpdates();
  chargerReglesTour();
  chargerEquipement();
  afficherRapides();
}
