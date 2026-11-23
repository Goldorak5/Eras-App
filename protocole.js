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
const protocoleCompetences = document.getElementById("protocole-competences");

// Ajoute une petite ligne grise « Titre : texte » dans un bloc
// bloc : la boîte de la compétence
// titre : ex. "Effet"
// texte : ex. "Cause 1D8/NDC de dégât vorace."
function ajouterDetail(bloc, titre, texte) {
  const ligne = document.createElement("p");
  ligne.className = "detail-competence";
  ligne.textContent = titre + " : " + texte;
  bloc.appendChild(ligne);
}

// Fabrique une grille à partir d'un dessin
// dessin : une liste de rangées, ex. ["...X...", "...J..."]
//   . = case vide, X = case touchée, J = point de départ
function fabriquerGrille(dessin) {
  const grille = document.createElement("div");
  grille.className = "schema";

  // Le nombre de colonnes = le nombre de lettres d'une rangée
  const largeur = dessin[0].length;
  grille.style.gridTemplateColumns = "repeat(" + largeur + ", 1fr)";
  // Pas trop grand sur ordinateur : 28 pixels par case au plus
  grille.style.maxWidth = largeur * 28 + "px";

  // Chaque rangée, puis chaque lettre de la rangée
  for (const rangee of dessin) {
    for (const lettre of rangee) {
      const caseSchema = document.createElement("span");
      caseSchema.className = "case-schema";
      if (lettre === "X") {
        caseSchema.classList.add("touchee");
      } else if (lettre === "J") {
        caseSchema.classList.add("depart");
      }
      grille.appendChild(caseSchema);
    }
  }
  return grille;
}

// Fabrique un schéma qui change selon le NDC, avec un bouton par NDC
// dessins : la liste "schemaParNdc" (1 dessin par NDC)
function fabriquerSchemaParNdc(dessins) {
  const boite = document.createElement("div");

  const boutons = document.createElement("div");
  boutons.className = "boutons-ndc";

  // L'endroit où la grille sera remplacée à chaque bouton
  const endroitGrille = document.createElement("div");

  for (let position = 0; position < dessins.length; position++) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "bouton-ndc";
    bouton.textContent = "NDC " + (position + 1);

    bouton.addEventListener("click", function () {
      // 1. On remplace la grille par celle de ce NDC
      endroitGrille.textContent = "";
      endroitGrille.appendChild(fabriquerGrille(dessins[position]));

      // 2. Seul ce bouton est allumé
      for (const autre of boutons.children) {
        autre.classList.remove("actif");
      }
      bouton.classList.add("actif");
    });

    boutons.appendChild(bouton);
  }

  boite.appendChild(boutons);
  boite.appendChild(endroitGrille);

  // Au départ, on montre le NDC 1 (comme si on touchait le premier bouton)
  boutons.children[0].click();
  return boite;
}

// Fabrique la boîte d'une compétence
// competence : la compétence lue dans protocole.json
// position : sa place (0 = compétence 1, 4 = ultime)
// branches : la liste lue dans adn.json (pour le nom et la couleur)
function fabriquerCompetence(competence, position, branches) {
  const bloc = document.createElement("div");
  bloc.className = "ligne-fiche";

  // 1. Le rang et la branche, dans la couleur de la branche
  const rang = document.createElement("span");
  rang.className = "titre-ligne";
  if (competence.ultime) {
    rang.textContent = "Ultime";
  } else {
    rang.textContent = "Compétence " + (position + 1);
  }
  for (const branche of branches) {
    if (branche.id === competence.branche) {
      rang.textContent = rang.textContent + " · " + branche.nom;
      rang.style.color = branche.couleur;
    }
  }

  // 2. Le nom
  const nom = document.createElement("strong");
  nom.textContent = competence.nom;

  // 3. La description
  const description = document.createElement("p");
  description.className = "texte";
  description.textContent = competence.description;

  bloc.appendChild(rang);
  bloc.appendChild(nom);
  bloc.appendChild(description);

  // 4. Les détails
  ajouterDetail(bloc, "Effet", competence.effet);
  ajouterDetail(bloc, "Cible", competence.cible);
  ajouterDetail(bloc, "Portée", competence.portee);
  ajouterDetail(bloc, "Durée", competence.duree);

  if (competence.nullification === null) {
    ajouterDetail(bloc, "Nullification", "Aucune");
  } else {
    ajouterDetail(bloc, "Nullification", competence.nullification);
  }

  // La condition seulement si elle existe (surtout l'ultime)
  if (competence.condition !== null) {
    ajouterDetail(bloc, "Condition d'activation", competence.condition);
  }
  // 5. Le schéma de portée : selon le NDC, fixe, ou aucun
  if (competence.schemaParNdc !== undefined) {
    bloc.appendChild(fabriquerSchemaParNdc(competence.schemaParNdc));
  } else if (competence.schema !== null) {
    bloc.appendChild(fabriquerGrille(competence.schema));
  }

  return bloc;
}
// Remplit la page avec le protocole demandé
async function afficherProtocole() {
  // 1. On lit toutes les familles
  const reponse = await fetch("data/protocole.json");
  const familles = await reponse.json();
  // Les branches d'ADN (pour le nom et la couleur de chaque compétence)
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();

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
        // Une boîte par compétence, dans l'ordre (1 à 4, puis l'ultime)
        for (
          let position = 0;
          position < protocole.competences.length;
          position++
        ) {
          protocoleCompetences.appendChild(
            fabriquerCompetence(
              protocole.competences[position],
              position,
              branches,
            ),
          );
        }
      }
    }
  }
}

// On lance la fonction
afficherProtocole();
