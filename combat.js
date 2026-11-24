// Les endroits de la page
const combatNom = document.getElementById("combat-nom");
const messageIntrouvable = document.getElementById("message-introuvable");
const ficheCombat = document.getElementById("fiche-combat");
const combatValeurs = document.getElementById("combat-valeurs");
const combatActions = document.getElementById("combat-actions");

// On cherche le personnage de l'adresse (ex. combat.html?id=1763...)
if (choisirPersonnageDeLAdresse() === false) {
  messageIntrouvable.textContent = "Personnage introuvable.";
  ficheCombat.hidden = true;
} else {
  remplirBascule();
  combatNom.textContent = personnageAffiche.nom;
  afficherValeurs(combatValeurs, false);
  afficherActions(combatActions);
}
