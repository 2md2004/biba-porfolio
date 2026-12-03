# Règles de design — BIBA

## Direction visuelle

- Conserver l’identité bleue de BIBA : le bleu est la couleur d’accent, jamais
  remplacé par du vert comme couleur principale.
- Garder une apparence éditoriale, sobre et professionnelle, avec des fonds
  blancs ou bleu nuit et des contrastes lisibles.
- Préserver les visuels, textes et liens existants quand une section est
  réorganisée.

## Typographie et mise en page

- Utiliser la police Inter déjà configurée et respecter la hiérarchie visuelle
  existante.
- Garder des largeurs de lecture maîtrisées, des espacements cohérents et des
  titres lisibles sur mobile.
- Ne pas introduire de défilement horizontal. Vérifier les vues téléphone,
  tablette et ordinateur.

## Interaction et accessibilité

- Privilégier des transitions courtes et discrètes, en respectant
  `prefers-reduced-motion`.
- Rendre les commandes au clavier accessibles et fournir un libellé aux
  boutons/icônes sans texte.
- Préserver les états de focus, les labels de formulaire et les contrastes.
- Garder les animations et carrousels non essentiels à la compréhension du
  contenu.

## Images et stockage

- Préférer WebP ou AVIF pour les nouveaux médias raster lorsque la qualité le
  permet.
- Renseigner un texte alternatif utile, utiliser une image de couverture
  proportionnée et ne pas augmenter inutilement la taille des fichiers.
- Les fichiers destinés à être publics sont stockés dans le bucket Supabase
  existant `portfolio` (PDF, JPG, PNG ou WebP, 5 Mo maximum). Ne pas y déposer
  de documents confidentiels : ce bucket est public.
