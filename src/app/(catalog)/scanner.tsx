import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { articles, calculerTTC } from "../../data/Article";
import { usePanier } from "../../store/panierStore";

export default function ScannerScreen() {
  // Tous les hooks AVANT les "return" conditionnels
  const [permission, requestPermission] = useCameraPermissions();
  const [enPause, setEnPause] = useState(false); // évite de scanner 30 fois par seconde
  const [lampe, setLampe] = useState(false);
  const [message, setMessage] = useState("Visez le QR code d'un produit");
  const ajouter = usePanier((state) => state.ajouter);

  if (!permission) return <View style={styles.centre} />;
  if (!permission.granted) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>
          L&apos;app a besoin de la caméra pour scanner les produits.
        </Text>
        <Pressable style={styles.bouton} onPress={requestPermission}>
          <Text style={styles.texteBouton}>Autoriser la caméra</Text>
        </Pressable>
      </View>
    );
  }

  function quandScanne({ data }: { data: string }) {
    setEnPause(true);
    if (!data.startsWith("EMSI-PRODUIT:")) {
      setMessage("Ce QR code n'est pas un produit EMSI");
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      // Le produit est relu dans le catalogue : le prix vient toujours
      // de l'app, jamais du QR code. Le code peut être ART001 ou un numéro.
      const reference = data.split(":")[1]?.trim() ?? "";
      const produit =
        articles.find((article) => article.code === reference) ??
        (/^\d+$/.test(reference)
          ? articles[Number(reference) - 1]
          : undefined);
      if (!produit) {
        setMessage("Produit introuvable dans le catalogue");
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Error,
        );
      } else if (produit.stock === 0) {
        setMessage(`${produit.nom} est en rupture de stock`);
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Warning,
        );
      } else {
        ajouter({
          id: produit.code,
          nom: produit.nom,
          prix: calculerTTC(produit),
        });
        setMessage(`${produit.nom} ajouté au panier`);
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
      }
    }
    setTimeout(() => setEnPause(false), 1500); // prêt pour le prochain scan
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        enableTorch={lampe}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={enPause ? undefined : quandScanne}
      />
      <View style={styles.bas}>
        <Text style={styles.message}>{message}</Text>
        <Pressable style={styles.bouton} onPress={() => setLampe(!lampe)}>
          <Text style={styles.texteBouton}>
            {lampe ? "Éteindre la lampe" : "Allumer la lampe"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    gap: 15,
    backgroundColor: "#F3F6FA",
  },
  texte: { textAlign: "center", fontSize: 16, color: "#172B4D" },
  bas: { padding: 15, gap: 10, backgroundColor: "#172B4D" },
  message: { color: "white", textAlign: "center", fontSize: 16 },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  texteBouton: { color: "white", fontWeight: "bold" },
});
