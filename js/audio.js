/* ==========================================================================
   FICHIER : js/audio.js
   RÔLE    : Gère toute la partie sonore du site :
             - Déblocage de l'audio au clic sur l'écran d'accueil
             - Musique en boucle (librairie + livres) avec fondu enchaîné propre
             - Pause automatique quand on verrouille le téléphone ou change d'onglet
             - Bruitages courts (SFX) coupés au changement de scène
               (sauf si continuerApresNavigation: true)
             - Contrôleur de volume déroulant mémorisé dans localStorage
   ========================================================================== */

window.AudioManager = (function () {
  var CLE_STOCKAGE_MUET = "livre_interactif_muet";
  var CLE_STOCKAGE_VOLUME = "livre_interactif_volume";

  var estMuet = false;
  var niveauVolume = 1;
  var estDebloque = false;
  var lecteurMusique = null;
  var pisteActuelle = "";
  var minuterieFondu = null;
  var reprendreAuRetour = false;
  var sfxActifs = [];

  var conteneurSonEl, boutonSonEl, panneauVolumeEl, curseurEl, valeurVolumeEl, boutonMuetRapideEl;

  /**
   * Initialise le contrôleur de volume, restaure les préférences et
   * surveille la mise en veille / le changement d'onglet sur téléphone.
   */
  function initialiser() {
    estMuet = lirePreferenceMuet();
    niveauVolume = lirePreferenceVolume();

    conteneurSonEl = document.getElementById("conteneur-son");
    boutonSonEl = document.getElementById("bouton-son");
    panneauVolumeEl = document.getElementById("panneau-volume");
    curseurEl = document.getElementById("curseur-volume");
    valeurVolumeEl = document.getElementById("valeur-volume");
    boutonMuetRapideEl = document.getElementById("bouton-muet-rapide");

    if (boutonSonEl) {
      boutonSonEl.addEventListener("click", function (evenement) {
        evenement.stopPropagation();
        basculerPanneauVolume();
      });
    }

    if (curseurEl) {
      curseurEl.addEventListener("input", function () {
        definirVolumeGeneral(parseInt(curseurEl.value, 10) / 100);
      });
    }

    if (boutonMuetRapideEl) {
      boutonMuetRapideEl.addEventListener("click", basculerMuet);
    }

    document.addEventListener("click", function (evenement) {
      if (
        panneauVolumeEl &&
        !panneauVolumeEl.classList.contains("est-cache") &&
        conteneurSonEl &&
        !conteneurSonEl.contains(evenement.target)
      ) {
        fermerPanneauVolume();
      }
    });

    document.addEventListener("keydown", function (evenement) {
      if (evenement.key === "Escape") {
        fermerPanneauVolume();
      }
    });

    // Coupe le son dès que l'écran est verrouillé ou que l'utilisateur quitte l'onglet
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        mettreEnPauseArrierePlan();
      } else {
        reprendreDepuisArrierePlan();
      }
    });
    window.addEventListener("pagehide", mettreEnPauseArrierePlan);
    window.addEventListener("pageshow", function () {
      if (!document.hidden) {
        reprendreDepuisArrierePlan();
      }
    });

    mettreAJourInterfaceSon();
  }

  /**
   * Met la musique et les bruitages en pause lors du verrouillage du téléphone.
   */
  function mettreEnPauseArrierePlan() {
    arreterTousLesSfx(true);

    if (minuterieFondu) {
      clearInterval(minuterieFondu);
      minuterieFondu = null;
    }

    if (lecteurMusique && !lecteurMusique.paused && pisteActuelle) {
      reprendreAuRetour = true;
      lecteurMusique.pause();
    }
  }

  /**
   * Relance la musique en douceur lorsque le visiteur déverrouille son écran.
   */
  function reprendreDepuisArrierePlan() {
    if (!reprendreAuRetour || !estDebloque || !lecteurMusique || !pisteActuelle) {
      return;
    }
    reprendreAuRetour = false;

    if (estMuet || niveauVolume === 0) return;

    var volumeCible = obtenirVolumeMusiqueEffectif();
    lecteurMusique.volume = 0;

    var promesse = lecteurMusique.play();
    if (promesse && typeof promesse.then === "function") {
      promesse
        .then(function () {
          animerVolume(lecteurMusique, 0, volumeCible, 500);
        })
        .catch(function () {});
    }
  }

  function basculerPanneauVolume() {
    if (!panneauVolumeEl || !boutonSonEl) return;
    if (!panneauVolumeEl.classList.contains("est-cache")) {
      fermerPanneauVolume();
    } else {
      panneauVolumeEl.classList.remove("est-cache");
      boutonSonEl.setAttribute("aria-expanded", "true");
    }
  }

  function fermerPanneauVolume() {
    if (panneauVolumeEl && boutonSonEl) {
      panneauVolumeEl.classList.add("est-cache");
      boutonSonEl.setAttribute("aria-expanded", "false");
    }
  }

  function lirePreferenceMuet() {
    try {
      return window.localStorage.getItem(CLE_STOCKAGE_MUET) === "true";
    } catch (erreur) {
      return false;
    }
  }

  function lirePreferenceVolume() {
    try {
      var valeur = parseFloat(window.localStorage.getItem(CLE_STOCKAGE_VOLUME));
      if (!isNaN(valeur) && valeur >= 0 && valeur <= 1) return valeur;
    } catch (erreur) {}
    return 1;
  }

  function sauvegarderPreferences() {
    try {
      window.localStorage.setItem(CLE_STOCKAGE_MUET, estMuet ? "true" : "false");
      window.localStorage.setItem(CLE_STOCKAGE_VOLUME, String(niveauVolume));
    } catch (erreur) {}
  }

  function definirVolumeGeneral(nouveauNiveau) {
    niveauVolume = Math.max(0, Math.min(1, nouveauNiveau));
    estMuet = niveauVolume === 0;
    sauvegarderPreferences();
    appliquerVolumeEnCours();
    mettreAJourInterfaceSon();
  }

  function basculerMuet() {
    estMuet = !estMuet;
    if (!estMuet && niveauVolume === 0) niveauVolume = 0.7;
    sauvegarderPreferences();
    appliquerVolumeEnCours();
    mettreAJourInterfaceSon();
  }

  function appliquerVolumeEnCours() {
    if (minuterieFondu) {
      clearInterval(minuterieFondu);
      minuterieFondu = null;
    }
    if (lecteurMusique && !lecteurMusique.paused) {
      lecteurMusique.volume = obtenirVolumeMusiqueEffectif();
    }
    var volSfx = obtenirVolumeSfxEffectif();
    sfxActifs.forEach(function (entree) {
      entree.audio.volume = volSfx;
    });
  }

  function mettreAJourInterfaceSon() {
    var pourcentage = estMuet ? 0 : Math.round(niveauVolume * 100);
    var sonCoupe = pourcentage === 0;

    // Affiche le médaillon en mode grisé/barré dès que le son est coupé à 0 %
    if (boutonSonEl) {
      boutonSonEl.classList.toggle("est-muet", sonCoupe);
      boutonSonEl.title = sonCoupe
        ? "Son coupé — Régler le volume"
        : "Régler le volume (" + pourcentage + " %)";
      boutonSonEl.setAttribute(
        "aria-label",
        sonCoupe
          ? "Son coupé — Ouvrir le contrôleur de volume"
          : "Ouvrir le contrôleur de volume (" + pourcentage + " %)"
      );
    }

    if (curseurEl) curseurEl.value = String(pourcentage);
    if (valeurVolumeEl) valeurVolumeEl.textContent = pourcentage + " %";
    if (boutonMuetRapideEl) {
      boutonMuetRapideEl.textContent = estMuet ? "Rétablir le son" : "Couper le son";
    }
  }

  /**
   * Prépare le lecteur musical au clic sur "Entrer dans la librairie".
   */
  function debloquerAudio() {
    estDebloque = true;
    if (!lecteurMusique) {
      lecteurMusique = new Audio();
      lecteurMusique.loop = true;
      lecteurMusique.preload = "auto";
    }
  }

  /**
   * Change la musique de fond (librairie <-> livre <-> scènes) avec fondu sortant puis entrant.
   */
  function changerMusique(cheminFichier) {
    if (!estDebloque) return;
    if (!cheminFichier) {
      arreterMusiqueEnFondu();
      return;
    }

    if (cheminFichier === pisteActuelle) return;
    pisteActuelle = cheminFichier;

    if (document.hidden) {
      reprendreAuRetour = true;
      if (lecteurMusique) {
        lecteurMusique.pause();
        lecteurMusique.src = cheminFichier;
      }
      return;
    }

    var dureeFondu = (window.CONFIG.audio && window.CONFIG.audio.dureeFonduMs) || 750;

    if (lecteurMusique && !lecteurMusique.paused && lecteurMusique.src) {
      animerVolume(lecteurMusique, lecteurMusique.volume, 0, dureeFondu, function () {
        if (pisteActuelle !== cheminFichier) return;
        lecteurMusique.pause();
        lancerNouvellePiste(cheminFichier, dureeFondu);
      });
    } else {
      lancerNouvellePiste(cheminFichier, dureeFondu);
    }
  }

  /**
   * Arrête la musique en cours avec un fondu sortant (si un livre n'a pas de musique).
   */
  function arreterMusiqueEnFondu() {
    pisteActuelle = "";
    reprendreAuRetour = false;
    if (!lecteurMusique || lecteurMusique.paused) return;

    var dureeFondu = (window.CONFIG.audio && window.CONFIG.audio.dureeFonduMs) || 700;
    animerVolume(lecteurMusique, lecteurMusique.volume, 0, dureeFondu, function () {
      if (pisteActuelle !== "") return;
      lecteurMusique.pause();
      lecteurMusique.currentTime = 0;
    });
  }

  function lancerNouvellePiste(cheminFichier, dureeFondu) {
    var volumeCible = obtenirVolumeMusiqueEffectif();

    lecteurMusique.src = cheminFichier;
    lecteurMusique.volume = 0;

    lecteurMusique.onerror = function () {
      if (pisteActuelle === cheminFichier) pisteActuelle = "";
      console.warn("[Audio] Fichier musique introuvable :", cheminFichier);
    };

    var promesse = lecteurMusique.play();
    if (promesse && typeof promesse.then === "function") {
      promesse
        .then(function () {
          if (pisteActuelle === cheminFichier) {
            animerVolume(lecteurMusique, 0, volumeCible, dureeFondu);
          }
        })
        .catch(function (erreur) {
          if (pisteActuelle === cheminFichier) pisteActuelle = "";
          console.warn("[Audio] Lecture musique impossible :", erreur.message);
        });
    }
  }

  function animerVolume(lecteur, depart, arrivee, dureeMs, callbackFin) {
    if (minuterieFondu) {
      clearInterval(minuterieFondu);
      minuterieFondu = null;
    }
    var etapes = 20;
    var intervalle = Math.max(15, Math.floor(dureeMs / etapes));
    var compteur = 0;

    minuterieFondu = setInterval(function () {
      compteur += 1;
      var progression = Math.min(1, compteur / etapes);
      lecteur.volume = Math.max(0, Math.min(1, depart + (arrivee - depart) * progression));
      if (progression >= 1) {
        clearInterval(minuterieFondu);
        minuterieFondu = null;
        if (typeof callbackFin === "function") callbackFin();
      }
    }, intervalle);
  }

  /**
   * Joue un bruitage court (SFX).
   */
  function jouerSfx(cheminFichier, options) {
    if (!estDebloque || !cheminFichier || document.hidden) return;

    var sfx = new Audio(cheminFichier);
    sfx.volume = obtenirVolumeSfxEffectif();

    var entree = {
      audio: sfx,
      persistant: Boolean(options && options.continuerApresNavigation)
    };
    sfxActifs.push(entree);

    function retirer() {
      var i = sfxActifs.indexOf(entree);
      if (i !== -1) sfxActifs.splice(i, 1);
    }

    sfx.onended = retirer;
    sfx.onerror = function () {
      retirer();
      console.warn("[Audio] Bruitage introuvable :", cheminFichier);
    };

    var promesse = sfx.play();
    if (promesse && typeof promesse.catch === "function") {
      promesse.catch(function () { retirer(); });
    }
  }

  /**
   * Coupe instantanément les bruitages en cours (sauf ceux persistants).
   */
  function arreterTousLesSfx(forcerTout) {
    var aConserver = [];
    sfxActifs.forEach(function (entree) {
      if (!forcerTout && entree.persistant) {
        aConserver.push(entree);
      } else {
        try {
          entree.audio.pause();
          entree.audio.currentTime = 0;
        } catch (erreur) {}
      }
    });
    sfxActifs = aConserver;
  }

  function obtenirVolumeMusiqueEffectif() {
    if (estMuet) return 0;
    var base = (window.CONFIG.audio && window.CONFIG.audio.volumeMusique) || 0.42;
    return Math.max(0, Math.min(1, base * niveauVolume));
  }

  function obtenirVolumeSfxEffectif() {
    if (estMuet) return 0;
    var base = (window.CONFIG.audio && window.CONFIG.audio.volumeSfx) || 0.8;
    return Math.max(0, Math.min(1, base * niveauVolume));
  }

  return {
    initialiser: initialiser,
    debloquerAudio: debloquerAudio,
    changerMusique: changerMusique,
    arreterMusiqueEnFondu: arreterMusiqueEnFondu,
    jouerSfx: jouerSfx,
    arreterTousLesSfx: arreterTousLesSfx
  };
})();