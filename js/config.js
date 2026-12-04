/* ==========================================================================
   FICHIER : js/config.js
   RÔLE    : Configuration GÉNÉRALE du site Biblioverse :
             - Mode saisonnier (Noël activable/désactivable en un mot)
             - Liens externes (Instagram & formulaire de proposition)
             - Genres (libellés) & publics conseillés
             - Réglages des étagères (variantes d'images + emplacements en %)
             - Audio (musique librairie, sons livre/page, volumes) & transitions
             - Registre où chaque livre (js/livres/*.js) vient s'enregistrer
   ========================================================================== */

window.CONFIG = {

  /* === ICI TU PEUX MODIFIER : Décoration temporaire de Noël ===
     Mets false après les fêtes pour retirer la guirlande "Joyeuses fêtes" de l'accueil */
  modeNoel: true,

  /* === ICI TU PEUX MODIFIER : Liens vers Instagram et le formulaire de proposition === */
  liens: {
    instagram: "https://www.instagram.com/biblioverse.io/",
    formulaireProposition: "https://docs.google.com/forms/d/e/1FAIpQLSegB1xkBtEIFQ_w4VZ3YWlY3RUCeAESXRw90Yt-acqFFMRC-A/viewform"
  },

  /* === ICI TU PEUX MODIFIER : Genres affichés sur la page de titre === */
  genres: {
    "jeu-video":    { libelle: "Jeu vidéo" },
    "film":         { libelle: "Film" },
    "anime":        { libelle: "Animé" },
    "dessin-anime": { libelle: "Dessin animé" },
    "serie":        { libelle: "Série" },
    "livre":        { libelle: "Livre" }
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
       - x       : position horizontale (resserrée à 11 % d'écart entre la lanterne et la plante)
       - y       : haut du livre
       - hauteur : taille du livre (le bas du livre arrive à y + hauteur) */
    emplacements: [
      // Rangée 1 (haut) -> bas du livre aligné sur la planche (~31.7 % à 32 %)
      { x: 25, y: 8.7,  largeur: 12, hauteur: 23 },
      { x: 36, y: 9,    largeur: 12, hauteur: 23 },
      { x: 47, y: 9,    largeur: 12, hauteur: 23 },
      { x: 58, y: 10.3, largeur: 12, hauteur: 21.5 },

      // Rangée 2 (milieu) -> bas du livre à 39 + 23 = 62 %
      { x: 25, y: 39, largeur: 12, hauteur: 23 },
      { x: 36, y: 39, largeur: 12, hauteur: 23 },
      { x: 47, y: 39, largeur: 12, hauteur: 23 },
      { x: 58, y: 39, largeur: 12, hauteur: 23 },

      // Rangée 3 (bas) -> bas du livre à 69 + 23 = 92 %
      { x: 25, y: 69, largeur: 12, hauteur: 23 },
      { x: 36, y: 69, largeur: 12, hauteur: 23 },
      { x: 47, y: 69, largeur: 12, hauteur: 23 },
      { x: 58, y: 69, largeur: 12, hauteur: 23 }
    ]
  },

  /* === ICI TU PEUX MODIFIER : Transitions et durées === */
  animations: {
    dureeFonduLivreMs: 450,
    transitionParDefaut: "fondu"
  },

  /* === ICI TU PEUX MODIFIER : Réglages audio ===
     - volumeMusique : 0.42 = 42 %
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