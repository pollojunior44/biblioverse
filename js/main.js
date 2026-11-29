/* ==========================================================================
   FICHIER : js/main.js
   RÔLE    : Point d'entrée du site : initialise les modules et gère le clic
             sur "Entrer dans la librairie" (qui débloque aussi l'audio).
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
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
