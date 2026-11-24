// Les endroits de la page
const combatNom = document.getElementById("combat-nom");
const messageIntrouvable = document.getElementById("message-introuvable");
const ficheCombat = document.getElementById("fiche-combat");
const combatValeurs = document.getElementById("combat-valeurs");
const combatActions = document.getElementById("combat-actions");
const boutonMineures = document.getElementById("bouton-mineures");
const listeMineures = document.getElementById("liste-mineures");
const combatIdentites = document.getElementById("combat-identites");

// ----------------------------------- Les identités de combat ---------------------------------

// Affiche seulement les identités de combat choisies, avec leurs charges
async function afficherIdentitesCombat() {
  // 1. Les identités choisies (une liste d'id)
  const texteIdentites = lireDonnee("identites");
  if (texteIdentites === null) {
    return;
  }
  const choisies = JSON.parse(texteIdentites);

  // 2. La liste complète des identités
  const reponse = await fetch("data/identite.json");
  const identites = await reponse.json();

  // 3. On efface « Aucune »
  combatIdentites.textContent = "";

  // 4. Un bloc par identité de combat choisie
  for (const identite of identites) {
    if (choisies.includes(identite.id) === false) {
      continue;
    }
    if (identite.type !== "combat") {
      continue;
    }

    const bloc = document.createElement("div");
    bloc.className = "branche-bloc";

    const nom = document.createElement("span");
    nom.className = "branche-fiche";
    nom.textContent = identite.nom;
    bloc.appendChild(nom);

    // Les charges, seulement si l'identité en a (ex. « 2 par phase de combat »)
    if (identite.charges !== null) {
      const charges = document.createElement("span");
      charges.className = "detail-valeur";
      charges.textContent =
        identite.charges.nombre + " " + nomsPar[identite.charges.par];
      bloc.appendChild(charges);
    }

    const description = document.createElement("span");
    description.className = "detail-valeur";
    description.textContent = identite.description;
    bloc.appendChild(description);

    combatIdentites.appendChild(bloc);
  }
}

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
  afficherIdentitesCombat();
}
