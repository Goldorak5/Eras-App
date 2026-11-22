// On lit la partie de l'adresse après le « ? » (ex. ?id=assassin)
const parametres = new URLSearchParams(window.location.search);
const idProtocole = parametres.get("id");

// La plus haute difficulté de l'échelle (pour dessiner ●○○)
const difficulteMax = 3;

// On trouve les endroits de la page à remplir
const protocoleNom = document.getElementById("protocole-nom");
const protocoleFamille = document.getElementById("protocole-famille");
const protocoleRole = document.getElementById("protocole-role");
const protocoleArme = document.getElementById("protocole-arme");
const protocoleDescription = document.getElementById("protocole-description");
const protocolePassif = document.getElementById("protocole-passif");

// Remplit la page avec le protocole demandé
async function afficherProtocole() {
  // 1. On lit toutes les familles
  const reponse = await fetch("data/protocole.json");
  const familles = await reponse.json();

  // 2. On cherche le protocole dans chaque famille (deux boucles)
  for (const famille of familles) {
    for (const protocole of famille.protocoles) {
      if (protocole.id === idProtocole) {
        protocoleNom.textContent = protocole.nom;
        protocoleFamille.textContent = famille.nom;

        // Le rôle, puis la difficulté en points (ex. ●○○)
        if (protocole.difficulte === null) {
          protocoleRole.textContent = protocole.role + " · Difficulté à venir";
        } else {
          protocoleRole.textContent =
            protocole.role +
            " · Difficulté : " +
            "●".repeat(protocole.difficulte) +
            "○".repeat(difficulteMax - protocole.difficulte);
        }

        protocoleArme.textContent = protocole.arme;
        protocoleDescription.textContent = protocole.description;
        protocolePassif.textContent = protocole.passif;
      }
    }
  }
}

// On lance la fonction
afficherProtocole();
