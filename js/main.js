/* ==========================================================================
   FICHIER : js/main.js
   RÔLE    : Point d'entrée du site :
             - Active l'ornement de Noël si modeNoel vaut true dans config.js
             - Initialise les modules (audio, interactions, scènes, librairie)
             - Gère le clic sur "Entrer dans la librairie" (qui débloque l'audio)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  // Affiche la guirlande "Joyeuses fêtes" uniquement si modeNoel est activé
  var ornementNoelEl = document.getElementById("ornement-noel");
  if (ornementNoelEl && window.CONFIG && window.CONFIG.modeNoel) {
    ornementNoelEl.classList.remove("est-cache");
  }

  window.AudioManager.initialiser();
  window.InteractionsManager.initialiser();
  window.SceneManager.initialiser();
  window.LibrairieManager.initialiser();

  var ecranAccueil = document.getElementById("ecran-accueil");
  var boutonEntrer = document.getElementById("bouton-entrer");

  boutonEntrer.addEventListener("click", function () {
    window.AudioManager.debloquerAudio();
    window.Router.demarrer();

    ecranAccueil.classList.add("est-en-sortie");
    setTimeout(function () {
      ecranAccueil.classList.add("est-cache");
    }, 520);
  });
});