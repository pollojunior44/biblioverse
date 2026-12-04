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
   * Calcule automatiquement si le texte doit être noir (#000000) ou blanc (#ffffff)
   * selon la luminosité de la couleur de fond choisie (#RGB, #RRGGBB ou rgb(...)).
   */
  function choisirTexteAdaptatif(couleur) {
    if (typeof couleur !== "string") return "#000000";
    var propre = couleur.trim();
    var r, g, b;

    // Format hexadécimal (#RGB ou #RRGGBB)
    var hexMatch = propre.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
    if (hexMatch) {
      var hex = hexMatch[1];
      if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
      } else {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
      }
    } else {
      // Format rgb(r, g, b) éventuel
      var rgbMatch = propre.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
      if (rgbMatch) {
        r = parseInt(rgbMatch[1], 10);
        g = parseInt(rgbMatch[2], 10);
        b = parseInt(rgbMatch[3], 10);
      } else {
        return "#000000";
      }
    }

    // Luminosité perçue par l'œil humain (0 = noir profond, 255 = blanc pur)
    var luminosite = 0.299 * r + 0.587 * g + 0.114 * b;
    return luminosite >= 150 ? "#000000" : "#ffffff";
  }

  /**
   * Applique (ou réinitialise) les couleurs indépendantes propres à un livre :
   * - couleurMarquePage : couleur du ruban "Fermer le livre" (blanc + texte noir par défaut)
   * - couleurBadgeGenre : couleur du badge genre et du bouton partage (blanc + texte noir par défaut)
   */
  function appliquerOptionsInterfaceLivre(livre) {
    var racine = document.documentElement;

    // 1. Marque-page "Fermer le livre"
    var fondMarquePage = (livre && typeof livre.couleurMarquePage === "string" && livre.couleurMarquePage.trim() !== "")
      ? livre.couleurMarquePage.trim()
      : "#ffffff";
    var texteMarquePage = choisirTexteAdaptatif(fondMarquePage);

    racine.style.setProperty("--marque-page-fond", fondMarquePage);
    racine.style.setProperty("--marque-page-texte", texteMarquePage);

    // 2. Badge du genre ("Film", "Jeu vidéo", etc.) + bouton Partager
    var fondBadge = (livre && typeof livre.couleurBadgeGenre === "string" && livre.couleurBadgeGenre.trim() !== "")
      ? livre.couleurBadgeGenre.trim()
      : "#ffffff";
    var texteBadge = choisirTexteAdaptatif(fondBadge);

    racine.style.setProperty("--badge-genre-fond", fondBadge);
    racine.style.setProperty("--badge-genre-texte", texteBadge);
  }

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
    var lienInstagram = document.getElementById("lien-instagram");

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

    // Le logo Instagram n'apparaît que dans la librairie et dans "À propos"
    var afficherInstagram = (nomVue === "librairie" || nomVue === "a-propos");
    if (lienInstagram) {
      lienInstagram.classList.toggle("est-cache", !afficherInstagram);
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
      appliquerOptionsInterfaceLivre(null);
      window.InteractionsManager.toutFermer();
      window.AudioManager.arreterTousLesSfx(false);
      window.AudioManager.changerMusique(musiqueBiblio);
      afficherVue("a-propos");
      return;
    }

    // Livre ouvert (double page de titre ou scène)
    if (segments[0] === "livre" && segments[1] && window.LIVRES_PAR_ID[segments[1]]) {
      var livre = window.LIVRES_PAR_ID[segments[1]];
      appliquerOptionsInterfaceLivre(livre);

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
    appliquerOptionsInterfaceLivre(null);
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