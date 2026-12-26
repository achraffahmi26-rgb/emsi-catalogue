import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { getArticles, type Article } from "../../services/articlesSupabase";

export default function Accueil() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    getArticles()
      .then(setArticles)
      .catch((e: Error) => setErreur(e.message))
      .finally(() => setChargement(false));
  }, []);
  if (chargement) return <ActivityIndicator size="large" />;
  if (erreur) return <Text style={styles.erreur}>{erreur}</Text>;
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Catalogue EMSI</Text>
      <FlatList
        data={articles}
        keyExtractor={(a) => a.code}
        renderItem={({ item: a }) => (
          <Pressable
            style={styles.carte}
            onPress={() => router.push({ pathname: "/details", params: { code: a.code } })}
          >
            <Text style={styles.nom}>{a.nom}</Text>
            <Text>{a.famille} - Stock : {a.stock} - {a.gamme}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F3F6FA" },
  titre: { fontSize: 24, fontWeight: "bold", color: "#DC2626", marginBottom: 12 },
  carte: { backgroundColor: "white", borderRadius: 10, padding: 14, marginBottom: 10 },
  nom: { fontWeight: "bold", fontSize: 16 },
  erreur: { color: "#DC2626", padding: 16 },
});
