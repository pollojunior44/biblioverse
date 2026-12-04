/* ==========================================================================
   FICHIER : js/livres/_modele.js
   RÔLE    : MODÈLE À COPIER pour créer un nouveau livre dans Biblioverse.
             1. Copie ce fichier et renomme-le (ex: js/livres/mon-livre.js)
             2. Crée les dossiers img/livres/mon-livre/ et audio/livres/mon-livre/
             3. Décommente le bloc ci-dessous et remplis les informations
             4. Ajoute <script src="js/livres/mon-livre.js"></script> dans index.html
   ========================================================================== */

/* Décommente le bloc ci-dessous dans ta copie :

window.enregistrerLivre({
  id: "mon-livre",                     // Minuscules, sans espaces ni accents
  titre: "Titre du livre",
  accroche: "Une courte phrase d'ambiance affichée en italique sur la double page.",
  genre: "livre",                      // "jeu-video", "film", "anime", "dessin-anime", "serie", "livre"
  publicConseille: "tout-public",      // "tout-public", "12+", "16+", "18+"

  // Couleurs indépendantes (optionnel : si absent -> fond blanc et texte noir,
  // sinon le texte s'adapte tout seul en noir ou blanc selon la couleur choisie) :
  // couleurBadgeGenre: "#2b6e52",     // Couleur du badge "Film", "Jeu vidéo", etc.
  // couleurMarquePage: "#8b3a2b",     // Couleur du marque-page "Fermer le livre"

  // Crédits affichés sur la page de garde :
  // - realisePar : "IA pour l'instant" (ou "@pseudo_insta" / ["@pseudo1", "@pseudo2"])
  // - proposePar : optionnel, s'affiche en dessous uniquement si renseigné (ex: "@pseudo_abonne")
  realisePar: "IA pour l'instant",
  // proposePar: "@pseudo_abonne",

  tranche: "img/livres/mon-livre/tranche.png",       // PNG transparent
  // hauteurTranche: 0.90,                           // Optionnel : < 1 pour un livre un peu moins haut (épaisseur gardée)
  couverture: "img/livres/mon-livre/couverture.png", // Ratio 2:3
  transition: "fondu",                               // "fondu", "page" ou "zoom" (entre deux scènes)

  // Musique jouée dès l'ouverture de la double page (peut être la même que la 1re scène)
  musique: "audio/livres/mon-livre/theme-scene-1.mp3",

  // Couleurs et polices propres à l'intérieur de ce livre (double page, bulles, modales)
  theme: {
    fond: "#16120e",
    surface: "#f6efe2",
    texte: "#2b1f18",
    accent: "#c99a45",
    policeTitre: '"Georgia", serif',
    policeTexte: 'system-ui, sans-serif'
  },

  sceneEntree: "scene-1",

  scenes: {
    "scene-1": {
      nom: "Nom du premier lieu",
      image: "img/livres/mon-livre/scene-1.jpeg",
      musique: "audio/livres/mon-livre/theme-scene-1.mp3", // Change en fondu si différent de la scène précédente
      personnages: [
        {
          // EXEMPLE 1 : Personnage ou objet avec image PNG détourée
          id: "perso-1",
          nom: "Nom du personnage",
          alt: "Description courte du personnage",
          image: "img/livres/mon-livre/perso-1.png",
          x: 45, y: 74, largeur: 12, zIndex: 2,
          actions: [
            // Bruitage optionnel au clic :
            // { type: "son", fichier: "audio/livres/mon-livre/voix.mp3" },
            {
              type: "dialogue",
              repliques: [
                "Première réplique affichée au-dessus de ma tête.",
                "Deuxième réplique quand on clique sur Suivant !"
              ]
            }
          ]
        },
        {
          // EXEMPLE 2 : Zone cliquable invisible directement sur le décor (ex: arche de porte, objet peint)
          id: "passage-scene-2",
          nom: "Aller vers le second lieu",
          alt: "Ouverture menant au second lieu",
          x: 90, y: 50, largeur: 14, hauteur: 68, zIndex: 1,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/mon-livre/pas.mp3",
              continuerApresNavigation: true // Laisse le bruitage finir pendant le changement de décor
            },
            { type: "navigation", vers: "scene-2" }
          ]
        }
      ]
    },

    "scene-2": {
      nom: "Nom du second lieu",
      image: "img/livres/mon-livre/scene-2.jpeg",
      musique: "audio/livres/mon-livre/theme-scene-2.mp3",
      personnages: [
        {
          // EXEMPLE 3 : Fenêtre d'information illustrée (modale)
          id: "objet-curieux",
          nom: "Objet mystérieux",
          alt: "Un objet posé dans le décor",
          x: 35, y: 65, largeur: 12, hauteur: 18,
          actions: [
            {
              type: "info",
              titre: "Titre de la note",
              // image: "img/livres/mon-livre/objet.png", // Optionnel
              texte: [
                "Premier paragraphe d'explication ou d'anecdote.",
                "Deuxième paragraphe optionnel."
              ]
            }
          ]
        },
        {
          id: "retour-scene-1",
          nom: "Revenir au premier lieu",
          alt: "Chemin de retour",
          x: 90, y: 50, largeur: 14, hauteur: 68,
          actions: [
            { type: "navigation", vers: "scene-1" }
          ]
        }
      ]
    }
  }
});

*/