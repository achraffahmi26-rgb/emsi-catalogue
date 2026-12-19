import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as LocalAuthentication from "expo-local-authentication";
import { vibrerErreur, vibrerSucces, vibrerToucher } from "../utilitaires/vibreur";

type Etat = "verification" | "verrouille" | "deverrouille";

// Verrou d'entrée : Face ID / empreinte si le téléphone le propose.
// Repli propre : web, pas de capteur ou rien de configuré = accès direct,
// et le mot de passe de connexion reste toujours possible.
export default function VerrouBiometrique({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<Etat>("verification");
  const [message, setMessage] = useState("");
  const enCours = useRef(false);

  const tenter = useCallback(async () => {
    if (enCours.current) return;
    enCours.current = true;
    try {
      if (Platform.OS === "web") {
        setEtat("deverrouille");
        return;
      }
      const aUnCapteur = await LocalAuthentication.hasHardwareAsync();
      const estConfigure = await LocalAuthentication.isEnrolledAsync();
      if (!aUnCapteur || !estConfigure) {
        setEtat("deverrouille");
        return;
      }
      const resultat = await LocalAuthentication.authenticateAsync({
        promptMessage: "Déverrouiller Catalogue EMSI",
        cancelLabel: "Annuler",
        fallbackLabel: "Mot de passe",
      });
      if (resultat.success) {
        vibrerSucces();
        setMessage("");
        setEtat("deverrouille");
      } else {
        vibrerErreur();
        setMessage("Authentification refusée ou annulée.");
        setEtat("verrouille");
      }
    } catch {
      // Capteur indisponible : on ne bloque jamais l'app.
      setEtat("deverrouille");
    } finally {
      enCours.current = false;
    }
  }, []);

  useEffect(() => {
    void tenter();
  }, [tenter]);

  if (etat === "deverrouille") return <>{children}</>;

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Catalogue EMSI</Text>
      <Text style={styles.sousTitre}>
        {etat === "verification"
          ? "Vérification de votre identité…"
          : "Application verrouillée"}
      </Text>
      {etat === "verification" ? (
        <ActivityIndicator size="large" color="#1D4ED8" />
      ) : (
        <>
          {message !== "" ? <Text style={styles.erreur}>{message}</Text> : null}
          <Pressable
            accessibilityRole="button"
            style={styles.bouton}
            onPress={() => {
              vibrerToucher();
              setEtat("verification");
              void tenter();
            }}
          >
            <Text style={styles.texteBouton}>
              Déverrouiller avec Face ID / empreinte
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.boutonSecondaire}
            onPress={() => {
              vibrerToucher();
              setEtat("deverrouille");
            }}
          >
            <Text style={styles.texteSecondaire}>
              Continuer vers la connexion par mot de passe
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    gap: 14,
    backgroundColor: "#F3F6FA",
  },
  titre: { fontSize: 28, fontWeight: "bold", color: "#172B4D" },
  sousTitre: { fontSize: 16, color: "#475569", textAlign: "center" },
  erreur: { color: "#DC2626", textAlign: "center" },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    alignSelf: "stretch",
  },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
  boutonSecondaire: { padding: 12, alignItems: "center" },
  texteSecondaire: { color: "#1D4ED8", fontWeight: "bold" },
});
