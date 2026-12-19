import { useCallback, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Accelerometer } from "expo-sensors";
import { vibrerSucces, vibrerToucher } from "../../utilitaires/vibreur";

const SEUIL_SECOUSSE = 2.2;

export default function AccelerometreScreen() {
  const [mesure, setMesure] = useState({ x: 0, y: 0, z: 0 });
  const [secoue, setSecoue] = useState(false);
  const [compteur, setCompteur] = useState(0);
  const dernier = useRef(0);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === "web") return;
      Accelerometer.setUpdateInterval(100);
      const abonnement = Accelerometer.addListener(({ x, y, z }) => {
        setMesure({ x, y, z });
        const force = Math.sqrt(x * x + y * y + z * z);
        const maintenant = Date.now();
        if (force > SEUIL_SECOUSSE && maintenant - dernier.current > 800) {
          dernier.current = maintenant;
          setSecoue(true);
          setCompteur((c) => c + 1);
          vibrerSucces();
          setTimeout(() => setSecoue(false), 1200);
        }
      });
      return () => abonnement.remove();
    }, []),
  );

  const force = Math.sqrt(
    mesure.x * mesure.x + mesure.y * mesure.y + mesure.z * mesure.z,
  );
  const largeur = Math.min(100, (force / 3) * 100);

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Accéléromètre</Text>
      <Text style={styles.sousTitre}>
        Bougez ou secouez le téléphone : les valeurs se mettent à jour en
        direct. Au repos, la force vaut environ 1 g (la gravité).
      </Text>
      {Platform.OS === "web" ? (
        <Text style={styles.avertissement}>
          Pas d'accéléromètre dans le navigateur : testez sur un vrai
          téléphone avec Expo Go.
        </Text>
      ) : null}
      <View style={styles.carte}>
        <Text style={styles.ligne}>X : {mesure.x.toFixed(2)} g</Text>
        <Text style={styles.ligne}>Y : {mesure.y.toFixed(2)} g</Text>
        <Text style={styles.ligne}>Z : {mesure.z.toFixed(2)} g</Text>
        <Text style={styles.force}>Force : {force.toFixed(2)} g</Text>
        <View style={styles.barreFond}>
          <View
            style={[
              styles.barre,
              {
                width: `${largeur}%`,
                backgroundColor: secoue ? "#DC2626" : "#1D4ED8",
              },
            ]}
          />
        </View>
        <Text style={styles.seuil}>Seuil de secousse : {SEUIL_SECOUSSE} g</Text>
      </View>
      <View style={[styles.etat, secoue && styles.etatSecoue]}>
        <Text style={styles.etatTexte}>
          {secoue ? "Secousse détectée !" : "En attente de secousse…"}
        </Text>
        <Text style={styles.compteur}>Secousses détectées : {compteur}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        style={styles.bouton}
        onPress={() => {
          vibrerToucher();
          setCompteur(0);
          setSecoue(false);
        }}
      >
        <Text style={styles.texteBouton}>Remettre le compteur à zéro</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA", padding: 15, gap: 12 },
  titre: { fontSize: 25, fontWeight: "bold", color: "#172B4D" },
  sousTitre: { color: "#475569", fontSize: 15 },
  avertissement: { color: "#B45309", fontWeight: "bold" },
  carte: { backgroundColor: "white", padding: 15, borderRadius: 10, gap: 6 },
  ligne: { fontSize: 18, color: "#172B4D" },
  force: { fontSize: 22, fontWeight: "bold", color: "#172B4D", marginTop: 6 },
  barreFond: {
    height: 14,
    backgroundColor: "#E2E8F0",
    borderRadius: 7,
    overflow: "hidden",
    marginTop: 8,
  },
  barre: { height: "100%", borderRadius: 7 },
  seuil: { color: "#64748B", fontSize: 13 },
  etat: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    gap: 4,
  },
  etatSecoue: { backgroundColor: "#FEE2E2" },
  etatTexte: { fontSize: 18, fontWeight: "bold", color: "#172B4D" },
  compteur: { color: "#475569" },
  bouton: {
    backgroundColor: "#172B4D",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  texteBouton: { color: "white", fontWeight: "bold" },
});
