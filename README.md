# La Bulle sucrée · Boutique mobile

Version de travail issue de `PyNext/la-bulle-sucree-app` (base `ceb6c91`). L'app garde le carrousel et les animations. Le pot Oreo reste intact ; les huit autres changent de garniture, de relief et de coulis selon le parfum. L'impression sur le kraft reprend les lettres exactes du pot Oreo ; les titres mobiles utilisent la famille Caprasimo déjà intégrée.

## Essayer la démo GitHub

[Ouvrir la boutique mobile](https://pynext.github.io/la-bulle-sucree-app/). Tu peux aussi télécharger et ouvrir `index.html`. Dans ces deux cas, la commande est entièrement simulée dans le navigateur, sans coordonnées, serveur, e-mail ou paiement. Le tableau responsable n’est pas accessible dans la démo statique. Pour tester une commande réellement enregistrée dans SQLite (données d’essai seulement), suis les étapes ci-dessous.

## Tester sans envoyer de vraie commande

Prérequis : Node.js 22.13+ (Node.js 24 recommandé). Aucun compte ni dépendance serveur externe. Le fichier `index.html` fourni est déjà compilé.

```bash
npm start
```

Ouvre **http://127.0.0.1:4173/**. En mode essai, les horaires, tarifs et coordonnées sont fictifs. L'essai ne collecte pas de vraies coordonnées et n'envoie ni e-mail ni paiement. Le panier est gardé sur l'appareil ; la commande d'essai va dans une base SQLite locale séparée.

Pour voir la réception et changer le statut, arrêter le serveur et redémarrer avec un code responsable local :

```bash
export SHOP_ADMIN_TOKEN="$(node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))')"
printf '%s\n' "$SHOP_ADMIN_TOKEN"   # à utiliser uniquement dans ton navigateur, ne pas partager
npm start
```

Ouvre **http://127.0.0.1:4173/responsable**. Avec le code : reçue → acceptée → prête → remise, ou annulation. Aucun e-mail automatique ; la boutique contacte le client séparément. N'ouvre pas le gestionnaire aux clients.

### Recompiler et vérifier

```bash
npm --prefix src ci
npm run build
npm test
```

Si le navigateur affiche une ancienne version, recharge. L'icône et le manifeste permettent une installation en PWA sur une origine HTTPS : Safari iPhone → Partager → Ajouter à l'écran d'accueil ; Chrome Android → menu → Installer/Ajouter. Ce n'est pas une app native publiée sur l'App Store ou Google Play.

## Activer les commandes réelles, seulement après validation

1. **Tarifs et menu.** Copier `shop-config.example.json` vers `shop-config.json`. Indiquer le prix TTC en centimes et le contenu net par format ; activer uniquement les recettes et suppléments disponibles. Pour chacun : ingrédients exacts et allergènes incluant les suppléments, puis autres informations alimentaires exigées selon le produit (champ `details`, par exemple conservation et étiquetage applicable). Le nom ou la photo seuls ne suffisent pas. Laisser un article inactif si la fiche n'est pas prête. Faire valider les informations, puis mettre `foodInfoReviewed: true`.
2. **Retrait.** Fournir adresse et créneaux futurs (date locale Bruxelles, heure de début/fin et nombre de commandes maximum). Chaque créneau a un identifiant unique. Exemple non réel : `{"id":"2027-03-20-retrait","date":"2027-03-20","from":"14:00","to":"17:00","method":"pickup","capacity":8}`. Le paiement initial se fait à la remise. Ne pas activer la livraison sans validation de la zone, du prix TTC, des créneaux et de la chaîne du froid. Définir alors `delivery: {"postcodes":["6210"],"cents":450}` et des créneaux `method: "delivery"` (exemples fictifs).
3. **Vendeur et données.** Renseigner l'identité légale, les coordonnées professionnelles, les conditions, la confidentialité, l'information sur confirmation et paiement, et définir la durée de conservation des données. Vérifier les formalités AFSCA et les informations obligatoires pour la vente à distance. Le texte de la boutique doit indiquer comment tu confirmes une commande et comment on peut te contacter. Ne pas utiliser l'adresse nominative personnelle sans accord.
4. **Hébergement.** Un serveur Node unique avec HTTPS, un disque persistant privé et des sauvegardes. Définir `SHOP_MODE=live`, `SHOP_ORIGIN=https://ton-domaine.example` (sans slash final), `SHOP_CONFIG` (chemin du JSON), `SHOP_DB` (sur le volume persistant) et `SHOP_ADMIN_TOKEN` (aléatoire, 32 caractères minimum, passé en secret). Passer enfin `enabled: true` dans le JSON. Sur un hébergeur qui gère le reverse proxy et le port, configurer `HOST=0.0.0.0` et le `PORT` attendu. Utiliser un seul processus pour ce déploiement, et limiter le débit côté proxy par IP client. Garder la base et sa sauvegarde hors du répertoire servi. Ne jamais déposer la config réelle, la base ou les secrets sur GitHub.
5. **Avant ouverture.** Vérifier les fiches et les quantités depuis un téléphone, faire une commande de bout en bout avec le vrai parcours de remise, tester l'épuisement d'un créneau et l'accès responsable. Tester la sauvegarde et la restauration. Le mode en ligne est volontairement absent du prototype : pour Bancontact/carte, choisir un prestataire puis prévoir un paiement hébergé et sa confirmation serveur, distincte de l'affichage du reçu.

Référence réglementaire : [vente d'aliments à distance, Commission européenne](https://food.ec.europa.eu/food-safety/labelling-and-nutrition/food-information-consumers-legislation/distance-selling_en) ; [AFSCA, étiquetage](https://www.foodweb.favv-afsca.be/denreesalimentaires/etiquetage/). Le panier n'est pas une preuve de conformité des recettes ou de l'activité.

### Déroulement inclus

Catalogue et tarifs calculés côté serveur, création de pots multi-parfums selon le format, panier modifiable, coordonnées et créneau, protection contre l'envoi doublé, capacité de créneau, confirmation à l'écran, suivi responsable et option de livraison locale configurable. Non inclus : paiement en ligne, e-mails, publication dans les stores, inventaire de fabrication par pot, et production réelle non configurée.
