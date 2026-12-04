/* ==========================================================================
   FICHIER : js/librairie.js
   RÔLE    : Gère la librairie et le cycle de vie d'un livre :
             - Construction des étagères + lanterne magique vers "À propos"
             - Poussières dorées légères (derrière les livres, coupées à l'ouverture)
             - Liens externes (Instagram & formulaire de proposition)
             - Son book.mp3 au survol, au clic sur une tranche et à la fermeture de l'aperçu
             - Aperçu de couverture sans flash d'ancienne image + préchargement anticipé
             - Ouverture fluide + son page.mp3 + fondu vers la musique du livre
             - Double page de titre ("Réalisé par :", "Proposé par :" + bouton Partager)
             - Marque-page "Fermer le livre" + retour en fondu de theme.mp3
   ========================================================================== */

window.LibrairieManager = (function () {
  var livreSelectionne = null;
  var dernierSonLivreMs = 0;
  var couverturesPrechargees = {};
  var minuterieConfirmationPartage = null;

  var conteneurEtageresEl;
  var apercuFondEl, apercuImgEl, apercuTitreEl, apercuBoutonOuvrirEl;
  var voileEl, boutonFermerLivreEl, boutonTournerPageEl;
  var boutonPartagerEl, confirmationPartageEl;

  /**
   * Synchronise les liens externes (Instagram et Google Forms) avec js/config.js.
   */
  function initialiserLiensExternes() {
    var liens = (window.CONFIG && window.CONFIG.liens) || {};
    var lienInstagramEl = document.getElementById("lien-instagram");
    var lienProposerEl = document.getElementById("lien-proposer-livre");

    if (lienInstagramEl && liens.instagram) {
      lienInstagramEl.href = liens.instagram;
    }
    if (lienProposerEl && liens.formulaireProposition) {
      lienProposerEl.href = liens.formulaireProposition;
    }
  }

  /**
   * Crée de légères poussières dorées flottantes dans un conteneur donné.
   */
  function remplirPoussieresDorees(conteneur, nombre) {
    if (!conteneur) return;
    conteneur.innerHTML = "";

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < nombre; i++) {
      var grain = document.createElement("span");
      grain.className = "poussiere-oree";

      var taille = (3.2 + Math.random() * 3.4).toFixed(1);
      var gauche = (4 + Math.random() * 92).toFixed(1);
      var haut = (8 + Math.random() * 86).toFixed(1);
      var duree = (7.5 + Math.random() * 5.5).toFixed(1);
      var delai = (-Math.random() * 12).toFixed(1); // Déjà en vol dès l'ouverture
      var deriveX = ((Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 12)).toFixed(0);
      var opaciteMax = (0.55 + Math.random() * 0.35).toFixed(2);

      grain.style.width = taille + "px";
      grain.style.height = taille + "px";
      grain.style.left = gauche + "%";
      grain.style.top = haut + "%";
      grain.style.setProperty("--duree", duree + "s");
      grain.style.setProperty("--delai", delai + "s");
      grain.style.setProperty("--derive-x", deriveX + "px");
      grain.style.setProperty("--opacite-max", opaciteMax);

      fragment.appendChild(grain);
    }

    conteneur.appendChild(fragment);
  }

  /**
   * Initialise les poussières dorées de l'écran d'accueil, de la librairie et d'À propos.
   */
  function initialiserPoussieresAmbiantes() {
    remplirPoussieresDorees(document.getElementById("poussieres-accueil-fond"), 12);
    remplirPoussieresDorees(document.getElementById("poussieres-accueil"), 14);
    remplirPoussieresDorees(document.getElementById("poussieres-librairie"), 16);
    remplirPoussieresDorees(document.getElementById("poussieres-apropos"), 14);
  }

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
   * Indique si le visiteur utilise un appareil mobile / tactile.
   */
  function estAppareilMobile() {
    var tactile = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var uaMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    return Boolean(tactile || uaMobile);
  }

  /**
   * Affiche brièvement la petite bulle "Lien copié !" au-dessus du bouton Partager.
   */
  function afficherConfirmationPartage(message) {
    if (!confirmationPartageEl) return;
    if (minuterieConfirmationPartage) {
      clearTimeout(minuterieConfirmationPartage);
    }
    confirmationPartageEl.textContent = message || "Lien copié !";
    confirmationPartageEl.classList.remove("est-cache");
    minuterieConfirmationPartage = setTimeout(function () {
      confirmationPartageEl.classList.add("est-cache");
      minuterieConfirmationPartage = null;
    }, 2200);
  }

  /**
   * Copie un texte dans le presse-papiers (avec méthode de secours si besoin).
   */
  function copierTexteDansPressePapiers(texte) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(texte).then(
        function () {
          afficherConfirmationPartage("Lien copié !");
        },
        function () {
          copierAvecZoneTemporaire(texte);
        }
      );
    } else {
      copierAvecZoneTemporaire(texte);
    }
  }

  function copierAvecZoneTemporaire(texte) {
    var zone = document.createElement("textarea");
    zone.value = texte;
    zone.setAttribute("readonly", "");
    zone.style.position = "fixed";
    zone.style.opacity = "0";
    document.body.appendChild(zone);
    zone.select();
    try {
      document.execCommand("copy");
      afficherConfirmationPartage("Lien copié !");
    } catch (erreur) {
      afficherConfirmationPartage("Copiez l'adresse en haut");
    }
    document.body.removeChild(zone);
  }

  /**
   * Partage le livre actuellement ouvert :
   * - Sur téléphone : ouvre le menu de partage natif (WhatsApp, Instagram, SMS...)
   * - Sur ordinateur (ou si le menu natif est indisponible) : copie le lien + "Lien copié !"
   */
  function partagerLivreActuel() {
    if (!livreSelectionne) return;

    var baseUrl = window.location.href.split("#")[0];
    var urlLivre = baseUrl + "#/livre/" + livreSelectionne.id;
    var titrePartage = livreSelectionne.titre + " — Biblioverse";
    var textePartage = "Explore l'univers « " + livreSelectionne.titre + " » dans la bibliothèque magique Biblioverse :";

    if (estAppareilMobile() && typeof navigator.share === "function") {
      navigator
        .share({
          title: titrePartage,
          text: textePartage,
          url: urlLivre
        })
        .catch(function (erreur) {
          // Si le visiteur ferme simplement la fenêtre de partage, on ne fait rien
          if (erreur && erreur.name === "AbortError") return;
          copierTexteDansPressePapiers(urlLivre);
        });
    } else {
      copierTexteDansPressePapiers(urlLivre);
    }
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
    boutonPartagerEl = document.getElementById("bouton-partager-livre");
    confirmationPartageEl = document.getElementById("confirmation-partage");

    initialiserLiensExternes();
    initialiserPoussieresAmbiantes();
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

    // Bouton "Partager ce livre" dans le coin en bas à gauche de la double page
    if (boutonPartagerEl) {
      boutonPartagerEl.addEventListener("click", partagerLivreActuel);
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
   * Génère automatiquement les étagères, glisse un voile de poussières dorées
   * DERRIÈRE les tranches des livres, et ajoute la lanterne sur la 1re étagère.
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

      // Poussières dorées dans les alcôves (placées derrière les livres grâce au z-index)
      var poussieresEtagereEl = document.createElement("div");
      poussieresEtagereEl.className = "poussieres-conteneur poussieres-etagere";
      poussieresEtagereEl.setAttribute("aria-hidden", "true");
      remplirPoussieresDorees(poussieresEtagereEl, 18);
      etagereEl.appendChild(poussieresEtagereEl);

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
   * Affiche l'aperçu de couverture (ratio 2:3), coupe les poussières dorées
   * et précharge les scènes du livre.
   */
  function ouvrirApercu(livre) {
    livreSelectionne = livre;
    document.body.classList.add("apercu-ouvert");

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
   * Ferme l'aperçu silencieusement et réactive les poussières si on est dans la librairie.
   */
  function fermerApercu() {
    document.body.classList.remove("apercu-ouvert");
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

    if (confirmationPartageEl) {
      confirmationPartageEl.classList.add("est-cache");
    }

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

    // 1. Mention "Réalisé par :" (toujours affichée, "IA" par défaut)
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

    // 2. Mention "Proposé par :" (affichée uniquement si proposePar est renseigné)
    var texteProposePar = "";
    if (Array.isArray(livre.proposePar) && livre.proposePar.length > 0) {
      texteProposePar = livre.proposePar.join(", ").trim();
    } else if (typeof livre.proposePar === "string" && livre.proposePar.trim() !== "") {
      texteProposePar = livre.proposePar.trim();
    }
    var blocPropositionEl = document.getElementById("livre-proposition");
    var proposeParEl = document.getElementById("livre-propose-par");
    if (blocPropositionEl && proposeParEl) {
      if (texteProposePar !== "") {
        proposeParEl.textContent = texteProposePar;
        blocPropositionEl.classList.remove("est-cache");
      } else {
        proposeParEl.textContent = "";
        blocPropositionEl.classList.add("est-cache");
      }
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