// On trouve les endroits à remplir sur la fiche
const ficheFaction = document.getElementById("fiche-faction");
const ficheRace = document.getElementById("fiche-race");
const ficheNom = document.getElementById("fiche-nom");
const ficheTaille = document.getElementById("fiche-taille");
const fichePoids = document.getElementById("fiche-poids");
const ficheSexe = document.getElementById("fiche-sexe");
const ficheAdn = document.getElementById("fiche-adn");
const ligneOrigine = document.getElementById("ligne-origine");
const ficheOrigine = document.getElementById("fiche-origine");

// ----------------------------------- La faction (avec son sigle) ---------------------------------

async function afficherFaction() {
  // 1. On lit le carnet : quelle faction a été choisie ?
  const idFaction = localStorage.getItem("faction");

  // 2. On va chercher la liste des factions
  const reponse = await fetch("data/faction.json");
  const factions = await reponse.json();

  // 3. On cherche celle qui a le bon id
  for (const faction of factions) {
    if (faction.id === idFaction) {
      ficheFaction.textContent = faction.nom + " (" + faction.sigle + ")";
    }
  }
}

// ----------------------------------- Une fonction pour les autres choix ---------------------------------

// cle : le nom de la note dans le carnet (ex. "race")
// fichier : le fichier JSON où chercher (ex. "data/race.json")
// endroit : l'élément de la page où écrire le nom trouvé
async function afficherChoix(cle, fichier, endroit) {
  // 1. On lit le carnet
  const idChoisi = localStorage.getItem(cle);

  // 2. On va chercher la liste dans le fichier
  const reponse = await fetch(fichier);
  const liste = await reponse.json();

  // 3. On cherche l'élément qui a le bon id, et on écrit son nom
  for (const element of liste) {
    if (element.id === idChoisi) {
      endroit.textContent = element.nom;
    }
  }
}

// ----------------------------------- Le nom ---------------------------------

// Le nom est écrit directement dans le carnet : pas besoin de JSON
const nom = localStorage.getItem("nom");
if (nom !== null) {
  ficheNom.textContent = nom;
}
// ----------------------------------- L'ADN ---------------------------------

async function afficherAdn() {
  // 1. On lit le carnet : l'ADN a-t-il été enregistré ?
  const texteAdn = localStorage.getItem("adn");
  if (texteAdn === null) {
    return;
  }

  // 2. On retransforme le texte en objet
  const adn = JSON.parse(texteAdn);

  // 3. On va chercher les branches (noms et couleurs)
  const reponse = await fetch("data/adn.json");
  const branches = await reponse.json();

  // 4. On efface « À lancer »
  ficheAdn.textContent = "";

  // 5. Une ligne par branche
  for (const branche of branches) {
    const valeur = adn[branche.id];

    const ligne = document.createElement("div");
    ligne.className = "branche-fiche";

    const boule = document.createElement("span");
    boule.className = "boule";
    boule.style.backgroundColor = branche.couleur;

    const nomBranche = document.createElement("span");
    nomBranche.textContent = branche.nom;

    const chiffre = document.createElement("strong");
    chiffre.textContent = valeur;

    const mod = document.createElement("span");
    mod.className = "mod-adn";
    mod.textContent = "Mod. " + Math.floor(valeur / 10);

    ligne.appendChild(boule);
    ligne.appendChild(nomBranche);
    ligne.appendChild(chiffre);
    ligne.appendChild(mod);
    ficheAdn.appendChild(ligne);
  }
}

// ----------------------------------- L'origine ---------------------------------

async function afficherOrigine() {
  // 1. On lit le carnet : une origine a-t-elle été enregistrée ?
  const texteOrigine = localStorage.getItem("origine");
  if (texteOrigine === null) {
    return;
  }
  const origine = JSON.parse(texteOrigine);

  // 2. On cherche la race choisie, pour connaître son fichier d'origines
  const idRace = localStorage.getItem("race");
  const reponse = await fetch("data/race.json");
  const races = await reponse.json();

  let raceChoisie = null;
  for (const race of races) {
    if (race.id === idRace) {
      raceChoisie = race;
    }
  }
  if (raceChoisie === null || raceChoisie.origines === null) {
    return;
  }

  // 3. On va chercher les groupes de cette race, et les branches d'ADN
  const reponseOrigines = await fetch(raceChoisie.origines);
  const groupes = await reponseOrigines.json();
  const reponseAdn = await fetch("data/adn.json");
  const branches = await reponseAdn.json();

  // 4. Pour chaque groupe, on trouve l'option choisie et on l'affiche
  for (const groupe of groupes) {
    for (const option of groupe.options) {
      if (origine[groupe.id] === option.id) {
        const choix = document.createElement("div");
        choix.className = "origine-fiche";

        const nom = document.createElement("strong");
        nom.textContent = groupe.nom + " : " + option.nom;

        const bonus = document.createElement("span");
        bonus.className = "bonus";
        bonus.textContent = decrireOption(option, branches);

        choix.appendChild(nom);
        choix.appendChild(bonus);
        ficheOrigine.appendChild(choix);
      }
    }
  }

  // 5. On montre la ligne de l'origine
  ligneOrigine.hidden = false;
}
// ----------------------------------- On remplit la fiche ---------------------------------

afficherFaction();
afficherChoix("race", "data/race.json", ficheRace);
afficherOrigine();
afficherChoix("taille", "data/taille.json", ficheTaille);
afficherChoix("poids", "data/poids.json", fichePoids);
afficherChoix("sexe", "data/sexe.json", ficheSexe);
afficherAdn();
