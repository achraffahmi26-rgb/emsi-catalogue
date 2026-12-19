# Catalogue EMSI — Application commerciale mobile

Application **Expo / React Native** de catalogue commercial réalisée dans le cadre d'un TP à l'EMSI : connexion avec comptes fictifs et rôles, consultation des articles avec état du stock et prix TTC, détail d'article, panier, validation de commandes persistées localement avec la position GPS, scan de QR codes produits, note vocale, verrouillage biométrique à l’entrée (Face ID / empreinte, repli mot de passe) et confirmation biométrique, liste des clients et chiffre d'affaires réservé à l'administrateur.

## Aperçu

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-login.png" width="320" alt="Écran de connexion"><br><sub>Connexion</sub></td>
    <td align="center"><img src="docs/screenshots/02-articles.png" width="320" alt="Liste des articles"><br><sub>Articles, stock et prix TTC</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/03-details.png" width="320" alt="Détail d'un article"><br><sub>Détail d'article et quantité</sub></td>
    <td align="center"><img src="docs/screenshots/04-clients.png" width="320" alt="Liste des clients"><br><sub>Clients</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/05-panier.png" width="320" alt="Panier"><br><sub>Panier et validation de commande</sub></td>
    <td align="center"><img src="docs/screenshots/06-chiffre-affaires.png" width="320" alt="Chiffre d'affaires"><br><sub>Chiffre d'affaires (administrateur)</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/07-etiquettes-qr.png" width="320" alt="Étiquettes QR des produits"><br><sub>Étiquettes QR des produits</sub></td>
    <td align="center"><img src="docs/screenshots/08-scanner.png" width="320" alt="Scanner de QR code"><br><sub>Scanner un produit</sub></td>
  </tr>
</table>

## Fonctionnalités

- **Connexion et rôles** : comptes fictifs de TP (administrateur / étudiant), accès conditionné par le rôle, déconnexion.
- **Articles** : catalogue avec marque, état du stock (disponible, stock faible, rupture) et prix TTC calculé depuis le prix HT et la TVA.
- **Détail d'article** : code, marque, prix HT, TVA, stock, prix TTC, choix de la quantité et total TTC.
- **Panier** : ajout depuis le catalogue, badge de quantité, ajustement des quantités, suppression d'article, total et vidage du panier.
- **Commandes** : validation du panier en commande, historique par utilisateur, suppression d'une commande ou de tout l'historique, persistance locale avec SQLite.
- **Clients** : liste des clients et fiche détail.
- **Profil et paramètres** : informations de l'utilisateur connecté et nombre de commandes passées.
- **Chiffre d'affaires** : écran réservé au rôle administrateur, accessible depuis le menu latéral.
- **Navigation** : menu latéral (accueil, commandes, étiquettes QR, paramètres, à propos) et onglets (articles, panier, clients, profil).
- **Utilitaires du téléphone** : GPS (position et ville de chaque commande dans SQLite), caméra (scan QR `EMSI-PRODUIT:ART001` avec lampe torche, étiquettes générées dans l'app), vibreur à l'ajout et à la validation, accéléromètre (écran de détection en direct X/Y/Z et force, secousse détectée avec vibration ; secouer sur le panier propose de le vider, avec confirmation), micro (note vocale pour le livreur), haut-parleur (confirmation lue à voix haute) et empreinte/visage avant l'envoi. Chaque permission refusée laisse l'app fonctionner. Détail et bonus Bluetooth (development build) dans [`docs/utilitaires.md`](docs/utilitaires.md).

## Technologies

- Expo et React Native, React 19, TypeScript
- Expo Router (navigation par fichiers, menu latéral et onglets)
- Zustand pour l'état du panier
- Redux Toolkit pour les commandes
- Expo SQLite pour la persistance locale des commandes
- Expo Location, Camera, Haptics, Sensors, Audio, Speech et Local Authentication pour les utilitaires du téléphone

## Lancer le projet

```bash
npm install
npx expo start
```

Puis ouvrir l'application avec Expo Go, un émulateur Android, un simulateur iOS ou le navigateur (`npx expo start --web`).

Les comptes de démonstration sont fictifs et définis dans `src/data/users.ts` ; ils sont réservés au TP et ne doivent pas être utilisés en production.

## Structure

```text
src/
  app/          écrans et navigation (Expo Router)
  components/   composants d'interface réutilisables
  context/      contexte d'authentification
  data/         articles, clients et comptes fictifs
  database/     persistance SQLite des commandes
  redux/        état global des commandes
  store/        état du panier (Zustand)
  utilitaires/  GPS, secousse et biométrie
docs/
  screenshots/  captures d'écran de l'application
```
