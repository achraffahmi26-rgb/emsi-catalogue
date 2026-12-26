import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";
import { calculerTTC, getArticle, type Article } from "../../services/articlesSupabase";

export default function Details() {
  const { code: routeCode } = useLocalSearchParams<{ code?: string | string[] }>();
  const code = Array.isArray(routeCode) ? routeCode[0] : routeCode;
  const [article, setArticle] = useState<Article | undefined>(undefined);
  const [chargement, setChargement] = useState(true);
  const [quantite, setQuantite] = useState(1);
  useEffect(() => {
    if (!code) { setChargement(false); return; }
    getArticle(code).then(setArticle).catch(() => setArticle(undefined))
      .finally(() => setChargement(false));
  }, [code]);

  if (chargement) {
    return <ActivityIndicator size="large" />;
  }
  if (!article) {
    return <Text>Article introuvable</Text>;
  }

  const total = calculerTTC(article) * quantite;

  return (
    <View style={styles.container}>

      <Text style={styles.titre}>
        {article.nom}
      </Text>

      <Text>Code : {article.code}</Text>
      <Text>Marque : {article.marque}</Text>
      <Text>Prix HT : {article.prixHT} MAD</Text>
      <Text>TVA : {article.tva}%</Text>
      <Text>Stock : {article.stock} {article.unite}</Text>
      <Text style={styles.prix}>
        Prix TTC : {calculerTTC(article)} MAD
      </Text>

      <Text style={styles.quantite}>
        Quantité : {quantite}
      </Text>

      <View style={styles.boutons}>

        <Button
          title="-"
          onPress={() =>
            setQuantite(Math.max(1, quantite - 1))
          }
        />

        <Button
          title="+"
          onPress={() => setQuantite(quantite + 1)}
        />

      </View>

      <Text style={styles.total}>
        Total TTC : {total.toFixed(2)} MAD
      </Text>

      <Button
        title="Retour au catalogue"
        onPress={() => router.back()}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F3F6FA"
  },

  titre: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20
  },

  prix: {
    fontSize: 18,
    marginTop: 15
  },

  quantite: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 25,
    marginBottom: 15
  },

  boutons: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 25
  },

  total: {
    fontSize: 22,
    fontWeight: "bold",
    color: "green",
    marginBottom: 25
  }

});