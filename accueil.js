// ----------------------------------- Les endroits de la page ---------------------------------

const listePersonnages = document.getElementById("liste-personnages");
const ajouterPersonnage = document.getElementById("ajouter-personnage");

// ----------------------------------- Une carte de personnage ---------------------------------

// Fabrique la carte d'un personnage : un lien vers sa fiche
function fabriquerCartePersonnage(personnage) {
  const carte = document.createElement("a");
  carte.className = "carte";
  carte.href = "personnage.html?id=" + personnage.id;
  carte.textContent = personnage.nom;
  return carte;
}

// ----------------------------------- Montrer les personnages ---------------------------------

function afficherPersonnages() {
  const personnages = lirePersonnages();

  // Aucun personnage : un petit message à la place des cartes
  if (personnages.length === 0) {
    const vide = document.createElement("span");
    vide.className = "detail-competence";
    vide.textContent = "Aucun personnage pour l'instant.";
    listePersonnages.insertBefore(vide, ajouterPersonnage);
    return;
  }

  // Une carte par personnage, toujours placée avant le « + »
  for (const personnage of personnages) {
    listePersonnages.insertBefore(
      fabriquerCartePersonnage(personnage),
      ajouterPersonnage,
    );
  }
}

// ----------------------------------- Le démarrage ---------------------------------

afficherPersonnages();
