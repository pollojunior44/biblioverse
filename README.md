# Biblioverse — Guide complet

Site statique interactif (HTML, CSS et JavaScript pur, sans compte ni serveur requis) organisé selon la hiérarchie **Librairie > Livre ouvert > Scènes**.

---

## 1. Lancer le site en local

Double-clique simplement sur **`index.html`** pour l'ouvrir dans ton navigateur.
1. Clique sur **« Entrer dans la librairie »** (ce premier clic débloque aussi la musique d'ambiance).
2. Touche la **lanterne lumineuse** sur la première étagère pour ouvrir la page de présentation du projet et des logiciels utilisés.
3. Touche la **tranche d'un livre** (*The Legend of Zelda* ou *Harry Potter*), puis sa couverture pour l'ouvrir et explorer ses scènes.

---

## 2. Ajouter un nouveau livre (en 4 étapes)

Chaque livre est autonome et les nouvelles étagères se créent toutes seules dès qu'une étagère de 12 livres est pleine :

1. **Crée ses deux dossiers médias** (tout en minuscules, sans espaces ni accents) :
   * `img/livres/mon-livre/` *(tranche, couverture, décors 16:9, personnages en PNG transparent)*
   * `audio/livres/mon-livre/` *(musiques `theme-...mp3` et bruitages courts `.mp3`)*
2. **Copie le fichier modèle** `js/livres/_modele.js` et renomme-le `js/livres/mon-livre.js`.
3. **Décommente et remplis les champs** dans `js/livres/mon-livre.js` :
   * **Crédits évolutifs (`realisePar`) :** affiche `"IA"` par défaut si omis, ou accepte un texte (`"IA pour l'instant"`, `"@pseudo"`) comme une liste (`["@pseudo1", "@pseudo2", "IA"]`).
   * **Taille sur l'étagère (`hauteurTranche`) :** optionnel (ex. `0.88`) pour réduire légèrement la hauteur d'un livre sans toucher à son épaisseur.
   * **Zones cliquables sans image :** si un élément de `personnages` n'a pas de champ `image`, indique `largeur` et `hauteur` pour rendre directement cliquable un détail peint du décor (porte ouverte, fantôme, cheminée…) avec une douce lueur dorée au survol.
   * **Bruitages de transition :** ajoute `continuerApresNavigation: true` sur une action `son` placée juste avant une action `navigation` pour que le bruitage ne se coupe pas au changement de scène.
4. **Déclare le livre dans `index.html`** (section 8 en bas du fichier) en ajoutant une seule ligne sous les autres livres :
   ```html
   <script src="js/livres/mon-livre.js"></script>
   ```

---

## 3. Sons généraux de la librairie

Rangés directement dans le dossier `audio/` (réglables dans `js/config.js`) :
* `audio/theme.mp3` : musique douce de la librairie (se fond automatiquement vers la musique du livre à l'ouverture, et revient à la fermeture).
* `audio/book.mp3` : bruitage joué au survol et au clic sur une tranche de l'étagère.
* `audio/page.mp3` : bruitage joué à l'ouverture d'une couverture, sur *« Tourner la page »*, sur le marque-page *« Fermer le livre »* et sur la lanterne.

---

## 4. Prompts de génération (Tranche & Couverture)

=== PROMPT TRANCHE ===
Cosy magical bookshop, hand-painted storybook illustration, soft painterly brushwork, warm and inviting, honey oak and amber lamplight, tiny golden sparkles. Not modern, not antique-dusty.

Single vertical book spine, standing upright, perfectly straight-on flat view of the spine only (no cover, no pages, no perspective). Thick, heavy, old-fashioned tome, chunky proportions, ratio 1:4. Aged leather binding in [COULEUR], visible grain, scratches, stitching marks, worn edges and corners, painterly texture. Five raised bands (hubs) across the spine separated by thin antique-gold lines, rich detail all over so the book feels large and heavy.
At the top: a small embossed antique-gold emblem of [LOGO] inside a modest round medallion, tone-on-tone with the leather.
In the middle: a darker leather label panel with a thin antique-gold line border (no thick frame). The title "[NOM]" is gold-leaf foil stamped into the leather: antique gold, the same gold as the bands and the emblem, slightly worn and uneven, with a subtle deboss shadow, hand-lettered fantasy serif with small irregularities, NOT a clean digital font. The title is written vertically, letters rotated 90 degrees clockwise, reading from top to bottom. Letters are medium-thick for legibility, but the lettering fills only about 55% of the label width, with generous margins above, below and on both sides. Moderate contrast (antique gold on dark leather), no glow, no pure white or cream. The text is exactly "[NOM]", no other text.
Isolated on a flat pure [FOND] background, no shadow.

=== À EXCLURE (TRANCHE) ===
clean vector font, Times New Roman, Cambria, flat cream or white letters, glowing text, oversized text, thin stick-like book, extra text, misspelled letters, perspective, open book, pages


=== PROMPT COUVERTURE ===
Cosy magical bookshop, hand-painted storybook illustration, soft painterly brushwork, warm and inviting, honey oak and amber lamplight, tiny golden sparkles. Not modern, not antique-dusty.

Front cover of a closed storybook, flat straight-on view, no perspective, ratio 2:3. Cloth and leather binding in [COULEUR], same texture and golden details as the matching spine, ornate golden border frame with brass corners.
At the top: a golden embossed emblem of [LOGO], centred.
In the centre: a title plaque with the text "[NOM]", gold-leaf foil stamped, antique gold, hand-lettered fantasy serif, slightly worn, subtle deboss shadow, text covering about 60% of the plaque width, moderate contrast. The text is exactly "[NOM]", no other text.
Below the plaque: a small decorative golden ornament.
Isolated on a flat pure [FOND] background, no shadow.

=== À EXCLURE (COUVERTURE) ===
extra text, misspelled letters, small unreadable writing, perspective, open book, pages, hands, people, busy background