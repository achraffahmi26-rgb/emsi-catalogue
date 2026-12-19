# Utilitaires du téléphone

Chaque utilitaire suit le même cycle : **demander** la permission,
**vérifier** la réponse, puis **utiliser** le capteur seulement si c'est
accordé. Si l'utilisateur refuse, l'app continue de fonctionner
(commande sans position, panier sans scanner…).

| Utilitaire | Rôle dans l'app | Bibliothèque | Expo Go |
| --- | --- | --- | --- |
| GPS | Position et ville de chaque commande, enregistrées dans SQLite et affichées dans l'historique et le chiffre d'affaires par ville | `expo-location` | Oui |
| Caméra | Scan du QR code `EMSI-PRODUIT:ART001` collé sur un produit, avec lampe torche ; étiquettes dans l'écran « Étiquettes QR » | `expo-camera` | Oui (vrai téléphone) |
| Vibreur | Vibration au déverrouillage, à la connexion, à chaque ajout, succès/erreur au scan et à la commande | `expo-haptics` | Oui |
| Accéléromètre | Écran Accéléromètre : valeurs X/Y/Z et force en direct, secousse détectée (seuil 2,2 g) avec vibration et compteur ; secouer sur l'onglet Panier propose de vider le panier, avec confirmation et désabonnement en quittant l'écran | `expo-sensors` | Oui |
| Micro | Note vocale de livraison enregistrée et réécoutée avant de commander | `expo-audio` | Oui |
| Haut-parleur | Confirmation de commande lue à voix haute | `expo-speech` | Oui |
| Empreinte / visage | Confirmation de la commande avant l'envoi | `expo-local-authentication` | Oui (sauf Face ID sur iPhone) |
| Bluetooth | Bonus : radar d'appareils / balise de magasin / imprimante de tickets | `react-native-ble-plx` | Non : development build |

## Adaptation sans back end

Cette version du projet n'a pas de serveur Express : les commandes sont
persistées localement avec Expo SQLite. La latitude, la longitude et la
ville sont donc ajoutées à la table `commandes` (migration par
`PRAGMA table_info` + `ALTER TABLE`, sans perdre les commandes
existantes), affichées dans « Mes commandes », et le chiffre d'affaires
de l'administrateur est ventilé par ville. Les étiquettes QR sont
générées dans l'app (écran « Étiquettes QR ») au lieu d'une page du
serveur. Le prix vient toujours du catalogue, jamais du QR code.

## Bluetooth (bonus, development build)

Le Bluetooth ne marche pas dans Expo Go : il faut un development build
et un vrai téléphone.

```bash
npx expo install react-native-ble-plx expo-dev-client
# déclarer le plugin dans app.json :
# ["react-native-ble-plx", { "isBackgroundEnabled": false, "modes": ["central"],
#   "bluetoothAlwaysPermission": "EMSI Catalogue utilise le Bluetooth pour détecter les appareils proches." }]
npx expo run:android        # ou : eas build --profile development --platform android
npx expo start --dev-client
```

Sur Android 12+, demander aussi `BLUETOOTH_SCAN` et `BLUETOOTH_CONNECT`
avec `PermissionsAndroid.requestMultiple` avant de scanner, et toujours
arrêter le scan (`stopDeviceScan`) après quelques secondes pour la
batterie. Idées : radar de la classe (RSSI), balise du magasin
(« Bienvenue : −10 % » à moins de 2 m), imprimante thermique de tickets.
