/* ==========================================================================
   FICHIER : js/livres/zelda.js
   RÔLE    : Livre de test #1 — The Legend of Zelda (genre : jeu vidéo)
   ========================================================================== */

window.enregistrerLivre({
  id: "zelda",
  titre: "The Legend of Zelda",
  accroche: "Des plaines paisibles de Cocorico jusqu'aux remparts de la Citadelle d'Hyrule.",
  genre: "jeu-video",
  publicConseille: "tout-public",

  /* Créateur(s) : "IA" par défaut, remplaçable par "@pseudo" ou ["@pseudo1", "@pseudo2"] */
  realisePar: "IA pour l'instant",

  tranche: "img/livres/zelda/tranche.png",
  couverture: "img/livres/zelda/couverture.png",
  couleurBadgeGenre: "#2b7a4b",   // Optionnel (si absent -> fond blanc, texte noir)
  couleurMarquePage: "#2b7a4b",   // Optionnel (si absent -> fond blanc, texte noir)
  transition: "fondu",            // Fondu doux lors des déplacements avec Epona

  /* Musique jouée dès la double page d'ouverture (se poursuit dans Cocorico) */
  musique: "audio/livres/zelda/theme-cocorico.mp3",

  theme: {
    fond: "#0f2419",
    surface: "#f4f1e1",
    texte: "#1b2b20",
    accent: "#2b7a4b",
    policeTitre: '"Georgia", serif',
    policeTexte: 'system-ui, sans-serif'
  },

  sceneEntree: "cocorico",

  scenes: {
    cocorico: {
      nom: "Village Cocorico",
      image: "img/livres/zelda/cocorico.jpeg",
      musique: "audio/livres/zelda/theme-cocorico.mp3",
      personnages: [
        {
          id: "link",
          nom: "Link",
          alt: "Link vêtu de vert",
          image: "img/livres/zelda/link.png",
          /* Pieds posés au bas des marches sur la place sablonneuse */
          x: 39, y: 76, largeur: 10.5, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "..."
              ]
            }
          ]
        },
        {
          id: "poule",
          nom: "Cocotte",
          alt: "Une cocotte blanche",
          image: "img/livres/zelda/poule.png",
          /* Proportionnée aux poules du décor, au premier plan du chemin */
          x: 50, y: 86, largeur: 4.2, zIndex: 3,
          actions: [
            { type: "son", fichier: "audio/livres/zelda/cocotte.mp3" },
            {
              type: "info",
              titre: "Avertissement du village",
              image: "img/livres/zelda/poule.png",
              texte: ["Règle numéro 1 d'Hyrule : ne jamais embêter les cocottes."]
            }
          ]
        },
        {
          id: "panneau-citadelle",
          nom: "Epona",
          alt: "Cheval du nom d'Épona emmenant à la Citadelle",
          image: "img/livres/zelda/epona.png",
          /* Sabots sur le chemin de terre à droite, taille cheval cohérente face à Link */
          x: 61, y: 66, largeur: 14.5, zIndex: 1,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/zelda/epona.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "citadelle" }
          ]
        }
      ]
    },

    citadelle: {
      nom: "Citadelle d'Hyrule",
      image: "img/livres/zelda/citadelle.jpeg",
      musique: "audio/livres/zelda/theme-citadelle.mp3",
      personnages: [
        {
          id: "link-citadelle",
          nom: "Link",
          alt: "Link devant la Citadelle",
          image: "img/livres/zelda/link.png",
          /* Aligné sur l'échelle des habitants peints, devant le bassin sans masquer les jets */
          x: 43, y: 81, largeur: 9.2, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: ["..."]
            }
          ]
        },
        {
          id: "retour-cocorico",
          nom: "Epona",
          alt: "Le cheval du nom d'Épona emmenant à Cocorico",
          image: "img/livres/zelda/epona.png",
          /* Sur l'espace dégagé de la place vers la grande arche de sortie, sans couvrir les passants */
          x: 64, y: 76, largeur: 12.5, zIndex: 1,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/zelda/epona.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "cocorico" }
          ]
        }
      ]
    }
  }
});