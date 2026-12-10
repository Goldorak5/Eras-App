// =================================== combat-degats.js ===================================
// Recevoir des dégâts (calcul automatique), les dégâts Cybernétiques en plusieurs instances,
// regagner de l'armure ou de la vitalité, et les deux onglets « dégâts / soin ».
//
// Flow : « Recevoir » → recevoirDegats() → % contre l'entité → Durabilité → Résistance
//          → armure puis vitalité → ajouterAuJournal → enregistrerEtat → afficherEtat
//        « Appliquer une instance » → appliquerInstance() → remplit le formulaire → recevoirDegats()
//        « Réparation » / « Soin » → regagnerDuChamp() → appliquerGain()
// Données : data/type-degat.json

// Les 5 types de dégâts (remplis par chargerTypesDegat)
let typesDegat = [];

// "organique" ou "robotique" (selon la race du personnage)
let typeEntite = "";

// Remplit la liste déroulante, et trouve le type d'entité du personnage
async function chargerTypesDegat() {
  const reponse = await fetch("data/type-degat.json");
  typesDegat = await reponse.json();

  for (const type of typesDegat) {
    const choix = document.createElement("option");
    choix.value = type.id;
    choix.textContent = type.nom;
    degatType.appendChild(choix);
  }

  const race = await trouverChoix("race", "data/race.json");
  typeEntite = race.typeEntite;

  afficherDescriptionDegat();
}

// Rapporte le type choisi dans la liste
function trouverTypeDegat() {
  for (const type of typesDegat) {
    if (type.id === degatType.value) {
      return type;
    }
  }
}

// Écrit la règle du type choisi, et montre la Durabilité si le type l'utilise
function afficherDescriptionDegat() {
  const type = trouverTypeDegat();
  descriptionDegat.textContent = type.description;
  zoneDura.hidden = type.reductionParDura === null;
  zoneInstances.hidden = type.plusieursInstances !== true;
}

// Quand le joueur change de type, on change la description
degatType.addEventListener("change", afficherDescriptionDegat);

// Calcule les dégâts reçus et les retire de l'armure, puis de la vitalité
function recevoirDegats() {
  messageDegat.textContent = "";
  resultatDegat.textContent = "";
  const type = trouverTypeDegat();

  // 1. Le montant annoncé par le DM
  let montant = Number(degatMontant.value);
  if (
    degatMontant.value === "" ||
    Number.isInteger(montant) === false ||
    montant < 0
  ) {
    messageDegat.textContent = "Entrer un montant de dégâts (nombre entier).";
    return;
  }

  // Cybernétique : plusieurs instances (une par tour actif), la 1re tout de suite
  const montantAnnonce = montant;
  let instances = 1;
  if (type.plusieursInstances === true) {
    instances = Number(degatInstances.value);
    if (Number.isInteger(instances) === false || instances < 1) {
      messageDegat.textContent = "Entrer un nombre d'instances (1 ou plus).";
      return;
    }
  }

  // Le calcul écrit étape par étape (ex. « 29 dégâts + 5 (...) − 2 (...) »)
  let calcul = montant + " dégâts";
  // avant : le montant avant chaque étape, pour savoir combien elle a changé
  let avant = montant;

  // 2. Bonus contre l'entité du personnage (ex. +20 %), avant la Résistance
  const bonusEntite = type.bonusContreEntite[typeEntite];
  if (bonusEntite !== undefined) {
    montant = Math.floor((montant * (100 + bonusEntite)) / 100);
    calcul =
      calcul +
      " + " +
      (montant - avant) +
      " (+" +
      bonusEntite +
      " % contre " +
      typeEntite +
      ")";
  }

  // 3. Environnemental : chaque point de Durabilité diminue de 20 %
  if (type.reductionParDura !== null) {
    const dura = Number(degatDura.value);
    if (Number.isInteger(dura) === false || dura < 0 || dura > etat.dura) {
      messageDegat.textContent =
        "Entrer une Durabilité de 0 à " + etat.dura + ".";
      return;
    }
    if (dura > 0) {
      etat.dura = etat.dura - dura; // la Durabilité consommée est retirée
      avant = montant;
      const reduction = Math.min(100, dura * type.reductionParDura);
      montant = Math.floor((montant * (100 - reduction)) / 100);
      calcul =
        calcul +
        " − " +
        (avant - montant) +
        " (" +
        dura +
        " Durabilité, −" +
        reduction +
        " %)";
    }
  }

  // 4. La Résistance : seulement si le type la permet et s'il reste de l'armure
  if (type.resistance === true && etat.armure > 0) {
    avant = montant;
    montant = Math.max(0, montant - valeursMax.res);
    const retire = avant - montant;
    if (retire >= 0) {
      calcul = calcul + " − " + retire + " (Résistance)";
    } else {
      calcul = calcul + " + " + -retire + " (Résistance négative)";
    }
  }

  // 5. L'armure d'abord, puis le reste dans la vitalité (Vorace : tout dans la vitalité)
  let surArmure = 0;
  if (type.directVitalite === false) {
    surArmure = Math.min(montant, etat.armure);
  }
  const surVitalite = montant - surArmure;
  etat.armure = etat.armure - surArmure;
  etat.vitalite = etat.vitalite - surVitalite;

  // 6. Le calcul complet, puis inconscient ou mort
  let texte =
    calcul +
    " = " +
    montant +
    " → armure −" +
    surArmure +
    ", vitalité −" +
    surVitalite +
    ".";
  if (etat.vitalite <= -11) {
    texte = texte + " Le personnage est mort.";
  } else if (etat.vitalite <= 0) {
    etat.updates = [];
    texte =
      texte + " Le personnage est inconscient : ses updates sont retirées.";
  }
  // Les instances suivantes attendent le bouton « Appliquer une instance »
  if (instances > 1) {
    etat.cyberInstances.push({
      montant: montantAnnonce,
      restantes: instances - 1,
    });
    texte =
      texte +
      " Instance 1 / " +
      instances +
      " : encore " +
      (instances - 1) +
      " à appliquer.";
  }

  // 7. On enregistre, on affiche, et on vide les champs
  ajouterAuJournal("degatRecu", montant, texte);
  enregistrerEtat();
  afficherEtat();
  resultatDegat.textContent = texte;
  degatMontant.value = "";
  degatDura.value = 0;
  degatInstances.value = 1;
}

// Affiche les dégâts cybernétiques qui restent, chacun avec son bouton
function afficherCyber() {
  if (etat === null) {
    return;
  }
  listeCyber.textContent = "";
  for (let i = 0; i < etat.cyberInstances.length; i++) {
    const cyber = etat.cyberInstances[i];
    const ligne = document.createElement("p");
    ligne.className = "detail-valeur";
    ligne.textContent =
      "Cybernétique (" +
      cyber.montant +
      " dégâts) : " +
      cyber.restantes +
      " instance(s) restante(s).";
    listeCyber.appendChild(ligne);

    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = "Appliquer une instance";
    bouton.addEventListener("click", function () {
      appliquerInstance(i);
    });
    listeCyber.appendChild(bouton);
  }
}

// Un tour actif est passé : la prochaine instance s'applique (même calcul que « Recevoir »)
function appliquerInstance(position) {
  const cyber = etat.cyberInstances[position];
  cyber.restantes = cyber.restantes - 1;
  if (cyber.restantes <= 0) {
    etat.cyberInstances.splice(position, 1);
  }
  // On remplit le formulaire « Recevoir des dégâts », puis on le lance
  degatType.value = "cybernetique";
  afficherDescriptionDegat();
  degatMontant.value = cyber.montant;
  degatInstances.value = 1;
  recevoirDegats();
}

boutonRecevoir.addEventListener("click", recevoirDegats);

// Ajoute un montant à l'armure ou à la vitalité, sans dépasser le maximum
// cle : "armure" ou "vitalite"
// montant : ce qu'on veut regagner
// sorte : pour le journal ("reparation", "soin", "regeneration")
// nom : le mot affiché (ex. "Soin")
function appliquerGain(cle, montant, sorte, nom) {
  const avant = etat[cle];
  etat[cle] = Math.min(valeursMax[cle], avant + montant);
  const gagne = etat[cle] - avant;

  // La phrase (ex. « Soin 10 → Vitalité +6 (maximum atteint). »)
  let texte = nom + " " + montant + " → " + nomsEtat[cle] + " +" + gagne;
  if (gagne < montant) {
    texte = texte + " (maximum atteint)";
  }
  texte = texte + ".";

  // La vitalité repasse au-dessus de 0 : le personnage revient au jeu
  if (cle === "vitalite" && avant <= 0 && etat.vitalite > 0) {
    texte = texte + " Le personnage reprend conscience.";
  }

  ajouterAuJournal(sorte, gagne, texte);
  enregistrerEtat();
  afficherEtat();
  resultatRegagner.textContent = texte;
}

// Lit le montant écrit dans le champ, puis l'ajoute
function regagnerDuChamp(cle, sorte, nom) {
  messageRegagner.textContent = "";
  resultatRegagner.textContent = "";

  const montant = Number(regagnerMontant.value);
  if (
    regagnerMontant.value === "" ||
    Number.isInteger(montant) === false ||
    montant < 0
  ) {
    messageRegagner.textContent = "Entrer un montant (nombre entier).";
    return;
  }

  appliquerGain(cle, montant, sorte, nom);
  regagnerMontant.value = "";
}

boutonReparer.addEventListener("click", function () {
  regagnerDuChamp("armure", "reparation", "Réparation");
});

boutonSoigner.addEventListener("click", function () {
  regagnerDuChamp("vitalite", "soin", "Soin");
});

// Montre une seule partie de la boîte : les dégâts (true) ou les soins (false)
function montrerOnglet(montrerDegats) {
  boiteDegats.hidden = !montrerDegats;
  boiteRegagner.hidden = montrerDegats;

  ongletDegats.classList.remove("actif");
  ongletSoins.classList.remove("actif");
  if (montrerDegats) {
    ongletDegats.classList.add("actif");
  } else {
    ongletSoins.classList.add("actif");
  }
}

ongletDegats.addEventListener("click", function () {
  montrerOnglet(true);
});

ongletSoins.addEventListener("click", function () {
  montrerOnglet(false);
});
