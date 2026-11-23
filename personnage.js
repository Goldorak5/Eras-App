// On lit la partie de l'adresse après le « ? »
const parametres = new URLSearchParams(window.location.search);

// L'id du personnage, transformé en nombre (l'adresse ne contient que du texte)
const idPersonnage = Number(parametres.get("id"));

// Les endroits de la page
const messageIntrouvable = document.getElementById("message-introuvable");
const fichePersonnage = document.getElementById("fiche-personnage");
const boutonModifier = document.getElementById("bouton-modifier");
const boutonSupprimer = document.getElementById("bouton-supprimer");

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
  boutonModifier.hidden = true;
  messageIntrouvable.textContent = "Personnage introuvable.";
  fichePersonnage.hidden = true;
  boutonSupprimer.hidden = true;
} else {
  afficherFiche();
}

// ----------------------------------- Supprimer le personnage ---------------------------------

boutonSupprimer.addEventListener("click", function () {
  // 1. On demande confirmation (impossible à annuler)
  const accepte = confirm(
    "Supprimer " +
      personnageAffiche.nom +
      " ?\n\n" +
      "Cette action est impossible à annuler.",
  );
  if (accepte === false) {
    return;
  }

  // 2. On garde tous les personnages, sauf celui-ci
  const gardes = [];
  for (const personnage of personnages) {
    if (personnage.id !== idPersonnage) {
      gardes.push(personnage);
    }
  }

  // 3. On enregistre la nouvelle liste, puis on retourne à l'accueil
  localStorage.setItem("personnages", JSON.stringify(gardes));
  window.location.href = "accueil.html";
});

// ----------------------------------- Modifier le personnage ---------------------------------

boutonModifier.addEventListener("click", function () {
  // 1. Une création est déjà en cours : on prévient qu'elle sera effacée
  if (creationEnCours()) {
    const remplacer = confirm(
      "Une création de personnage est déjà en cours.\n\n" +
        "Elle sera effacée pour modifier " +
        personnageAffiche.nom +
        ". Continuer ?",
    );
    if (remplacer === false) {
      return;
    }
  }

  // 2. On vide le carnet, puis on y remet ce personnage
  viderCreation();
  copierDansCarnet(personnageAffiche);

  // 3. On va à la fiche de création, où tous les liens « Modifier » existent
  window.location.href = "fiche.html";
});
