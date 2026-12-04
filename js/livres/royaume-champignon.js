/* ==========================================================================
   FICHIER : js/livres/royaume-champignon.js
   RÔLE    : Livre « Royaume Champignon » (genre : jeu vidéo)
             1 scène pour l'instant : le château de la princesse Peach.
   POUR AJOUTER UNE SCÈNE PLUS TARD :
             copie un bloc de scène dans « scenes », donne-lui un nouvel identifiant,
             puis ajoute une zone de navigation { type: "navigation", vers: "..." }.
   ========================================================================== */

window.enregistrerLivre({
  id: "royaume-champignon",
  titre: "Royaume Champignon",
  accroche: "Dirigée par la princesse Peach, ce royaume mêle collines verdoyantes, tuyaux verts, châteaux et menaces récurrentes de Bowser",
  genre: "jeu-video",
  publicConseille: "tout-public",

  /* Créateur(s) : "IA" par défaut, remplaçable par "@pseudo" ou ["@pseudo1", "@pseudo2"] */
  realisePar: "IA pour l'instant",

  /* Abonné ayant proposé ce livre : écris son pseudo entre les guillemets (ex: "@pseudo") */
  proposePar: "Lulu",

  tranche: "img/livres/royaume-champignon/tranche.png",
  couverture: "img/livres/royaume-champignon/couverture.png",
  couleurBadgeGenre: "#d9402f",   // Optionnel (si absent -> fond blanc, texte noir)
  couleurMarquePage: "#d9402f",   // Optionnel (si absent -> fond blanc, texte noir)
  transition: "fondu",

  /* Musique jouée dès la double page d'ouverture (se poursuit dans le château) */
  musique: "audio/livres/royaume-champignon/theme-chateau-peach.mp3",

  /* Couleurs de l'intérieur du livre : bleu ciel profond, rouge champignon */
  theme: {
    fond: "#12263f",
    surface: "#fff7e6",
    texte: "#26283a",
    accent: "#d9402f",
    policeTitre: '"Georgia", serif',
    policeTexte: 'system-ui, sans-serif'
  },

  sceneEntree: "chateau-peach",

  scenes: {
    "chateau-peach": {
      nom: "Château de la princesse Peach",
      image: "img/livres/royaume-champignon/chateau-peach.jpeg",
      musique: "audio/livres/royaume-champignon/theme-chateau-peach.mp3",
      personnages: [
        {
          id: "mario",
          nom: "Mario",
          alt: "Mario, casquette rouge et salopette bleue",
          image: "img/livres/royaume-champignon/mario.png",
          /* À gauche du pont, pieds posés sur le chemin de terre devant le château */
          x: 31, y: 73, largeur: 8, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Bienvenue au Royaume Champignon !",
                "Le château de la princesse, c'est juste là, de l'autre côté du pont.",
                "Mamma mia, quelle belle journée pour partir à l'aventure !"
              ]
            }
          ]
        },
        {
          id: "peach",
          nom: "Princesse Peach",
          alt: "La princesse Peach en robe rose et couronne dorée",
          image: "img/livres/royaume-champignon/peach.png",
          /* À droite du pont, à la même hauteur que Mario */
          x: 70, y: 70, largeur: 8, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Bonjour et bienvenue chez moi !",
                "Les Toads montent la garde, mais mes amis sont toujours les bienvenus.",
                "Si tu croises Bowser, ne le laisse surtout pas entrer !"
              ]
            }
          ]
        },

        /* ---- Zones cliquables sans image, posées directement sur le décor ---- */
        {
          id: "garde-toad-gauche",
          nom: "Garde Toad",
          alt: "Un Toad en armure qui garde le pont",
          x: 41, y: 71, largeur: 5, hauteur: 14, zIndex: 1,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Halte ! Qui va là ?"
              ]
            }
          ]
        },
        {
          id: "garde-toad-droite",
          nom: "Garde Toad",
          alt: "Un Toad en armure qui garde le pont",
          x: 59.4, y: 71, largeur: 5, hauteur: 14, zIndex: 1,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Désolé, mais la princesse que vous cherchez est dans un autre château"
              ]
            }
          ]
        },
        {
          id: "vitrail-peach",
          nom: "Le vitrail",
          alt: "Vitrail à l'effigie de la princesse au-dessus de l'entrée",
          x: 50, y: 42.6, largeur: 4, hauteur: 9, zIndex: 1,
          actions: [
            {
              type: "info",
              titre: "Le vitrail de la princesse",
              texte: [
                "Au-dessus de la grande porte, un vitrail représente la princesse Peach.",
                "On dit qu'il scintille chaque matin quand le soleil se lève sur le Royaume Champignon."
              ]
            }
          ]
        }
      ]
    }
  }
});