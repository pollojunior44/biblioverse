/* ==========================================================================
   FICHIER : js/config.js
   RÔLE    : Configuration GÉNÉRALE du site Biblioverse :
             - Genres et couleurs de marque-page
             - Publics conseillés
             - Réglages des étagères (variantes d'images + emplacements en %)
             - Audio (musique librairie, sons livre/page, volumes) & transitions
             - Registre où chaque livre (js/livres/*.js) vient s'enregistrer
   ========================================================================== */

window.CONFIG = {

  /* === ICI TU PEUX MODIFIER : Genres et couleur du marque-page === */
  genres: {
    "jeu-video":    { libelle: "Jeu vidéo",    couleurMarquePage: "#2b6e52" },
    "film":         { libelle: "Film",         couleurMarquePage: "#8c2d2d" },
    "anime":        { libelle: "Animé",        couleurMarquePage: "#a84c82" },
    "dessin-anime": { libelle: "Dessin animé", couleurMarquePage: "#b86b28" },
    "serie":        { libelle: "Série",        couleurMarquePage: "#2e4e7e" },
    "livre":        { libelle: "Livre",        couleurMarquePage: "#8c622b" }
  },

  /* === ICI TU PEUX MODIFIER : Publics conseillés === */
  publics: {
    "tout-public": "Tout public",
    "12+": "12+",
    "16+": "16+",
    "18+": "18+"
  },

  /* === ICI TU PEUX MODIFIER : Réglages des étagères de la librairie === */
  etageres: {
    /* Image(s) d'étagère utilisée(s) à tour de rôle quand la bibliothèque grandit */
    variantes: [
      "img/librairie/etagere-1.jpg"
    ],

    /* Emplacements des tranches (en % de l'image d'étagère) :
       - x       : position horizontale (entre la lanterne à gauche et la plante à droite)
       - y       : haut du livre
       - hauteur : taille du livre (le bas du livre arrive à y + hauteur) */
    emplacements: [
      // Rangée 1 (haut) -> bas du livre à 9 + 23 = 32 %
      { x: 24, y: 9,  largeur: 12, hauteur: 23 },
      { x: 38, y: 9,  largeur: 12, hauteur: 23 },
      { x: 52, y: 9,  largeur: 12, hauteur: 23 },
      { x: 66, y: 9,  largeur: 12, hauteur: 23 },

      // Rangée 2 (milieu) -> bas du livre à 39 + 23 = 62 %
      { x: 24, y: 39, largeur: 12, hauteur: 23 },
      { x: 38, y: 39, largeur: 12, hauteur: 23 },
      { x: 52, y: 39, largeur: 12, hauteur: 23 },
      { x: 66, y: 39, largeur: 12, hauteur: 23 },

      // Rangée 3 (bas) -> bas du livre à 69 + 23 = 92 %
      { x: 24, y: 69, largeur: 12, hauteur: 23 },
      { x: 38, y: 69, largeur: 12, hauteur: 23 },
      { x: 52, y: 69, largeur: 12, hauteur: 23 },
      { x: 66, y: 69, largeur: 12, hauteur: 23 }
    ]
  },

  /* === ICI TU PEUX MODIFIER : Transitions et durées === */
  animations: {
    dureeFonduLivreMs: 450,
    transitionParDefaut: "fondu"
  },

  /* === ICI TU PEUX MODIFIER : Réglages audio ===
     - volumeMusique : 0.42 = 42 % (monte à 0.48 ou descends à 0.38 selon ton oreille)
     - volumeSfx     : 0.80 = 80 % (bruitages : livre, page, pas, cocotte...) */
  audio: {
    volumeMusique: 0.42,
    volumeSfx: 0.8,
    dureeFonduMs: 750,
    musiqueLibrairie: "audio/theme.mp3",
    sonLivre: "audio/book.mp3",
    sonPage: "audio/page.mp3"
  }
};

/* ==========================================================================
   REGISTRE DES LIVRES
   ========================================================================== */
window.LIVRES_LISTE = [];
window.LIVRES_PAR_ID = {};

window.enregistrerLivre = function (livre) {
  if (!livre || !livre.id) {
    console.warn("[Config] Livre ignoré : champ 'id' manquant.");
    return;
  }
  window.LIVRES_LISTE.push(livre);
  window.LIVRES_PAR_ID[livre.id] = livre;
};