/* ==========================================================================
   FICHIER : js/livres/hunger-games.js
   RÔLE    : Livre #3 — Hunger Games (genre : film, public : 12+)
             4 scènes : District 12, La Plaque, 50e et 74e Hunger Games.
   ========================================================================== */

window.enregistrerLivre({
  id: "hunger-games",
  titre: "Hunger Games",
  accroche:
    "À Panem, chaque année, deux tributs par district sont tirés au sort pour survivre dans l'arène du Capitole… jusqu'à ce qu'une étincelle d'espoir embrase la rébellion.",
  genre: "film",
  publicConseille: "12+",

  /* Créateur(s) : remplaçable plus tard par "@pseudo" ou ["@pseudo1", "@pseudo2"] */
  realisePar: "IA pour l'instant",

  tranche: "img/livres/hunger-games/tranche.png",
  couverture: "img/livres/hunger-games/couverture.png",
  couleurFondu: "#0c0a09",
  couleurBadgeGenre: "#c99a45",
  couleurMarquePage: "#181512",
  transition: "fondu",

  /* Musique jouée dès la double page d'ouverture (se poursuit au District 12) */
  musique: "audio/livres/hunger-games/theme-district12.mp3",

  /* Ambiance Grimoire sombre intégral (noir charbon, texte ivoire, or antique)
     avec les mêmes polices que le livre Harry Potter */
  theme: {
    fond: "#0c0a09",
    surface: "#181512",
    texte: "#f2e8d5",
    accent: "#c99a45",
    policeTitre: '"Georgia", serif',
    policeTexte: 'system-ui, sans-serif'
  },

  sceneEntree: "district12",

  scenes: {
    /* ======================================================================
       SCÈNE 1 : PLACE DU DISTRICT 12 (JOUR DE LA MOISSON)
       ====================================================================== */
    district12: {
      nom: "District 12 — La Moisson",
      image: "img/livres/hunger-games/district12.jpeg",
      musique: "audio/livres/hunger-games/theme-district12.mp3",
      personnages: [
        {
          id: "peeta",
          nom: "Peeta Mellark",
          alt: "Peeta Mellark debout à gauche sur l'estrade de la Moisson",
          image: "img/livres/hunger-games/peeta.png",
          /* Sur l'estrade, côté gauche */
          x: 40, y: 40, largeur: 4.6, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Je ne veux pas qu'ils me changent là-bas. Je veux leur montrer que je ne suis pas qu'un pion dans leurs Jeux.",
                "Si tu veux prendre un moment loin du Capitole avant le départ, suis le panneau vers La Plaque à gauche."
              ]
            }
          ]
        },
        {
          id: "effie",
          nom: "Effie Trinket",
          alt: "Effie Trinket debout au milieu de l'estrade de la Moisson",
          image: "img/livres/hunger-games/effie.png",
          /* Sur l'estrade, au centre */
          x: 50, y: 39.5, largeur: 7.2, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Bienvenue\u00A0!\nBienvenue aux Hunger Games\u00A0!",
                "Et puisse le sort vous être favorable… Le train du Capitole attend déjà à droite\u00A0!"
              ]
            }
          ]
        },
        {
          id: "katniss1",
          nom: "Katniss Everdeen",
          alt: "Katniss Everdeen debout à droite sur l'estrade de la Moisson",
          image: "img/livres/hunger-games/katniss1.png",
          /* Sur l'estrade, côté droit */
          x: 60, y: 40, largeur: 4.2, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Je me porte volontaire\u00A0! Je me porte volontaire comme tribut\u00A0!",
                "Tant que Prim est en sécurité, j'affronterai tout ce que le Capitole mettra sur mon chemin."
              ]
            }
          ]
        },
        {
          /* Panneau posé sur la route à gauche -> mène à La Plaque */
          id: "panneau-plaque",
          nom: "Direction La Plaque",
          alt: "Panneau en bois indiquant le chemin vers La Plaque",
          image: "img/livres/hunger-games/panneau-plaque.png",
          x: 16, y: 55, largeur: 9.5, zIndex: 3,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/hunger-games/gravier.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "la-plaque" }
          ]
        },
        {
          /* Zone cliquable sans image posée sur le train à droite -> bulle de choix */
          id: "train-capitole",
          nom: "Train du Capitole",
          alt: "Train grande vitesse menant vers les arènes des Hunger Games",
          x: 87, y: 42, largeur: 24, hauteur: 36, zIndex: 2,
          actions: [
            {
              type: "choix",
              titre: "Train du Capitole",
              texte: "Les portes du train s'ouvrent dans un souffle métallique. Vers quelle arène souhaitez-vous voyager\u00A0?",
              libelleFermer: "Rester au District 12",
              options: [
                {
                  libelle: "50ème Hunger Games",
                  vers: "50eme",
                  /* Joue le son de déplacement sans le couper pendant le fondu */
                  son: "audio/livres/hunger-games/deplacement.mp3",
                  continuerApresNavigation: true
                },
                {
                  libelle: "74ème Hunger Games",
                  vers: "74eme",
                  /* Joue le son de déplacement sans le couper pendant le fondu */
                  son: "audio/livres/hunger-games/deplacement.mp3",
                  continuerApresNavigation: true
                }
              ]
            }
          ]
        }
      ]
    },

    /* ======================================================================
       SCÈNE 2 : LA PLAQUE (MARCHÉ NOIR DU DISTRICT 12)
       ====================================================================== */
    "la-plaque": {
      nom: "La Plaque",
      image: "img/livres/hunger-games/la-plaque.jpeg",
      musique: "audio/livres/hunger-games/theme-plaque.mp3",
      personnages: [
        {
          id: "lucy",
          nom: "Lucy Gray Baird",
          alt: "Lucy Gray Baird debout sur la scène en bois de La Plaque",
          image: "img/livres/hunger-games/lucy.png",
          /* Sur la scène en bois à gauche */
          x: 24, y: 53, largeur: 10, zIndex: 3,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Ici, à La Plaque, une chanson vaut parfois mieux que tout l'or du Capitole.",
                "Tant qu'on chante encore, c'est que l'histoire n'est pas terminée…"
              ]
            }
          ]
        },
        {
          id: "snow",
          nom: "Coriolanus Snow",
          alt: "Coriolanus Snow observant la foule à l'écart sur la droite",
          image: "img/livres/hunger-games/snow.png",
          /* À l'écart sur la droite, près de la grande sortie */
          x: 70, y: 65, largeur: 5, zIndex: 3,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Les choses que nous aimons le plus sont celles qui nous détruisent."
              ]
            }
          ]
        },
        {
          /* Zone cliquable sans image posée sur la grande porte ouverte à droite
             (affiche automatiquement la lueur dorée légère au survol) */
          id: "sortie-district12",
          nom: "Retourner au District 12",
          alt: "Grande ouverture donnant sur la rue du District 12",
          x: 91, y: 51, largeur: 16, hauteur: 50, zIndex: 2,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/hunger-games/gravier.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "district12" }
          ]
        }
      ]
    },

    /* ======================================================================
       SCÈNE 3 : 50e HUNGER GAMES (DEUXIÈME EXPIATION)
       ====================================================================== */
    "50eme": {
      nom: "50e Hunger Games",
      image: "img/livres/hunger-games/50eme.jpeg",
      musique: "audio/livres/hunger-games/theme-50eme.mp3",
      personnages: [
        {
          id: "maysilee",
          nom: "Maysilee Donner",
          alt: "Maysilee Donner debout à gauche devant le buisson aux baies rouges",
          image: "img/livres/hunger-games/maysilee.png",
          /* Devant le buisson, côté gauche (largeur ajustée pour être à la même taille qu'Haymitch) */
          x: 31, y: 72, largeur: 7.2, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Il ne reste plus que 3 autres tributs encore en vie.",
                "Regarde en haut\u00A0: un hovercraft approche. Si tu veux quitter les Jeux, c'est le moment\u00A0!"
              ]
            }
          ]
        },
        {
          id: "haymitch",
          nom: "Haymitch Abernathy",
          alt: "Haymitch debout à droite devant le buisson aux baies rouges",
          image: "img/livres/hunger-games/haymitch.png",
          /* Devant le buisson, côté droit, à la même hauteur que Maysilee */
          x: 46, y: 68, largeur: 11.5, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Ne touche surtout pas à ces baies\u00A0: dans cette arène, même ce qui paraît splendide est empoisonné.",
                "Un conseil\u00A0: garde toujours un œil sur les limites de l'arène… et un autre sur le ciel."
              ]
            }
          ]
        },
        {
          /* Vaisseau Hovercraft loin et haut dans le ciel -> son + retour au District 12
             (son inclinaison se règle dans css/style.css) */
          id: "hovercraft",
          nom: "Hovercraft — Retour au District 12",
          alt: "Vaisseau hovercraft du Capitole planant loin dans le ciel nuageux",
          image: "img/livres/hunger-games/hovercraft.png",
          x: 29, y: 13, largeur: 8.5, zIndex: 3,
          actions: [
            {
              type: "son",
              fichier: "audio/livres/hunger-games/deplacement.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "district12" }
          ]
        }
      ]
    },

    /* ======================================================================
       SCÈNE 4 : 74e HUNGER GAMES (LA FORÊT AU BORD DU FEU)
       ====================================================================== */
    "74eme": {
      nom: "74e Hunger Games",
      image: "img/livres/hunger-games/74eme.jpeg",
      musique: "audio/livres/hunger-games/theme-74eme.mp3",
      personnages: [
        {
          id: "katniss2",
          nom: "Katniss Everdeen",
          alt: "Katniss au bord du feu de camp dans la forêt",
          image: "img/livres/hunger-games/katniss2.png",
          /* À gauche du feu de camp */
          x: 42, y: 66, largeur: 15, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Un feu si petit ne devrait pas attirer les Carrières… Restons sur nos gardes.",
                "Si tu dois repartir vers le District 12, le sentier brumeux au fond à droite te mènera hors de la forêt."
              ]
            }
          ]
        },
        {
          id: "rue",
          nom: "Rue",
          alt: "Rue au bord du feu de camp",
          image: "img/livres/hunger-games/rue.png",
          /* À droite du feu de camp */
          x: 27, y: 70, largeur: 8, zIndex: 2,
          actions: [
            {
              type: "dialogue",
              repliques: [
                "Tu entends le Geai Moqueur dans les branches\u00A0? Quatre notes, c'est le signal que tout va bien.",
                "Tant qu'on se serre les coudes, on est plus fortes qu'eux."
              ]
            }
          ]
        },
        {
          /* Zone cliquable sans image sur le sentier brumeux au fond à droite -> District 12 */
          id: "chemin-foret-retour",
          nom: "Quitter l'arène vers le District 12",
          alt: "Sentier brumeux au fond de la forêt à droite",
          x: 77, y: 50, largeur: 15, hauteur: 34, zIndex: 1,
          actions: [
		    {
              type: "son",
              fichier: "audio/livres/hunger-games/gravier.mp3",
              continuerApresNavigation: true
            },
            { type: "navigation", vers: "district12" }
          ]
        }
      ]
    }
  }
});