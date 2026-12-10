// =================================== combat-journal.js ===================================
// Le journal du combat : une page par phase, une ligne par événement.
// Carnet : "journal-" + id du personnage.
//
// Flow : n'importe quel fichier → ajouterAuJournal(sorte, montant, texte)
//          → enregistrerJournal() → afficherJournal()
// Au démarrage (combat.js) : chargerJournal()

// Toutes les phases de combat du personnage, la plus récente à la fin
// ex. [ { titre: "Combat 1", debut: 1764..., evenements: [ ... ] } ]
let journal = [];

// La phase en cours est-elle ouverte ? (fermée au départ)
let journalOuvert = false;

// Écrit le journal dans le carnet de ce personnage
function enregistrerJournal() {
  localStorage.setItem(
    "journal-" + personnageAffiche.id,
    JSON.stringify(journal),
  );
}

// Reprend le journal enregistré, ou en commence un avec une première phase
function chargerJournal() {
  const texteJournal = localStorage.getItem("journal-" + personnageAffiche.id);
  if (texteJournal === null) {
    journal = [{ titre: "Combat 1", debut: Date.now(), evenements: [] }];
    enregistrerJournal();
  } else {
    journal = JSON.parse(texteJournal);
  }
  afficherJournal();
}

// Ajoute un événement à la phase en cours (la dernière de la liste)
// sorte : ce qui est arrivé (ex. "degatRecu", "correction")
// montant : le nombre en jeu (ex. 32)
// texte : la phrase à montrer
function ajouterAuJournal(sorte, montant, texte) {
  const phaseEnCours = journal[journal.length - 1];
  phaseEnCours.evenements.push({
    quand: Date.now(),
    sorte: sorte,
    montant: montant,
    texte: texte,
  });
  enregistrerJournal();
  afficherJournal();
}

// Fabrique la ligne d'UN événement (l'heure, puis le texte) et la rapporte
function fabriquerLigneJournal(evenement) {
  const ligne = document.createElement("div");
  ligne.className = "ligne-journal";

  const heure = document.createElement("strong");
  heure.textContent = new Date(evenement.quand).toLocaleTimeString("fr", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const texte = document.createElement("span");
  texte.textContent = evenement.texte;

  ligne.appendChild(heure);
  ligne.appendChild(texte);
  return ligne;
}

// Fabrique le tiroir d'UNE phase de combat et le rapporte
// position : sa place dans le journal (pour pouvoir la supprimer)
// enCours : true pour la phase en cours (ouverte, sans bouton Supprimer)
function fabriquerPhaseJournal(phase, position, enCours) {
  const tiroir = document.createElement("details");
  // La phase en cours : on garde le choix du joueur (ouvert ou fermé)
  if (enCours) {
    tiroir.open = journalOuvert;
    tiroir.addEventListener("toggle", function () {
      journalOuvert = tiroir.open;
    });
  }

  // Le titre, toujours visible
  const titre = document.createElement("summary");
  if (enCours) {
    titre.textContent = phase.titre + " (en cours)";
  } else {
    titre.textContent = phase.titre;
  }
  tiroir.appendChild(titre);

  // Les événements, le plus récent en haut
  if (phase.evenements.length === 0) {
    const vide = document.createElement("p");
    vide.className = "detail-valeur";
    vide.textContent = "Rien pour l'instant.";
    tiroir.appendChild(vide);
  }
  for (let i = phase.evenements.length - 1; i >= 0; i--) {
    tiroir.appendChild(fabriquerLigneJournal(phase.evenements[i]));
  }

  // Un combat passé peut être supprimé
  if (enCours === false) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "bouton-danger";
    bouton.textContent = "Supprimer ce combat";
    bouton.addEventListener("click", function () {
      const accepte = confirm(
        "Supprimer « " +
          phase.titre +
          " » du journal ?\n\n" +
          "Cette action est impossible à annuler.",
      );
      if (accepte === false) {
        return;
      }
      journal.splice(position, 1);
      enregistrerJournal();
      afficherJournal();
    });
    tiroir.appendChild(bouton);
  }

  return tiroir;
}

// Montre toutes les phases, la plus récente (en cours) en haut
function afficherJournal() {
  journalListe.textContent = "";
  for (let i = journal.length - 1; i >= 0; i--) {
    const enCours = i === journal.length - 1;
    journalListe.appendChild(fabriquerPhaseJournal(journal[i], i, enCours));
  }
}
