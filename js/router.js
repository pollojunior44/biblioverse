/* ==========================================================================
   FICHIER : js/router.js
   RÔLE    : Gère la navigation sans rechargement de page via le hash :
             - #/librairie              -> La librairie (+ musique theme.mp3)
             - #/a-propos               -> Page "À propos" (via la lanterne)
             - #/livre/<id>             -> Double page de titre du livre
             - #/livre/<id>/<sceneId>   -> Scène du livre
   ========================================================================== */

window.Router = (function () {
  var vueActuelle = "";
  var minuterieSortieTitre = null;

  /**
   * Affiche la vue demandée et ajuste les boutons d'interface.
   */
  function afficherVue(nomVue) {
    var vueLibrairie = document.getElementById("vue-librairie");
    var vueAPropos = document.getElementById("vue-a-propos");
    var vuePageTitre = document.getElementById("vue-page-titre");
    var vueScene = document.getElementById("vue-scene");
    var marquePage = document.getElementById("bouton-fermer-livre");
    var badgeLieu = document.getElementById("badge-lieu");

    if (minuterieSortieTitre) {
      clearTimeout(minuterieSortieTitre);
      minuterieSortieTitre = null;
    }

    var fonduDepuisPageTitre = (vueActuelle === "page-titre" && nomVue === "scene");

    vueLibrairie.classList.toggle("est-cache", nomVue !== "librairie");
    if (vueAPropos) {
      vueAPropos.classList.toggle("est-cache", nomVue !== "a-propos");
    }
    vueScene.classList.toggle("est-cache", nomVue !== "scene");

    if (fonduDepuisPageTitre) {
      vuePageTitre.classList.remove("est-cache");
      window.requestAnimationFrame(function () {
        vuePageTitre.classList.add("est-en-sortie");
      });
      minuterieSortieTitre = setTimeout(function () {
        vuePageTitre.classList.add("est-cache");
        vuePageTitre.classList.remove("est-en-sortie");
        minuterieSortieTitre = null;
      }, 400);
    } else {
      vuePageTitre.classList.remove("est-en-sortie");
      vuePageTitre.classList.toggle("est-cache", nomVue !== "page-titre");
    }

    // Le marque-page n'apparaît que lorsqu'un livre est ouvert
    var estDansUnLivre = (nomVue === "page-titre" || nomVue === "scene");
    marquePage.classList.toggle("est-cache", !estDansUnLivre);
    if (nomVue !== "scene") {
      badgeLieu.classList.add("est-cache");
    }

    // La librairie et la page À propos défilent verticalement ; les livres sont plein écran
    document.body.classList.toggle("mode-plein-ecran", estDansUnLivre);

    if (nomVue === "a-propos" || nomVue === "librairie") {
      window.scrollTo(0, 0);
    }

    vueActuelle = nomVue;
  }

  /**
   * Analyse le hash actuel et affiche la bonne vue.
   */
  function traiterHash() {
    var hash = (window.location.hash || "").replace(/^#\/?/, "").trim();
    var segments = hash.split("/").filter(Boolean);
    var musiqueBiblio = (window.CONFIG && window.CONFIG.audio && window.CONFIG.audio.musiqueLibrairie) || null;

    // Page "À propos" ouverte depuis la lanterne magique (garde la musique de librairie)
    if (segments[0] === "a-propos") {
      window.InteractionsManager.toutFermer();
      window.AudioManager.arreterTousLesSfx(false);
      window.AudioManager.changerMusique(musiqueBiblio);
      afficherVue("a-propos");
      return;
    }

    // Livre ouvert (double page de titre ou scène)
    if (segments[0] === "livre" && segments[1] && window.LIVRES_PAR_ID[segments[1]]) {
      var livre = window.LIVRES_PAR_ID[segments[1]];

      if (segments[2] && livre.scenes && livre.scenes[segments[2]]) {
        var dejaDansScene = (vueActuelle === "scene");
        afficherVue("scene");
        window.SceneManager.afficherScene(livre, segments[2], !dejaDansScene);
      } else {
        window.InteractionsManager.toutFermer();
        afficherVue("page-titre");
        window.LibrairieManager.afficherPageTitre(livre);
      }
      return;
    }

    // Par défaut : entrée ou retour dans la librairie
    window.InteractionsManager.toutFermer();
    window.AudioManager.arreterTousLesSfx(false);
    window.AudioManager.changerMusique(musiqueBiblio);
    afficherVue("librairie");
  }

  function allerVersLibrairie() {
    window.location.hash = "#/librairie";
  }

  function allerVersAPropos() {
    window.location.hash = "#/a-propos";
  }

  function allerVersLivre(idLivre) {
    window.location.hash = "#/livre/" + idLivre;
  }

  function allerVersScene(idLivre, idScene) {
    window.location.hash = "#/livre/" + idLivre + "/" + idScene;
  }

  function demarrer() {
    window.addEventListener("hashchange", traiterHash);
    if (!window.location.hash) {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", "#/librairie");
      } else {
        window.location.hash = "#/librairie";
      }
    }
    traiterHash();
  }

  return {
    allerVersLibrairie: allerVersLibrairie,
    allerVersAPropos: allerVersAPropos,
    allerVersLivre: allerVersLivre,
    allerVersScene: allerVersScene,
    demarrer: demarrer
  };
})();