import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { calculerTTC, getArticles, type Article } from "../../services/articlesSupabase";

// Étiquettes QR imprimables / scannables à l'écran, une par produit.
// Le QR contient « EMSI-PRODUIT:ART001 » ; le prix est relu dans le catalogue.
export default function EtiquettesScreen() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [chargement, setChargement] = useState(true);
  useEffect(() => {
    getArticles().then(setArticles).catch(() => setArticles([]))
      .finally(() => setChargement(false));
  }, []);
  if (chargement) return <ActivityIndicator size="large" />;
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.grille}>
      {articles.map((article) => (
        <View key={article.code} style={styles.etiquette}>
          <QRCode value={`EMSI-PRODUIT:${article.code}`} size={140} />
          <Text style={styles.nom}>{article.nom}</Text>
          <Text style={styles.prix}>{calculerTTC(article)} DH</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA" },
  grille: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    padding: 15,
    justifyContent: "center",
  },
  etiquette: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#94A3B8",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    gap: 6,
    backgroundColor: "white",
    width: 180,
  },
  nom: { fontWeight: "bold", color: "#172B4D", textAlign: "center" },
  prix: { color: "#475569" },
});
