const formulaire = document.querySelector("form");

// 1. Quand le joueur appuie sur « Se connecter »...
formulaire.addEventListener("submit", function (evenement) {
  // ...on empêche la page de se recharger
  evenement.preventDefault();
  window.location.href = "accueil.html";
});
