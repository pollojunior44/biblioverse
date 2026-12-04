/* ==========================================================================
   FICHIER : js/scene.js
   RÔLE    : Gère l'affichage des scènes 16:9 d'un livre :
             - Application du thème CSS propre au livre
             - Rappel flouté et assombri du décor autour de la scène (PC)
             - Plein écran vertical 100 % + panoramique glissable sur mobile
             - Bouton Indice (✹) révélant brièvement tous les éléments cliquables
             - Attente du décodage de l'image avant l'apparition pour des
               transitions fluides même sur téléphone
             - Personnages illustrés ET zones cliquables directes sur le décor
   ========================================================================== */

window.SceneManager = (function () {
  var RATIO_SCENE = 16 / 9;
  var livresDejaPrecharges = {};
  var indicePortraitDejaAffiche = false;
  var numeroAffichage = 0;
  var minuterieIndices = null;

  var vueSceneEl, haloEl, wrapperEl, sceneEl, fondEl, couchePersosEl, badgeEl, loaderEl, indicePortraitEl, boutonIndiceEl;

  /**
   * Initialise les références HTML, le bouton Indice et écoute le redimensionnement.
   */
  function initialiser() {
    vueSceneEl = document.getElementById("vue-scene");
    haloEl = document.getElementById("scene-halo");
    wrapperEl = document.getElementById("scene-wrapper");
    sceneEl = document.getElementById("scene");
    fondEl = document.getElementById("scene-fond");
    couchePersosEl = document.getElementById("couche-personnages");
    badgeEl = document.getElementById("badge-lieu");
    loaderEl = document.getElementById("loader-scene");
    indicePortraitEl = document.getElementById("indice-portrait");
    boutonIndiceEl = document.getElementById("bouton-indice");

    if (boutonIndiceEl) {
      boutonIndiceEl.addEventListener("click", revelerIndices);
    }

    window.addEventListener("resize", ajusterTailleScene);
    window.addEventListener("orientationchange", ajusterTailleScene);
  }

  /**
   * Fait scintiller brièvement tous les éléments cliquables (personnages et zones cachées)
   * de la scène active pendant un peu plus de 2 secondes.
   */
  function revelerIndices() {
    if (!couchePersosEl) return;

    arreterIndices();

    var elements = couchePersosEl.querySelectorAll(".personnage");
    if (!elements.length) return;

    // Force le redémarrage propre de l'animation même si on reclique rapidement
    void couchePersosEl.offsetWidth;

    elements.forEach(function (el) {
      el.classList.add("indice-actif");
    });

    if (boutonIndiceEl) {
      boutonIndiceEl.classList.add("en-lueur");
    }

    minuterieIndices = setTimeout(arreterIndices, 2250);
  }

  /**
   * Coupe immédiatement le scintillement des indices.
   */
  function arreterIndices() {
    if (minuterieIndices) {
      clearTimeout(minuterieIndices);
      minuterieIndices = null;
    }
    if (couchePersosEl) {
      var actifs = couchePersosEl.querySelectorAll(".indice-actif");
      actifs.forEach(function (el) {
        el.classList.remove("indice-actif");
      });
    }
    if (boutonIndiceEl) {
      boutonIndiceEl.classList.remove("en-lueur");
    }
  }

  /**
   * Applique les variables CSS du thème d'un livre (couleurs et polices).
   */
  function appliquerThemeLivre(livre) {
    var racine = document.documentElement;
    var theme = livre.theme || {};

    racine.style.setProperty("--livre-fond", theme.fond || "#1c1612");
    racine.style.setProperty("--livre-surface", theme.surface || "#f6efe2");
    racine.style.setProperty("--livre-texte", theme.texte || "#2b1f18");
    racine.style.setProperty("--livre-accent", theme.accent || "#c99a45");
    racine.style.setProperty("--livre-police-titre", theme.policeTitre || "var(--police-titre)");
    racine.style.setProperty("--livre-police-texte", theme.policeTexte || "var(--police-texte)");
  }

  /**
   * Calcule la taille de la scène 16:9 :
   * - Sur mobile en portrait : remplit 100 % de la hauteur pour un rendu immersif sans bandes,
   *   avec glissement horizontal fluide à travers le décor.
   * - Sur ordinateur ou mobile paysage : ajuste pour tout voir sans déborder.
   */
  function ajusterTailleScene() {
    if (!sceneEl || !wrapperEl) return;

    var largeurFenetre = window.innerWidth;
    var hauteurFenetre = window.innerHeight;
    var estMobilePortrait = largeurFenetre <= 768 && hauteurFenetre > largeurFenetre;

    if (estMobilePortrait) {
      var hauteurCible = hauteurFenetre;
      var largeurCible = Math.floor(hauteurCible * RATIO_SCENE);
      sceneEl.style.height = hauteurCible + "px";
      sceneEl.style.width = largeurCible + "px";

      // Centre le panoramique horizontalement
      wrapperEl.scrollLeft = Math.max(0, (largeurCible - largeurFenetre) / 2);

      if (!indicePortraitDejaAffiche && indicePortraitEl && !vueSceneEl.classList.contains("est-cache")) {
        indicePortraitDejaAffiche = true;
        indicePortraitEl.classList.remove("est-cache");
        setTimeout(function () {
          indicePortraitEl.classList.add("est-cache");
        }, 3800);
      }
    } else {
      var ratioFenetre = largeurFenetre / hauteurFenetre;
      var l, h;
      if (ratioFenetre > RATIO_SCENE) {
        h = hauteurFenetre;
        l = Math.floor(h * RATIO_SCENE);
      } else {
        l = largeurFenetre;
        h = Math.floor(l / RATIO_SCENE);
      }
      sceneEl.style.width = l + "px";
      sceneEl.style.height = h + "px";
      if (indicePortraitEl) indicePortraitEl.classList.add("est-cache");
    }
  }

  /**
   * Précharge toutes les images (décors + personnages) d'un livre.
   * Appelée dès l'aperçu de la couverture pour que la navigation soit fluide.
   */
  function prechargerLivre(livre, callbackFin) {
    if (!livre || livresDejaPrecharges[livre.id]) {
      if (typeof callbackFin === "function") callbackFin();
      return;
    }

    var urls = [];
    var scenes = livre.scenes || {};
    Object.keys(scenes).forEach(function (idScene) {
      var s = scenes[idScene];
      if (s.image) urls.push(s.image);
      (s.personnages || []).forEach(function (p) {
        if (p.image) urls.push(p.image);
      });
    });

    if (urls.length === 0) {
      livresDejaPrecharges[livre.id] = true;
      if (typeof callbackFin === "function") callbackFin();
      return;
    }

    var restant = urls.length;
    function terminee() {
      restant -= 1;
      if (restant <= 0) {
        livresDejaPrecharges[livre.id] = true;
        if (typeof callbackFin === "function") callbackFin();
      }
    }

    urls.forEach(function (url) {
      var img = new Image();
      img.onload = terminee;
      img.onerror = function () {
        console.warn("[Scene] Image introuvable :", url);
        terminee();
      };
      img.src = url;
    });
  }

  /**
   * Attend que le navigateur ait décodé l'image du décor en mémoire avant de lancer
   * le fondu d'entrée (évite les saccades et transitions sautées sur smartphone).
   */
  function attendreImagePrete(imgEl, callback) {
    var dejaAppele = false;
    function terminer() {
      if (dejaAppele) return;
      dejaAppele = true;
      callback();
    }

    if (!imgEl || !imgEl.getAttribute("src")) {
      terminer();
      return;
    }

    if (typeof imgEl.decode === "function") {
      imgEl.decode().then(terminer, terminer);
    } else if (imgEl.complete) {
      terminer();
    } else {
      imgEl.addEventListener("load", terminer, { once: true });
      imgEl.addEventListener("error", terminer, { once: true });
    }

    // Filet de sécurité : ne bloque jamais plus de 400 ms
    setTimeout(terminer, 400);
  }

  /**
   * Affiche une scène donnée d'un livre :
   * - si affichageImmediat vaut true (arrivée depuis la double page de titre),
   *   dessine le décor tout de suite sans écran d'attente pour un fondu enchaîné pur ;
   * - sinon (passage d'un lieu à un autre), joue la transition fluide.
   */
  function afficherScene(livre, idScene, affichageImmediat) {
    var sceneData = livre && livre.scenes && livre.scenes[idScene];
    if (!sceneData) {
      console.warn("[Scene] Scène introuvable :", idScene);
      return;
    }

    numeroAffichage += 1;
    var idCourant = numeroAffichage;

    arreterIndices();
    appliquerThemeLivre(livre);
    window.AudioManager.arreterTousLesSfx(false);
    window.InteractionsManager.toutFermer();

    var typeTransition = livre.transition || window.CONFIG.animations.transitionParDefaut || "fondu";
    var classeSortie = "transition-" + typeTransition + "-sortie";

    // Arrivée directe depuis la page de garde : le décor est déjà prêt sous le livre qui s'efface
    if (affichageImmediat) {
      sceneEl.classList.remove("transition-fondu-sortie", "transition-page-sortie", "transition-zoom-sortie");
      if (haloEl) haloEl.classList.remove("est-en-sortie");
      if (loaderEl) loaderEl.classList.add("est-cache");

      dessinerScene(livre, sceneData);
      ajusterTailleScene();

      var pisteImmediate = sceneData.musique || livre.musique || null;
      window.AudioManager.changerMusique(pisteImmediate);

      prechargerLivre(livre);
      return;
    }

    // Passage entre deux scènes : fondu sortant propre puis décodage avant réapparition
    sceneEl.classList.add(classeSortie);
    if (haloEl) haloEl.classList.add("est-en-sortie");

    setTimeout(function () {
      if (idCourant !== numeroAffichage) return;

      var doitLoader = !livresDejaPrecharges[livre.id];
      if (doitLoader && loaderEl) loaderEl.classList.remove("est-cache");

      prechargerLivre(livre, function () {
        if (idCourant !== numeroAffichage) return;

        dessinerScene(livre, sceneData);
        ajusterTailleScene();

        // Attend que le décor soit décodé pour que le fondu d'entrée soit bien visible sur mobile
        attendreImagePrete(fondEl, function () {
          if (idCourant !== numeroAffichage) return;

          if (loaderEl) loaderEl.classList.add("est-cache");

          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              if (idCourant !== numeroAffichage) return;
              sceneEl.classList.remove(classeSortie);
              if (haloEl) haloEl.classList.remove("est-en-sortie");
            });
          });
        });

        // Musique de la scène, ou sinon musique générale du livre
        var piste = sceneData.musique || livre.musique || null;
        window.AudioManager.changerMusique(piste);
      });
    }, 260);
  }

  /**
   * Remplit le décor (et son rappel flouté) puis crée les éléments interactifs :
   * - avec "image" : affiche le personnage/objet détouré
   * - sans "image" : crée une zone cliquable invisible directement sur le décor (ex: porte)
   */
  function dessinerScene(livre, sceneData) {
    if (badgeEl) {
      badgeEl.textContent = sceneData.nom || livre.titre;
      badgeEl.classList.remove("est-cache");
    }

    var urlDecor = sceneData.image || "";
    fondEl.src = urlDecor;
    fondEl.alt = sceneData.nom || livre.titre || "";

    if (haloEl) {
      haloEl.src = urlDecor;
      haloEl.classList.toggle("est-cache", !urlDecor);
    }

    couchePersosEl.innerHTML = "";

    (sceneData.personnages || []).forEach(function (perso) {
      var bouton = document.createElement("button");
      bouton.type = "button";

      var aUneImage = Boolean(perso.image && perso.image.trim() !== "");
      bouton.className = aUneImage ? "personnage" : "personnage zone-decor";

      bouton.style.left = perso.x + "%";
      bouton.style.top = perso.y + "%";
      bouton.style.width = perso.largeur + "%";
      if (typeof perso.zIndex === "number") bouton.style.zIndex = perso.zIndex;

      bouton.setAttribute("aria-label", perso.nom || perso.alt || "Élément interactif");
      bouton.title = perso.nom || "";

      if (aUneImage) {
        var img = document.createElement("img");
        img.src = perso.image;
        img.alt = perso.alt || perso.nom || "";
        img.draggable = false;
        img.onerror = function () {
          console.warn("[Scene] Image personnage introuvable :", perso.image);
        };
        bouton.appendChild(img);
      } else {
        bouton.style.height = (perso.hauteur || 20) + "%";
      }

      bouton.addEventListener("click", function () {
        arreterIndices();
        window.InteractionsManager.declencherActions(perso, livre.id);
      });

      couchePersosEl.appendChild(bouton);
    });
  }

  return {
    initialiser: initialiser,
    appliquerThemeLivre: appliquerThemeLivre,
    ajusterTailleScene: ajusterTailleScene,
    prechargerLivre: prechargerLivre,
    afficherScene: afficherScene,
    revelerIndices: revelerIndices
  };
})();