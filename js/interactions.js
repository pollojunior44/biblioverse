/* ==========================================================================
   FICHIER : js/interactions.js
   RÔLE    : Gère les actions au clic sur un élément/personnage d'une scène :
             - "son"        : bruitage court
             - "dialogue"   : bulle multi-répliques placée au-dessus de la tête
             - "info"       : fenêtre modale
             - "navigation" : aller vers une autre scène du livre actif
   ========================================================================== */

window.InteractionsManager = (function () {
  var fileActions = [];
  var personnageActuel = null;
  var idLivreActuel = null;

  var repliquesEnCours = [];
  var indexReplique = 0;

  var bulleEl, bulleNomEl, bulleTexteEl, bulleCompteurEl, bulleSuivantEl;
  var modaleFondEl, modaleTitreEl, modaleFigureEl, modaleImageEl, modaleTexteEl;

  /**
   * Récupère les éléments HTML et branche les boutons de fermeture.
   */
  function initialiser() {
    bulleEl = document.getElementById("bulle-dialogue");
    bulleNomEl = document.getElementById("bulle-nom");
    bulleTexteEl = document.getElementById("bulle-texte");
    bulleCompteurEl = document.getElementById("bulle-compteur");
    bulleSuivantEl = document.getElementById("bulle-suivant");

    modaleFondEl = document.getElementById("modale-fond");
    modaleTitreEl = document.getElementById("modale-titre");
    modaleFigureEl = document.getElementById("modale-figure");
    modaleImageEl = document.getElementById("modale-image");
    modaleTexteEl = document.getElementById("modale-texte");

    if (bulleSuivantEl) {
      bulleSuivantEl.addEventListener("click", function (evenement) {
        evenement.stopPropagation();
        avancerDialogue();
      });
    }
    if (bulleEl) {
      bulleEl.addEventListener("click", avancerDialogue);
    }

    var boutonFermer = document.getElementById("modale-fermer");
    var boutonOk = document.getElementById("modale-bouton-ok");

    if (boutonFermer) boutonFermer.addEventListener("click", fermerModaleEtContinuer);
    if (boutonOk) boutonOk.addEventListener("click", fermerModaleEtContinuer);
    if (modaleFondEl) {
      modaleFondEl.addEventListener("click", function (evenement) {
        if (evenement.target === modaleFondEl) fermerModaleEtContinuer();
      });
    }

    document.addEventListener("keydown", function (evenement) {
      if (evenement.key === "Escape") {
        if (modaleFondEl && !modaleFondEl.classList.contains("est-cache")) {
          fermerModaleEtContinuer();
        } else if (bulleEl && !bulleEl.classList.contains("est-cache")) {
          fermerBulle();
          fileActions = [];
        }
      }
    });

    // Recale la bulle si le visiteur tourne son téléphone ou redimensionne la fenêtre
    window.addEventListener("resize", function () {
      if (bulleEl && !bulleEl.classList.contains("est-cache")) {
        positionnerBullePresDuPersonnage();
      }
    });
  }

  /**
   * Lance les actions d'un personnage cliqué dans le livre courant.
   */
  function declencherActions(personnage, idLivre) {
    toutFermer();
    if (!personnage || !Array.isArray(personnage.actions)) return;

    personnageActuel = personnage;
    idLivreActuel = idLivre;
    fileActions = [];

    personnage.actions.forEach(function (action) {
      if (action.type === "son") {
        window.AudioManager.jouerSfx(action.fichier, {
          continuerApresNavigation: Boolean(action.continuerApresNavigation)
        });
      } else {
        fileActions.push(action);
      }
    });

    executerActionSuivante();
  }

  /**
   * Exécute l'action suivante dans la file.
   */
  function executerActionSuivante() {
    if (fileActions.length === 0) return;

    var action = fileActions.shift();

    if (action.type === "dialogue") {
      ouvrirDialogue(action.repliques || []);
    } else if (action.type === "info") {
      ouvrirModale(action);
    } else if (action.type === "navigation") {
      if (action.vers && idLivreActuel) {
        window.Router.allerVersScene(idLivreActuel, action.vers);
      }
    } else {
      console.warn("[Interactions] Type d'action inconnu :", action.type);
      executerActionSuivante();
    }
  }

  function ouvrirDialogue(repliques) {
    if (!repliques.length) {
      executerActionSuivante();
      return;
    }
    repliquesEnCours = repliques;
    indexReplique = 0;
    bulleNomEl.textContent = personnageActuel ? personnageActuel.nom : "";
    bulleEl.classList.remove("est-cache");
    afficherRepliqueCourante();
    positionnerBullePresDuPersonnage();
    bulleSuivantEl.focus({ preventScroll: true });
  }

  function afficherRepliqueCourante() {
    bulleTexteEl.textContent = repliquesEnCours[indexReplique];
    var total = repliquesEnCours.length;
    var numero = indexReplique + 1;
    bulleCompteurEl.textContent = total > 1 ? numero + " / " + total : "";
    bulleSuivantEl.textContent = numero < total ? "Suivant ▸" : "Fermer";
  }

  function avancerDialogue() {
    if (indexReplique < repliquesEnCours.length - 1) {
      indexReplique += 1;
      afficherRepliqueCourante();
      positionnerBullePresDuPersonnage();
    } else {
      fermerBulle();
      executerActionSuivante();
    }
  }

  /**
   * Retrouve le bouton HTML du personnage actif pour mesurer sa hauteur réelle.
   */
  function trouverBoutonPersonnageActuel() {
    var couche = document.getElementById("couche-personnages");
    if (!couche || !personnageActuel) return null;

    var boutons = couche.querySelectorAll(".personnage");
    for (var i = 0; i < boutons.length; i++) {
      var b = boutons[i];
      var bx = parseFloat(b.style.left);
      var by = parseFloat(b.style.top);
      if (Math.abs(bx - personnageActuel.x) < 0.05 && Math.abs(by - personnageActuel.y) < 0.05) {
        return b;
      }
    }
    return null;
  }

  /**
   * Place la bulle juste au-dessus de la tête du personnage (sans couvrir son visage).
   * Si le haut du décor manque de place, décale la bulle à côté ou juste en dessous.
   */
  function positionnerBullePresDuPersonnage() {
    var scene = document.getElementById("scene");
    if (!scene || !bulleEl || !personnageActuel) return;

    var largeurScene = scene.clientWidth;
    var hauteurScene = scene.clientHeight;
    var largeurBulle = bulleEl.offsetWidth;
    var hauteurBulle = bulleEl.offsetHeight;
    var marge = 12;
    var espacement = 10;

    var centreX = (personnageActuel.x / 100) * largeurScene;
    var centreY = (personnageActuel.y / 100) * hauteurScene;

    var boutonPerso = trouverBoutonPersonnageActuel();
    var largeurPerso = boutonPerso
      ? boutonPerso.offsetWidth
      : ((personnageActuel.largeur || 12) / 100) * largeurScene;
    var hauteurPerso = boutonPerso ? boutonPerso.offsetHeight : 0;

    // Estimation de secours si l'image n'a pas encore calculé ses dimensions
    if (hauteurPerso <= 48) {
      if (typeof personnageActuel.hauteur === "number") {
        hauteurPerso = (personnageActuel.hauteur / 100) * hauteurScene;
      } else {
        hauteurPerso = largeurPerso * 1.45;
      }
    }

    var hautDuPerso = centreY - hauteurPerso / 2;
    var basDuPerso = centreY + hauteurPerso / 2;

    // Position idéale : centrée horizontalement, juste au-dessus du sommet de la tête
    var gauche = centreX - largeurBulle / 2;
    var haut = hautDuPerso - hauteurBulle - espacement;

    // Si le personnage est haut dans la scène et que la bulle toucherait le plafond :
    // on la place à droite ou à gauche du personnage (jamais sur son visage)
    if (haut < marge) {
      var bordDroitPerso = centreX + largeurPerso / 2;
      var bordGauchePerso = centreX - largeurPerso / 2;

      if (bordDroitPerso + espacement + largeurBulle <= largeurScene - marge) {
        gauche = bordDroitPerso + espacement;
        haut = Math.max(marge, hautDuPerso);
      } else if (bordGauchePerso - espacement - largeurBulle >= marge) {
        gauche = bordGauchePerso - espacement - largeurBulle;
        haut = Math.max(marge, hautDuPerso);
      } else {
        haut = Math.min(hauteurScene - hauteurBulle - marge, basDuPerso + espacement);
      }
    }

    gauche = Math.max(marge, Math.min(gauche, largeurScene - largeurBulle - marge));
    haut = Math.max(marge, Math.min(haut, hauteurScene - hauteurBulle - marge));

    bulleEl.style.left = Math.round(gauche) + "px";
    bulleEl.style.top = Math.round(haut) + "px";
  }

  function fermerBulle() {
    if (bulleEl) bulleEl.classList.add("est-cache");
  }

  function ouvrirModale(action) {
    modaleTitreEl.textContent = action.titre || (personnageActuel ? personnageActuel.nom : "Information");

    if (action.image) {
      modaleImageEl.src = action.image;
      modaleImageEl.alt = action.titre || "";
      modaleFigureEl.classList.remove("est-cache");
    } else {
      modaleImageEl.src = "";
      modaleFigureEl.classList.add("est-cache");
    }

    modaleTexteEl.innerHTML = "";
    var paragraphes = Array.isArray(action.texte) ? action.texte : [action.texte || ""];
    paragraphes.forEach(function (texte) {
      var p = document.createElement("p");
      p.textContent = texte;
      modaleTexteEl.appendChild(p);
    });

    modaleFondEl.classList.remove("est-cache");
    var boutonFermer = document.getElementById("modale-fermer");
    if (boutonFermer) boutonFermer.focus();
  }

  function fermerModaleEtContinuer() {
    if (modaleFondEl) modaleFondEl.classList.add("est-cache");
    executerActionSuivante();
  }

  function toutFermer() {
    fermerBulle();
    if (modaleFondEl) modaleFondEl.classList.add("est-cache");
    fileActions = [];
  }

  return {
    initialiser: initialiser,
    declencherActions: declencherActions,
    toutFermer: toutFermer
  };
})();