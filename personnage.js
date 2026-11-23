// On lit la partie de l'adresse après le « ? »
const parametres = new URLSearchParams(window.location.search);

// L'id du personnage, transformé en nombre (l'adresse ne contient que du texte)
const idPersonnage = Number(parametres.get("id"));

// Les endroits de la page
const messageIntrouvable = document.getElementById("message-introuvable");
const fichePersonnage = document.getElementById("fiche-personnage");

// On cherche le personnage dans la liste enregistrée
const personnages = lirePersonnages();
for (const personnage of personnages) {
  if (personnage.id === idPersonnage) {
    // Toutes les fonctions d'affichage liront maintenant ce personnage
    personnageAffiche = personnage;
  }
}

// Introuvable : on le dit et on cache la fiche. Sinon : on la remplit.
if (personnageAffiche === null) {
  messageIntrouvable.textContent = "Personnage introuvable.";
  fichePersonnage.hidden = true;
} else {
  afficherFiche();
}
