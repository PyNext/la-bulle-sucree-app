# La Bulle sucrée · Boutique mobile

Version de travail issue de `PyNext/la-bulle-sucree-app` (base `ceb6c91`). L'app garde le carrousel et les animations. Le pot Oreo reste intact ; les huit autres changent de garniture, de relief et de coulis selon le parfum. L'impression sur le kraft reprend les lettres exactes du pot Oreo ; les titres mobiles utilisent la famille Caprasimo déjà intégrée.

## Essayer la démo GitHub

[Ouvrir la boutique mobile](https://pynext.github.io/la-bulle-sucree-app/). Tu peux aussi télécharger tout le dépôt, puis ouvrir `index.html` à côté du dossier `assets`. Dans ces deux cas, la commande est entièrement simulée dans le navigateur, sans coordonnées, serveur, e-mail ou paiement. Le tableau responsable n’est pas accessible dans la démo statique. Pour tester une commande réellement enregistrée dans SQLite (données d’essai seulement), suis les étapes ci-dessous.

## Tester sans envoyer de vraie commande

Prérequis : Node.js 22.13+ (Node.js 24 recommandé). Aucun compte ni dépendance serveur externe. Le fichier `index.html` fourni est déjà compilé.

```bash
npm start
```

Ouvre **http://127.0.0.1:4173/**. En mode essai, les horaires et coordonnées sont fictifs. Les formats 500 ml, 1 L et 6 L affichent 8 €, 16 € et 96 €, hors livraison. Tous les pots sont transparents ; le format 6 L contient deux pots de 3 L, avec un ou deux parfums. Forfait de la démo : 6,90 €, minimum de 24 € de glaces hors suppléments. L'essai ne collecte pas de vraies coordonnées et n'envoie ni e-mail ni paiement. Le panier est gardé sur l'appareil ; la commande d'essai va dans une base SQLite locale séparée.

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
2. **Retrait et tournée.** En démo, une tournée par samedi, 14 h–18 h, clôturée le vendredi à 18 h (heure belge), avec 8 adresses et 12 L maximum : ce sont des réglages fictifs. L’adresse de test « dans la zone » passe ; « hors zone » bloque. En réel, le rayon de départ visé est d’environ 20 km, mais l’app filtre par codes postaux validés, **pas** par calcul de distance. Définir le point de départ, exclure les codes limites ou vérifier l’adresse exacte avant d’accepter, valider le nombre de livraisons, les frais TTC, l’organisation et la chaîne du froid, ainsi que les modalités de remise à proposer. Le retrait peut rester une option si un lieu est confirmé. La config exemple laisse la livraison désactivée. Schéma de configuration (valeurs illustratives) :
   - `delivery: {"postcodes":["6210"],"cents":690,"minimumCents":2400,"radiusKm":20,"zoneReviewed":true,"coldChainReviewed":true}`. Les deux validations à `true` sont réservées au lancement, après vérification.
   - Dans `slots` : `{"id":"2027-03-20-tournee","date":"2027-03-20","from":"14:00","to":"18:00","orderBy":"2027-03-19 18:00","method":"delivery","capacity":8,"volumeCapacityMl":12000}`. Préparer une ligne par samedi ouvert. Une commande annulée libère le volume et la place.
   - Le tableau responsable regroupe par samedi les pots à préparer des commandes acceptées et les demandes encore à vérifier. La limite par tournée s’applique à tous les parfums confondus : ce n’est pas encore un stock par recette.
3. **Vendeur et données.** Renseigner l'identité légale, les coordonnées professionnelles, les conditions, la confidentialité, l'information sur confirmation et paiement, et définir la durée de conservation des données. Vérifier les formalités AFSCA et les informations obligatoires pour la vente à distance. Le texte de la boutique doit indiquer comment tu confirmes une commande et comment on peut te contacter. Ne pas utiliser l'adresse nominative personnelle sans accord.
4. **Hébergement.** Un serveur Node unique avec HTTPS, un disque persistant privé et des sauvegardes. Définir `SHOP_MODE=live`, `SHOP_ORIGIN=https://ton-domaine.example` (sans slash final), `SHOP_CONFIG` (chemin du JSON), `SHOP_DB` (sur le volume persistant) et `SHOP_ADMIN_TOKEN` (aléatoire, 32 caractères minimum, passé en secret). Passer enfin `enabled: true` dans le JSON. Sur un hébergeur qui gère le reverse proxy et le port, configurer `HOST=0.0.0.0` et le `PORT` attendu. Utiliser un seul processus pour ce déploiement, et limiter le débit côté proxy par IP client. Garder la base et sa sauvegarde hors du répertoire servi. Ne jamais déposer la config réelle, la base ou les secrets sur GitHub.
5. **Avant ouverture.** Vérifier les fiches et les quantités depuis un téléphone, faire une commande de bout en bout avec le vrai parcours de remise, tester l'épuisement d'un créneau et l'accès responsable. Tester la sauvegarde et la restauration. Le mode en ligne est volontairement absent du prototype : pour Bancontact/carte, choisir un prestataire puis prévoir un paiement hébergé et sa confirmation serveur, distincte de l'affichage du reçu.

Référence réglementaire : [vente d'aliments à distance, Commission européenne](https://food.ec.europa.eu/food-safety/labelling-and-nutrition/food-information-consumers-legislation/distance-selling_en) ; [AFSCA, étiquetage](https://www.foodweb.favv-afsca.be/denreesalimentaires/etiquetage/). Le panier n'est pas une preuve de conformité des recettes ou de l'activité.

### Déroulement inclus

Catalogue et tarifs calculés côté serveur, création de pots multi-parfums selon le format, panier modifiable, coordonnées et créneau, protection contre l'envoi doublé, capacité de créneau, confirmation à l'écran, suivi responsable et option de livraison locale configurable. Non inclus : paiement en ligne, e-mails, publication dans les stores, inventaire de fabrication par pot, et production réelle non configurée.

## Aperçu statique sur Hostinger

La commande `npm run build` (alias `npm run build:hostinger`) prépare uniquement `dist-hostinger/`. Utiliser le préréglage Other, ce dossier de sortie et aucun fichier d’entrée serveur. Aucune base, API, interface d’administration ou configuration de commande n’est déployée. Le panier reste une simulation et ne transmet ni adresse ni paiement. La compilation de l’interface d’origine se fait toujours avec `npm run build:frontend` (voir les prérequis dans `src/build.sh`).
