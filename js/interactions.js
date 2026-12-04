/* ==========================================================================
   FICHIER : js/interactions.js
   RÔLE    : Gère les actions au clic sur un élément/personnage d'une scène :
             - "son"        : bruitage court
             - "dialogue"   : bulle multi-répliques placée au-dessus (ou à côté)
             - "choix"      : bulle avec boutons de destination + croix en haut à droite
             - "info"       : fenêtre modale
             - "navigation" : aller vers une autre scène du livre actif
   ========================================================================== */

window.InteractionsManager = (function () {
  var fileActions = [];
  var personnageActuel = null;
  var idLivreActuel = null;

  var repliquesEnCours = [];
  var indexReplique = 0;
  var hauteurMaxDialogue = 0;
  var modeChoix = false;

  var bulleEl, bulleFermerEl, bulleNomEl, bulleTexteEl, bulleChoixEl, bullePiedEl, bulleCompteurEl, bulleSuivantEl;
  var modaleFondEl, modaleTitreEl, modaleFigureEl, modaleImageEl, modaleTexteEl;

  /**
   * Récupère les éléments HTML et branche les boutons de fermeture.
   */
  function initialiser() {
    bulleEl = document.getElementById("bulle-dialogue");
    bulleFermerEl = document.getElementById("bulle-fermer");
    bulleNomEl = document.getElementById("bulle-nom");
    bulleTexteEl = document.getElementById("bulle-texte");
    bulleChoixEl = document.getElementById("bulle-choix");
    bullePiedEl = document.getElementById("bulle-pied");
    bulleCompteurEl = document.getElementById("bulle-compteur");
    bulleSuivantEl = document.getElementById("bulle-suivant");

    modaleFondEl = document.getElementById("modale-fond");
    modaleTitreEl = document.getElementById("modale-titre");
    modaleFigureEl = document.getElementById("modale-figure");
    modaleImageEl = document.getElementById("modale-image");
    modaleTexteEl = document.getElementById("modale-texte");

    if (bulleFermerEl) {
      bulleFermerEl.addEventListener("click", function (evenement) {
        evenement.stopPropagation();
        fermerBulle();
        fileActions = [];
      });
    }

    if (bulleSuivantEl) {
      bulleSuivantEl.addEventListener("click", function (evenement) {
        evenement.stopPropagation();
        if (modeChoix) {
          fermerBulle();
          fileActions = [];
        } else {
          avancerDialogue();
        }
      });
    }

    if (bulleEl) {
      bulleEl.addEventListener("click", function () {
        // En mode choix, on évite de fermer par erreur si on clique à côté d'un bouton
        if (!modeChoix) {
          avancerDialogue();
        }
      });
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
        if (!modeChoix) {
          hauteurMaxDialogue = mesurerHauteurMaxDialogue();
        }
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
    } else if (action.type === "choix") {
      ouvrirChoix(action);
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

  /**
   * Mesure la hauteur maximale de la bulle sur toutes les répliques du dialogue.
   * Ainsi, les bulles 1/2, 2/2... restent toutes ancrées au même endroit sans saut.
   */
  function mesurerHauteurMaxDialogue() {
    if (!bulleEl || !repliquesEnCours.length) return 0;

    var texteSauvegarde = bulleTexteEl.textContent;
    var compteurSauvegarde = bulleCompteurEl.textContent;
    var boutonSauvegarde = bulleSuivantEl.textContent;

    var hauteurMax = 0;
    var total = repliquesEnCours.length;

    for (var i = 0; i < total; i++) {
      bulleTexteEl.textContent = repliquesEnCours[i];
      bulleCompteurEl.textContent = total > 1 ? (i + 1) + " / " + total : "";
      bulleSuivantEl.textContent = i < total - 1 ? "Suivant ▸" : "Fermer";

      if (bulleEl.offsetHeight > hauteurMax) {
        hauteurMax = bulleEl.offsetHeight;
      }
    }

    bulleTexteEl.textContent = texteSauvegarde;
    bulleCompteurEl.textContent = compteurSauvegarde;
    bulleSuivantEl.textContent = boutonSauvegarde;

    return hauteurMax;
  }

  function ouvrirDialogue(repliques) {
    if (!repliques.length) {
      executerActionSuivante();
      return;
    }

    modeChoix = false;
    bulleEl.classList.remove("est-choix");
    if (bulleFermerEl) bulleFermerEl.classList.add("est-cache");
    if (bullePiedEl) bullePiedEl.classList.remove("est-cache");
    if (bulleChoixEl) {
      bulleChoixEl.innerHTML = "";
      bulleChoixEl.classList.add("est-cache");
    }

    repliquesEnCours = repliques;
    indexReplique = 0;
    bulleNomEl.textContent = personnageActuel ? personnageActuel.nom : "";
    bulleEl.classList.remove("est-cache");
    afficherRepliqueCourante();
    hauteurMaxDialogue = mesurerHauteurMaxDialogue();
    positionnerBullePresDuPersonnage();
    bulleSuivantEl.focus({ preventScroll: true });
  }

  /**
   * Ouvre une bulle contenant une question, des boutons de choix et une croix en haut à droite.
   */
  function ouvrirChoix(action) {
    var options = Array.isArray(action.options) ? action.options : [];
    if (!options.length || !bulleChoixEl) {
      executerActionSuivante();
      return;
    }

    modeChoix = true;
    hauteurMaxDialogue = 0;
    bulleEl.classList.add("est-choix");

    // Affiche la croix en haut à droite et masque le bouton du bas
    if (bulleFermerEl) {
      var texteFermeture = action.libelleFermer || "Fermer";
      bulleFermerEl.setAttribute("aria-label", texteFermeture);
      bulleFermerEl.title = texteFermeture;
      bulleFermerEl.classList.remove("est-cache");
    }
    if (bullePiedEl) {
      bullePiedEl.classList.add("est-cache");
    }

    bulleNomEl.textContent = action.titre || (personnageActuel ? personnageActuel.nom : "");
    bulleTexteEl.textContent = action.texte || "";
    bulleCompteurEl.textContent = "";

    // Génère un bouton par destination/option proposée
    bulleChoixEl.innerHTML = "";
    options.forEach(function (option) {
      var bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "bulle-choix-bouton";
      bouton.textContent = option.libelle || "Choisir";

      bouton.addEventListener("click", function (evenement) {
        evenement.stopPropagation();

        // Bruitage optionnel lié au choix sélectionné
        if (option.son) {
          window.AudioManager.jouerSfx(option.son, {
            continuerApresNavigation: Boolean(option.continuerApresNavigation)
          });
        }

        fermerBulle();
        fileActions = [];

        if (option.vers && idLivreActuel) {
          window.Router.allerVersScene(idLivreActuel, option.vers);
        }
      });

      bulleChoixEl.appendChild(bouton);
    });

    bulleChoixEl.classList.remove("est-cache");
    bulleEl.classList.remove("est-cache");
    positionnerBullePresDuPersonnage();

    var premierBouton = bulleChoixEl.querySelector(".bulle-choix-bouton");
    if (premierBouton) {
      premierBouton.focus({ preventScroll: true });
    }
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
   * Place la bulle au-dessus du personnage si toute la conversation y tient,
   * sinon sur le côté (légèrement remontée) pour garder toutes les répliques au même endroit.
   */
  function positionnerBullePresDuPersonnage() {
    var scene = document.getElementById("scene");
    if (!scene || !bulleEl || !personnageActuel) return;

    var largeurScene = scene.clientWidth;
    var hauteurScene = scene.clientHeight;
    var largeurBulle = bulleEl.offsetWidth;
    var hauteurBulle = bulleEl.offsetHeight;
    var hauteurReference = (!modeChoix && hauteurMaxDialogue > hauteurBulle)
      ? hauteurMaxDialogue
      : hauteurBulle;

    var marge = 12;
    // Marge haute plus confortable pour ne pas coller la bulle au plafond ni à la barre du haut
    var margeHaut = 52;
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
    var hautTest = hautDuPerso - hauteurReference - espacement;
    var haut = hautDuPerso - hauteurBulle - espacement;

    // Si la réplique la plus longue ne tient pas au-dessus de la tête,
    // on place toute la conversation sur le côté, légèrement remontée
    if (hautTest < margeHaut) {
      var bordDroitPerso = centreX + largeurPerso / 2;
      var bordGauchePerso = centreX - largeurPerso / 2;
      var hautCote = Math.max(margeHaut, hautDuPerso - Math.round(hauteurReference * 0.4));

      if (bordDroitPerso + espacement + largeurBulle <= largeurScene - marge) {
        gauche = bordDroitPerso + espacement;
        haut = hautCote;
      } else if (bordGauchePerso - espacement - largeurBulle >= marge) {
        gauche = bordGauchePerso - espacement - largeurBulle;
        haut = hautCote;
      } else {
        haut = Math.min(hauteurScene - hauteurBulle - marge, basDuPerso + espacement);
      }
    }

    var plafond = Math.min(margeHaut, Math.max(marge, hauteurScene - hauteurBulle - marge));
    gauche = Math.max(marge, Math.min(gauche, largeurScene - largeurBulle - marge));
    haut = Math.max(plafond, Math.min(haut, hauteurScene - hauteurBulle - marge));

    bulleEl.style.left = Math.round(gauche) + "px";
    bulleEl.style.top = Math.round(haut) + "px";
  }

  function fermerBulle() {
    modeChoix = false;
    hauteurMaxDialogue = 0;
    if (bulleEl) {
      bulleEl.classList.remove("est-choix");
      bulleEl.classList.add("est-cache");
    }
    if (bulleFermerEl) bulleFermerEl.classList.add("est-cache");
    if (bullePiedEl) bullePiedEl.classList.remove("est-cache");
    if (bulleChoixEl) {
      bulleChoixEl.innerHTML = "";
      bulleChoixEl.classList.add("est-cache");
    }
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