// Les endroits de la page
const combatNom = document.getElementById("combat-nom");
const messageIntrouvable = document.getElementById("message-introuvable");
const ficheCombat = document.getElementById("fiche-combat");
const combatValeurs = document.getElementById("combat-valeurs");
const combatActions = document.getElementById("combat-actions");
const boutonMineures = document.getElementById("bouton-mineures");
const listeMineures = document.getElementById("liste-mineures");

// ----------------------------------- Les actions mineures générales ---------------------------------

// Fabrique un bloc par action mineure (nom, coût, résumé)
async function chargerActionsMineures() {
  const reponse = await fetch("data/action-mineure.json");
  const actions = await reponse.json();

  for (const action of actions) {
    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    // La ligne : le nom à gauche, le coût à droite
    const ligne = document.createElement("div");
    ligne.className = "branche-fiche";

    const nom = document.createElement("span");
    nom.textContent = action.nom;

    const cout = document.createElement("strong");
    if (action.cout === 1) {
      cout.textContent = "1 mineure";
    } else {
      cout.textContent = action.cout + " mineures";
    }

    // Le résumé en dessous
    const resume = document.createElement("span");
    resume.className = "detail-valeur";
    resume.textContent = action.resume;

    ligne.appendChild(nom);
    ligne.appendChild(cout);
    bloc.appendChild(ligne);
    bloc.appendChild(resume);
    listeMineures.appendChild(bloc);
  }
}

// Le bouton ouvre la liste, ou la referme
boutonMineures.addEventListener("click", function () {
  listeMineures.hidden = !listeMineures.hidden;

  if (listeMineures.hidden) {
    boutonMineures.textContent = "Montrer les actions mineures";
  } else {
    boutonMineures.textContent = "Cacher les actions mineures";
  }
});

// On cherche le personnage de l'adresse (ex. combat.html?id=1763...)
if (choisirPersonnageDeLAdresse() === false) {
  messageIntrouvable.textContent = "Personnage introuvable.";
  ficheCombat.hidden = true;
} else {
  remplirBascule();
  combatNom.textContent = personnageAffiche.nom;
  afficherValeurs(combatValeurs, false);
  afficherActions(combatActions);
  chargerActionsMineures();
}
