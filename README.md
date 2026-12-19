# Catalogue EMSI — Application commerciale mobile

Application **Expo / React Native** de catalogue commercial réalisée dans le cadre d'un TP à l'EMSI : connexion avec comptes fictifs et rôles, consultation des articles avec état du stock et prix TTC, détail d'article, panier, validation de commandes persistées localement, liste des clients et chiffre d'affaires réservé à l'administrateur.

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
- **Navigation** : menu latéral (accueil, commandes, paramètres, à propos) et onglets (articles, panier, clients, profil).

## Technologies

- Expo et React Native, React 19, TypeScript
- Expo Router (navigation par fichiers, menu latéral et onglets)
- Zustand pour l'état du panier
- Redux Toolkit pour les commandes
- Expo SQLite pour la persistance locale des commandes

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
docs/
  screenshots/  captures d'écran de l'application
```
