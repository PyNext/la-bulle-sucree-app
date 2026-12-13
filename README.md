# La Bulle sucrée — prototype app mobile

Prototype d'application mobile (web, pensée pour téléphone, environ 390 px de large) pour **La Bulle sucrée**, glacier artisanal. Interface en français.

## Ouvrir l'app
- **Le plus simple :** ouvrir `index.html` dans un navigateur (double-clic, ou l'ouvrir depuis un téléphone après l'avoir téléchargé). Le fichier est autonome : images, polices et code sont dedans.
- **GitHub Pages :** dans le repo, aller dans *Settings → Pages*, choisir *Deploy from a branch*, branche `main`, dossier `/ (root)`, puis enregistrer. L'adresse sera alors `https://pynext.github.io/la-bulle-sucree-app/`.

## À savoir
- Seul le parfum **Oreo** est définitif. Les 8 autres parfums (Vanille, Chocolat, Snickers, Caramel beurre salé, Pâte à cookie, Speculoos, Popcorn, Noisette) sont des **aperçus temporaires**, faits à partir des images existantes.
- Les prix affichés (**3,50 €**) sont des **exemples**.
- Le panier est une simulation : rien n'est envoyé.

## Structure
| Chemin | Rôle |
|---|---|
| `index.html` | L'app complète, autonome. C'est le fichier à ouvrir. Il est **généré** : pour modifier l'app, on modifie `src/` puis on reconstruit. |
| `assets/` | Images d'origine (WebP) utilisées pour construire `index.html` : pots, ingrédients, textures des mini ronds. |
| `src/app.body.tsx` | Le code de l'app (React + TypeScript) : contenu, textes, parfums, animations. **C'est ici qu'on modifie les textes, les couleurs et les comportements.** |
| `src/app.css.txt` | Les styles CSS de l'app. |
| `src/fonts/` | Polices intégrées (Caprasimo pour les titres rétro, Poppins, Playfair Display). |
| `src/build.py` | Assemble les images, polices, CSS et code en `src/bulle.canvas.tsx`. |
| `src/build.sh` | Lance toute la reconstruction et régénère `index.html`. |
| `src/main.tsx`, `src/shim.ts`, `src/mkhtml.py` | Outils de construction (montage React, équivalent local du kit de page, écriture de `index.html`). |

## Modifier et reconstruire
1. Modifier `src/app.body.tsx` (textes, parfums, couleurs) ou `src/app.css.txt` (styles).
2. Reconstruire :
   ```bash
   cd src && npm install && bash build.sh
   ```
3. Rouvrir `index.html` pour vérifier.

Les parfums sont décrits dans la liste `SLIDES` de `src/app.body.tsx` (nom, couleurs, image du pot, ingrédients, carte). Les filtres sont dans `FILTERS`, les ingrédients du carrousel dans `INGR`.
