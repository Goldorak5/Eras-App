// =================================== combat-updates.js ===================================
// Les updates actives (bénéfique, incapacitant, malicieux, mobilité) et leurs compteurs.
// Tiroir fermé : une petite ligne avec les pastilles de couleur.
//
// Flow : « Ajouter » → ajouterUpdate() → etat.updates → enregistrerEtat → afficherEtat
//          → afficherUpdates() → fabriquerCarteUpdate() pour chacune → afficherResumeUpdates()
// Données : data/update.json

// Toutes les updates de update.json (remplies par chargerUpdates)
let toutesUpdates = [];

// Les noms affichés des 4 catégories
const nomsCategories = {
  benefique: "Bénéfique",
  incapacitant: "Incapacitant",
  malicieux: "Malicieux",
  mobilite: "Mobilité",
};

// Lit update.json et remplit la liste déroulante
async function chargerUpdates() {
  const reponse = await fetch("data/update.json");
  toutesUpdates = await reponse.json();
  // On range les updates par ordre alphabétique de leur nom
  toutesUpdates.sort(function (a, b) {
    return a.nom.localeCompare(b.nom, "fr");
  });

  for (const update of toutesUpdates) {
    const choix = document.createElement("option");
    choix.value = update.id;
    choix.textContent =
      update.nom + " (" + nomsCategories[update.categorie] + ")";
    updateChoix.appendChild(choix);
  }

  afficherUpdates();
}

// Rapporte l'update de update.json qui a cet id (null si elle n'existe pas)
function trouverUpdate(id) {
  for (const update of toutesUpdates) {
    if (update.id === id) {
      return update;
    }
  }
  return null;
}

// Ajoute l'update choisie ; déjà active : son compteur recommence
function ajouterUpdate() {
  const update = trouverUpdate(updateChoix.value);

  // Le compteur de départ (null si l'update n'en a pas)
  let compteur = null;
  if (update.compteur !== null) {
    compteur = update.compteur.nombre;
  }

  // Déjà active ? On recommence son compteur (elle ne s'empile pas)
  let dejaActive = false;
  for (const active of etat.updates) {
    if (active.id === update.id) {
      active.compteur = compteur;
      dejaActive = true;
    }
  }
  if (dejaActive === false) {
    etat.updates.push({ id: update.id, compteur: compteur });
  }

  let texte = "Update reçue : " + update.nom + ".";
  if (dejaActive) {
    texte =
      "Update réappliquée : " + update.nom + " (compteur remis au départ).";
  }
  ajouterAuJournal("update", 0, texte);
  enregistrerEtat();
  afficherEtat();
}

boutonAjouterUpdate.addEventListener("click", ajouterUpdate);

// Retire une update (bouton « Retirer » ou compteur à 0)
function retirerUpdate(id) {
  const gardees = [];
  for (const active of etat.updates) {
    if (active.id !== id) {
      gardees.push(active);
    }
  }
  etat.updates = gardees;

  const update = trouverUpdate(id);
  ajouterAuJournal("update", 0, "Fin de l'update " + update.nom + ".");
  enregistrerEtat();
  afficherEtat();
}

// Change le compteur d'une update de 1 ; à 0, elle est retirée
function changerCompteur(id, changement) {
  for (const active of etat.updates) {
    if (active.id === id) {
      active.compteur = active.compteur + changement;
      if (active.compteur <= 0) {
        retirerUpdate(id);
        return;
      }
    }
  }
  enregistrerEtat();
  afficherEtat();
}

// Fabrique la carte d'UNE update active et la rapporte
// active : { id, compteur } (dans etat.updates)
function fabriquerCarteUpdate(active) {
  const update = trouverUpdate(active.id);

  const carte = document.createElement("div");
  carte.className = "carte-update update-" + update.categorie;

  const nom = document.createElement("strong");
  nom.textContent = update.nom;
  carte.appendChild(nom);

  const infos = document.createElement("span");
  infos.className = "detail-valeur";
  infos.textContent = nomsCategories[update.categorie] + " · " + update.fin;
  carte.appendChild(infos);

  const description = document.createElement("span");
  description.className = "detail-valeur";
  description.textContent = update.description;
  carte.appendChild(description);

  // Le compteur, avec − / + (seulement si l'update en a un)
  if (active.compteur !== null) {
    const ligne = document.createElement("div");
    ligne.className = "ligne-points";

    const unite = document.createElement("span");
    unite.className = "nom-branche";
    unite.textContent = update.compteur.unite;

    const moins = document.createElement("button");
    moins.type = "button";
    moins.className = "bouton-points";
    moins.textContent = "−";
    moins.addEventListener("click", function () {
      changerCompteur(active.id, -1);
    });

    const nombre = document.createElement("strong");
    nombre.textContent = active.compteur;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "bouton-points";
    plus.textContent = "+";
    plus.addEventListener("click", function () {
      changerCompteur(active.id, 1);
    });

    ligne.appendChild(unite);
    ligne.appendChild(moins);
    ligne.appendChild(nombre);
    ligne.appendChild(plus);
    carte.appendChild(ligne);
  }

  const retirer = document.createElement("button");
  retirer.type = "button";
  retirer.className = "bouton-danger";
  retirer.textContent = "Retirer";
  retirer.addEventListener("click", function () {
    retirerUpdate(active.id);
  });
  carte.appendChild(retirer);

  return carte;
}

// Montre toutes les updates actives
function afficherUpdates() {
  // L'état ou le fichier ne sont peut-être pas encore chargés
  if (etat === null || toutesUpdates.length === 0) {
    return;
  }

  listeUpdates.textContent = "";
  if (etat.updates.length === 0) {
    const vide = document.createElement("p");
    vide.className = "detail-valeur";
    vide.textContent = "Aucune update.";
    listeUpdates.appendChild(vide);
  }
  for (const active of etat.updates) {
    listeUpdates.appendChild(fabriquerCarteUpdate(active));
  }
  afficherResumeUpdates();
}

// Tiroir fermé : une petite ligne avec chaque update active et sa pastille de couleur
function afficherResumeUpdates() {
  resumeUpdates.textContent = "";
  resumeUpdates.hidden = tiroirUpdates.open;
  if (etat.updates.length === 0) {
    resumeUpdates.textContent = "Aucune update.";
    return;
  }
  for (const active of etat.updates) {
    const update = trouverUpdate(active.id);
    const pastille = document.createElement("span");
    pastille.className = "pastille update-" + update.categorie;
    resumeUpdates.appendChild(pastille);
    let texte = update.nom;
    if (active.compteur !== null) {
      texte = texte + " (" + active.compteur + ")";
    }
    resumeUpdates.appendChild(document.createTextNode(texte));
  }
}

// On ouvre ou ferme le tiroir : la petite ligne se cache ou se montre
tiroirUpdates.addEventListener("toggle", function () {
  if (etat !== null && toutesUpdates.length > 0) {
    afficherResumeUpdates();
  }
});
