// 1. On trouve les éléments de la page dont on a besoin
const formulaire = document.querySelector("form");
const courriel = document.getElementById("courriel");
const courrielConfirmation = document.getElementById("courriel-confirmation");
const messageErreur = document.getElementById("message-erreur");
const nomUtilisateur = document.getElementById("nom-utilisateur");

// 2. Quand le joueur appuie sur « Confirmer »...
formulaire.addEventListener("submit", function (evenement) {
  // ...on empêche la page de se recharger
  evenement.preventDefault();

  // 3. On verifie l'adresses, le nom d'utilisateur et on affiche un message d'erreur si elles ne sont pas identiques
  if (nomUtilisateur.value === "") {
    messageErreur.textContent = "Choisir un nom d'utilisateur.";
  } else if (courriel.value === "") {
    messageErreur.textContent = "Entrer une adresse courriel.";
  } else if (courriel.value !== courrielConfirmation.value) {
    messageErreur.textContent =
      "Les deux adresses courriel ne sont pas identiques.";
  } else {
    messageErreur.textContent = "";
    console.log("Tout est bon ! Le compte pourra être créé.");
  }
});
