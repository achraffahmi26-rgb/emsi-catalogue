import { Redirect } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { useAppSelector } from "../../redux/hooks";

export default function ChiffreAffairesScreen() {
  const { user } = useAuth();
  const commandes = useAppSelector((state) => state.commandes.liste);

  if (user?.role !== "admin") {
    return <Redirect href="/articles" />;
  }

  const total = commandes.reduce((somme, c) => somme + c.total, 0);
  const parVille = new Map<string, number>();
  for (const c of commandes) {
    if (c.ville) parVille.set(c.ville, (parVille.get(c.ville) ?? 0) + c.total);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chiffre d&apos;Affaires</Text>
      <View style={styles.card}>
        <Text style={styles.total}>{total} DH</Text>
        <Text style={styles.message}>
          {commandes.length} commande(s) enregistrée(s) localement.
        </Text>
      </View>
      {[...parVille.entries()].map(([ville, montant]) => (
        <View key={ville} style={styles.card}>
          <Text style={styles.ville}>{ville}</Text>
          <Text style={styles.message}>{montant} DH</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA", padding: 15 },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#172B4D",
  },
  card: {
    backgroundColor: "white",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
  },
  total: { fontSize: 28, fontWeight: "bold", color: "#1D4ED8" },
  ville: { fontSize: 16, fontWeight: "bold", color: "#172B4D" },
  message: { color: "#475569", marginTop: 4 },
});
