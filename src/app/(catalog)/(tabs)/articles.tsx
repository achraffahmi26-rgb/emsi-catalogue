import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { calculerTTC, getArticles, getEtatStock, type Article } from "../../../services/articlesSupabase";
import { usePanier } from "../../../store/panierStore";

export default function ArticlesScreen() {
  const ajouter = usePanier((state) => state.ajouter);
  const [articles, setArticles] = useState<Article[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    getArticles()
      .then(setArticles)
      .catch((e: Error) => setErreur(e.message))
      .finally(() => setChargement(false));
  }, []);
  const articlesCatalogue = articles.map((article) => ({
    ...article,
    id: article.code,
    prix: calculerTTC(article),
  }));

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titre}>Articles</Text>
      <Pressable
        accessibilityRole="button"
        style={styles.boutonScanner}
        onPress={() => router.push("/scanner")}
      >
        <Text style={styles.texteBouton}>Scanner un QR code</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        style={styles.boutonScanner}
        onPress={() => router.push("/accelerometre")}
      >
        <Text style={styles.texteBouton}>Détection accéléromètre</Text>
      </Pressable>
      {chargement ? <ActivityIndicator size="large" /> : null}
      {erreur ? <Text>Impossible de charger les articles : {erreur}</Text> : null}
      {articlesCatalogue.map((item) => (
        <View key={item.code} style={styles.carte}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/details",
                params: { code: item.code },
              })
            }
          >
            <Text>
              <Text style={{ fontWeight: "bold" }}>{item.nom}</Text>
              {"\n"}{item.marque} — {getEtatStock(item)}
              {"\n"}Prix TTC : {item.prix} DH
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => ajouter(item)}
            style={styles.boutonAjouter}
          >
            <Text style={styles.texteBouton}>Ajouter au panier</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FA",
    padding: 15,
  },
  titre: {
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 20,
  },
  boutonScanner: {
    backgroundColor: "#172B4D",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  carte: {
    backgroundColor: "white",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
  },
  boutonAjouter: {
    backgroundColor: "#1D4ED8",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  texteBouton: {
    color: "white",
    fontWeight: "bold",
  },
});