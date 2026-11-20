// On trouve les endroits à remplir sur la fiche de combat
const combatNom = document.getElementById("combat-nom");

// ----------------------------------- Le nom ---------------------------------

const nom = localStorage.getItem("nom");
if (nom !== null) {
  combatNom.textContent = nom;
}
