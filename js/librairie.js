/* ==========================================================================
   FICHIER : js/librairie.js
   RÔLE    : Gère la librairie et le cycle de vie d'un livre :
             - Construction des étagères + lanterne magique vers "À propos"
             - Son book.mp3 au survol, au clic sur une tranche et à la fermeture de l'aperçu
             - Aperçu de couverture sans flash d'ancienne image + préchargement anticipé
             - Ouverture fluide + son page.mp3 + fondu vers la musique du livre
             - Double page de titre + son page.mp3 sur "Tourner la page"
             - Marque-page "Fermer le livre" + retour en fondu de theme.mp3
   ========================================================================== */

window.LibrairieManager = (function () {
  var livreSelectionne = null;
  var dernierSonLivreMs = 0;
  var couverturesPrechargees = {};

  var conteneurEtageresEl;
  var apercuFondEl, apercuImgEl, apercuTitreEl, apercuBoutonOuvrirEl;
  var voileEl, boutonFermerLivreEl, boutonTournerPageEl;

  /**
   * Précharge silencieusement la couverture d'un livre dès le survol de sa tranche.
   */
  function prechargerCouverture(url) {
    if (!url || couverturesPrechargees[url]) return;
    couverturesPrechargees[url] = true;
    var img = new Image();
    img.src = url;
  }

  /**
   * Joue le bruitage de manipulation d'un livre (survol, clic tranche, rangement aperçu).
   */
  function jouerSonLivre() {
    var maintenant = Date.now();
    if (maintenant - dernierSonLivreMs < 120) return;
    dernierSonLivreMs = maintenant;

    var chemin = (window.CONFIG && window.CONFIG.audio && window.CONFIG.audio.sonLivre) || "audio/book.mp3";
    window.AudioManager.jouerSfx(chemin);
  }

  /**
   * Joue le bruitage de page (ouverture, tourner la page, fermeture du livre)
   * sans qu'il soit coupé par le changement de vue qui suit.
   */
  function jouerSonPage() {
    var chemin = (window.CONFIG && window.CONFIG.audio && window.CONFIG.audio.sonPage) || "audio/page.mp3";
    window.AudioManager.jouerSfx(chemin, { continuerApresNavigation: true });
  }

  /**
   * Initialise les événements de la librairie, de la page À propos et des livres.
   */
  function initialiser() {
    conteneurEtageresEl = document.getElementById("conteneur-etageres");
    apercuFondEl = document.getElementById("apercu-fond");
    apercuImgEl = document.getElementById("apercu-couverture-img");
    apercuTitreEl = document.getElementById("apercu-titre");
    apercuBoutonOuvrirEl = document.getElementById("apercu-couverture-bouton");
    voileEl = document.getElementById("voile-transition");
    boutonFermerLivreEl = document.getElementById("bouton-fermer-livre");
    boutonTournerPageEl = document.getElementById("bouton-tourner-page");

    construireEtageres();

    // Bouton "Retourner aux étagères" depuis la page À propos (sans bruit de page)
    var boutonRetourLibrairie = document.getElementById("bouton-retour-librairie");
    if (boutonRetourLibrairie) {
      boutonRetourLibrairie.addEventListener("click", function () {
        window.Router.allerVersLibrairie();
      });
    }

    // Fermeture de l'aperçu (croix, clic en dehors ou Échap) -> joue book.mp3
    var boutonFermerApercu = document.getElementById("apercu-fermer");
    if (boutonFermerApercu) {
      boutonFermerApercu.addEventListener("click", rangerLivreDepuisApercu);
    }
    if (apercuFondEl) {
      apercuFondEl.addEventListener("click", function (evenement) {
        if (evenement.target === apercuFondEl) rangerLivreDepuisApercu();
      });
    }
    document.addEventListener("keydown", function (evenement) {
      if (
        evenement.key === "Escape" &&
        apercuFondEl &&
        !apercuFondEl.classList.contains("est-cache") &&
        !apercuFondEl.classList.contains("est-en-sortie")
      ) {
        rangerLivreDepuisApercu();
      }
    });

    // Second clic sur la couverture -> ouvre le livre en fondu enchaîné
    if (apercuBoutonOuvrirEl) {
      apercuBoutonOuvrirEl.addEventListener("click", ouvrirLivreDepuisApercu);
    }

    // Bouton "Tourner la page" sur la page de titre -> son de page + première scène
    if (boutonTournerPageEl) {
      boutonTournerPageEl.addEventListener("click", function () {
        if (livreSelectionne && livreSelectionne.sceneEntree) {
          jouerSonPage();
          window.Router.allerVersScene(livreSelectionne.id, livreSelectionne.sceneEntree);
        }
      });
    }

    // Marque-page "Fermer le livre" -> son de page + retour à la librairie
    if (boutonFermerLivreEl) {
      boutonFermerLivreEl.addEventListener("click", fermerLivreVersLibrairie);
    }
  }

  /**
   * Génère automatiquement les étagères et place la lueur magique sur la lanterne
   * de la première étagère (à gauche du livre Zelda).
   */
  function construireEtageres() {
    if (!conteneurEtageresEl) return;
    conteneurEtageresEl.innerHTML = "";

    var livres = window.LIVRES_LISTE || [];
    var emplacements = window.CONFIG.etageres.emplacements || [];
    var variantes = window.CONFIG.etageres.variantes || [];
    var capaciteParEtagere = Math.max(1, emplacements.length);
    var nombreEtageres = Math.max(1, Math.ceil(livres.length / capaciteParEtagere));

    for (var e = 0; e < nombreEtageres; e++) {
      var etagereEl = document.createElement("div");
      etagereEl.className = "etagere";

      var fondImg = document.createElement("img");
      fondImg.className = "etagere-fond";
      fondImg.src = variantes[e % variantes.length] || "";
      fondImg.alt = "Étagère de la librairie";
      fondImg.draggable = false;
      etagereEl.appendChild(fondImg);

      // Sur la 1re étagère : rend la lanterne à gauche de Zelda lumineuse et cliquable
      if (e === 0) {
        var boutonLanterne = document.createElement("button");
        boutonLanterne.type = "button";
        boutonLanterne.className = "lanterne-magique";
        boutonLanterne.setAttribute("aria-label", "Découvrir le but de Biblioverse et les outils utilisés");
        boutonLanterne.title = "Découvrir l'histoire de Biblioverse";
        boutonLanterne.addEventListener("click", function () {
          window.Router.allerVersAPropos();
        });
        etagereEl.appendChild(boutonLanterne);
      }

      // Place les livres de cette étagère dans leurs emplacements en %
      for (var i = 0; i < capaciteParEtagere; i++) {
        var indexLivre = e * capaciteParEtagere + i;
        var livre = livres[indexLivre];
        if (!livre) break;

        var pos = emplacements[i];
        var boutonTranche = document.createElement("button");
        boutonTranche.type = "button";
        boutonTranche.className = "tranche-bouton";
        boutonTranche.style.left = pos.x + "%";
        boutonTranche.style.top = pos.y + "%";
        boutonTranche.style.width = pos.largeur + "%";
        boutonTranche.style.height = pos.hauteur + "%";
        boutonTranche.setAttribute("aria-label", "Voir le livre : " + livre.titre);
        boutonTranche.title = livre.titre;

        var imgTranche = document.createElement("img");
        imgTranche.src = livre.tranche;
        imgTranche.alt = "Tranche de " + livre.titre;
        imgTranche.draggable = false;

        if (typeof livre.hauteurTranche === "number") {
          imgTranche.style.transform = "scaleY(" + livre.hauteurTranche + ")";
        }

        boutonTranche.appendChild(imgTranche);

        (function (livreCourant) {
          // Survol souris -> joue book.mp3 ET précharge déjà la couverture en arrière-plan
          boutonTranche.addEventListener("pointerenter", function (evenement) {
            prechargerCouverture(livreCourant.couverture);
            if (evenement.pointerType === "mouse") {
              jouerSonLivre();
            }
          });

          // Clic (ou toucher mobile) -> joue book.mp3 + ouvre l'aperçu
          boutonTranche.addEventListener("click", function () {
            jouerSonLivre();
            ouvrirApercu(livreCourant);
          });
        })(livre);

        etagereEl.appendChild(boutonTranche);
      }

      conteneurEtageresEl.appendChild(etagereEl);
    }
  }

  /**
   * Affiche l'aperçu de couverture (ratio 2:3) sans jamais laisser apparaître
   * la couverture du livre précédent, puis précharge les scènes du livre.
   */
  function ouvrirApercu(livre) {
    livreSelectionne = livre;
    apercuTitreEl.textContent = livre.titre;
    apercuBoutonOuvrirEl.classList.remove("en-ouverture");
    apercuFondEl.classList.remove("est-en-sortie");

    // Masque l'image le temps qu'elle soit prête pour éviter tout flash d'ancien livre
    apercuImgEl.onload = null;
    apercuImgEl.classList.add("en-chargement");
    apercuImgEl.removeAttribute("src");
    apercuImgEl.alt = "Couverture de " + livre.titre;

    var urlAttendue = livre.couverture;
    apercuImgEl.onload = function () {
      if (livreSelectionne && livreSelectionne.couverture === urlAttendue) {
        apercuImgEl.classList.remove("en-chargement");
      }
    };
    apercuImgEl.src = urlAttendue;

    // Si déjà en cache dans le navigateur, affichage immédiat
    if (apercuImgEl.complete && apercuImgEl.naturalWidth > 0) {
      apercuImgEl.classList.remove("en-chargement");
    }

    apercuFondEl.classList.remove("est-cache");
    apercuBoutonOuvrirEl.focus();

    window.SceneManager.prechargerLivre(livre);
  }

  /**
   * Range le livre dans l'étagère avec le bruitage book.mp3 (croix / clic dehors / Échap).
   */
  function rangerLivreDepuisApercu() {
    jouerSonLivre();
    fermerApercu();
  }

  /**
   * Ferme l'aperçu silencieusement et vide l'image pour éviter tout flash au prochain clic.
   */
  function fermerApercu() {
    if (!apercuFondEl) return;
    apercuFondEl.classList.add("est-cache");
    apercuFondEl.classList.remove("est-en-sortie");
    if (apercuBoutonOuvrirEl) {
      apercuBoutonOuvrirEl.classList.remove("en-ouverture");
    }
    if (apercuImgEl) {
      apercuImgEl.onload = null;
      apercuImgEl.removeAttribute("src");
      apercuImgEl.classList.add("en-chargement");
    }
  }

  /**
   * Ouvre le livre en fondu enchaîné direct :
   * joue page.mp3, fond theme.mp3 vers la musique du livre et dévoile la double page.
   */
  function ouvrirLivreDepuisApercu() {
    if (!livreSelectionne || !apercuFondEl || apercuFondEl.classList.contains("est-en-sortie")) {
      return;
    }

    var livre = livreSelectionne;

    jouerSonPage();
    window.AudioManager.changerMusique(livre.musique || null);
    window.Router.allerVersLivre(livre.id);

    window.requestAnimationFrame(function () {
      apercuBoutonOuvrirEl.classList.add("en-ouverture");
      apercuFondEl.classList.add("est-en-sortie");
    });

    setTimeout(function () {
      fermerApercu();
    }, 400);
  }

  /**
   * Remplit et affiche la double page de titre d'un livre.
   */
  function afficherPageTitre(livre) {
    livreSelectionne = livre;
    window.SceneManager.appliquerThemeLivre(livre);

    var infoGenre = (window.CONFIG.genres && window.CONFIG.genres[livre.genre]) || { libelle: livre.genre };
    var libellePublic = (window.CONFIG.publics && window.CONFIG.publics[livre.publicConseille]) || livre.publicConseille || "";

    document.getElementById("livre-badge-genre").textContent = infoGenre.libelle;
    document.getElementById("livre-badge-public").textContent = libellePublic;
    document.getElementById("livre-titre").textContent = livre.titre;
    document.getElementById("livre-accroche").textContent = livre.accroche || "";

    var frontispiceEl = document.getElementById("livre-frontispice-img");
    if (frontispiceEl) {
      frontispiceEl.src = livre.frontispice || livre.couverture || "";
    }

    var haloTitreEl = document.getElementById("page-titre-halo");
    if (haloTitreEl) {
      var sceneDepart = livre.scenes && livre.sceneEntree && livre.scenes[livre.sceneEntree];
      var urlHalo = (sceneDepart && sceneDepart.image) || livre.couverture || "";
      haloTitreEl.src = urlHalo;
      haloTitreEl.classList.toggle("est-cache", !urlHalo);
    }

    var texteRealisePar = "IA";
    if (Array.isArray(livre.realisePar) && livre.realisePar.length > 0) {
      texteRealisePar = livre.realisePar.join(", ");
    } else if (typeof livre.realisePar === "string" && livre.realisePar.trim() !== "") {
      texteRealisePar = livre.realisePar.trim();
    }
    var realiseParEl = document.getElementById("livre-realise-par");
    if (realiseParEl) {
      realiseParEl.textContent = texteRealisePar;
    }

    window.AudioManager.changerMusique(livre.musique || null);
  }

  /**
   * Ferme le livre via le marque-page : coupe les sons de scène, joue page.mp3
   * et relance en fondu la musique de la librairie (theme.mp3).
   */
  function fermerLivreVersLibrairie() {
    var duree = (window.CONFIG.animations && window.CONFIG.animations.dureeFonduLivreMs) || 400;
    var musiqueBiblio = (window.CONFIG && window.CONFIG.audio && window.CONFIG.audio.musiqueLibrairie) || null;

    window.AudioManager.arreterTousLesSfx(true);
    jouerSonPage();
    window.AudioManager.changerMusique(musiqueBiblio);
    window.InteractionsManager.toutFermer();

    voileEl.style.backgroundColor = "#140d09";
    voileEl.classList.add("est-actif");

    setTimeout(function () {
      window.Router.allerVersLibrairie();
      setTimeout(function () {
        voileEl.classList.remove("est-actif");
      }, 80);
    }, duree);
  }

  return {
    initialiser: initialiser,
    afficherPageTitre: afficherPageTitre
  };
})();