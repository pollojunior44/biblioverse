/* ==========================================================================
   FICHIER : js/livres/harry-potter.js
   RÔLE    : Livre de test #2 — Harry Potter (genre : film)
   ========================================================================== */

window.enregistrerLivre({
  id: "harry-potter",
  titre: "Harry Potter",
  accroche: "De la chaleur de la salle commune de Gryffondor aux cachots des potions.",
  genre: "film",
  publicConseille: "12+",

  /* Créateur(s) : "IA" par défaut, remplaçable par "@pseudo" ou ["@pseudo1", "@pseudo2"] */
  realisePar: "IA pour l'instant",

  tranche: "img/livres/harry-potter/tranche.png",
  /* Hauteur sur l'étagère (0.88 = 12 % plus petit que la taille max, épaisseur conservée) */
  hauteurTranche: 0.88,
  couverture: "img/livres/harry-potter/couverture.png",
  couleurFondu: "#240c0c",
  couleurBadgeGenre: "#9e2b25",   // Optionnel (si absent -> fond blanc, texte noir)
  couleurMarquePage: "#9e2b25",   // Optionnel (si absent -> fond blanc, texte noir)
  transition: "fondu",

  /* Musique jouée dès la double page d'ouverture (se poursuit dans Gryffondor) */
  musique: "audio/livres/harry-potter/theme-gryffondor.mp3",

  theme: {
    fond: "#1f0e0e",
    surface: "#f7eedb",
    texte: "#2c1714",
    accent: "#9e2b25",
    policeTitre: '"Georgia", serif',
    policeTexte: 'system-ui, sans-serif'
  },

  sceneEntree: "gryffondor",

  scenes: {
    gryffondor: {
      nom: "Salle commune de Gryffondor",
      image: "img/livres/harry-potter/gryffondor.jpeg",
      musique: "audio/livres/harry-potter/theme-gryffondor.mp3",
      personnages: [
        {
          id: "harry",
          nom: "Harry Potter",
          alt: "Harry debout sur le tapis de la salle commune",
          image: "img/livres/harry-potter/harry.png",
          /* Pieds posés sur le tapis rouge sans masquer le canapé ni le fantôme */
          x: 53, y: 71, largeur: 13.8, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Rien de tel que le feu de cheminée après une journée de cours.",
                "Attention, le cours de potions commence bientôt par la porte à droite !"
              ]
            }
          ]
        },
        {
          /* Zone cliquable sans image posée directement sur le fantôme peint */
          id: "fantome-nick",
          nom: "Nick Quasi-Sans-Tête",
          alt: "Le fantôme de Gryffondor flottant au-dessus du canapé",
          x: 39.5, y: 43, largeur: 10.5, hauteur: 20, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Bonsoir, jeune sorcier ! Quel plaisir de voir de nouveaux visages au coin du feu.",
                "Si vous descendez aux cachots par l'arche à droite, couvrez-vous bien : l'air y est glacial !"
              ]
            }
          ]
        },
        {
          /* Zone cliquable sans image posée pile sur l'ouverture voûtée à droite */
          id: "porte-potions",
          nom: "Descendre en Salle de potions",
          alt: "Ouverture de la porte menant aux cachots",
          x: 91, y: 51, largeur: 13, hauteur: 68, zIndex: 1,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/harry-potter/walk.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "potions" }
          ]
        }
      ]
    },

    potions: {
      nom: "Salle de potions",
      image: "img/livres/harry-potter/salle-potions.jpeg",
      musique: "audio/livres/harry-potter/theme-potions.mp3",
      personnages: [
        {
          id: "rogue",
          nom: "Severus Rogue",
          alt: "Le professeur Rogue les bras croisés dans les cachots",
          image: "img/livres/harry-potter/rogue.png",
          /* Debout dans l'allée dallée centrale, stature adulte cohérente face à Harry */
          x: 61, y: 68, largeur: 16.5, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Pas de gestes stupides avec votre baguette… Écrasez la fève de Sopophorus avec le plat du couteau, ne la coupez pas.",
                "Lorsque votre chaudron aura cessé de fumer, remontez à votre tour par l'ouverture à droite. Sans traîner."
              ]
            }
          ]
        },
        {
          /* Zone cliquable sans image sur l'ouverture voûtée éclairée à la torche à droite */
          id: "retour-gryffondor",
          nom: "Remonter à Gryffondor",
          alt: "Ouverture de la porte remontant vers la salle commune",
          x: 90.5, y: 50, largeur: 14, hauteur: 70, zIndex: 1,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/harry-potter/walk.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "gryffondor" }
          ]
        }
      ]
    }
  }
});