// Les endroits de la page
const messageIntrouvable = document.getElementById("message-introuvable");
const fichePersonnage = document.getElementById("fiche-personnage");
const boutonModifier = document.getElementById("bouton-modifier");
const boutonSupprimer = document.getElementById("bouton-supprimer");

// On cherche le personnage de l'adresse (ex. personnage.html?id=1763...)
const trouve = choisirPersonnageDeLAdresse();

// Introuvable : on le dit et on cache tout. Sinon : on remplit la page.
if (trouve === false) {
  messageIntrouvable.textContent = "Personnage introuvable.";
  fichePersonnage.hidden = true;
  boutonModifier.hidden = true;
  boutonSupprimer.hidden = true;
} else {
  remplirBascule();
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
  for (const personnage of lirePersonnages()) {
    if (personnage.id !== personnageAffiche.id) {
      gardes.push(personnage);
    }
  }

  // 3. On enregistre la nouvelle liste, puis on retourne à l'accueil
  localStorage.setItem("personnages", JSON.stringify(gardes));
  // On efface aussi son combat en cours
  localStorage.removeItem("combat-" + personnageAffiche.id);
  localStorage.removeItem("journal-" + personnageAffiche.id);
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
