// Les endroits de la page
const combatNom = document.getElementById("combat-nom");
const messageIntrouvable = document.getElementById("message-introuvable");

// On cherche le personnage de l'adresse (ex. combat.html?id=1763...)
if (choisirPersonnageDeLAdresse() === false) {
  messageIntrouvable.textContent = "Personnage introuvable.";
} else {
  remplirBascule();
  combatNom.textContent = personnageAffiche.nom;
}
