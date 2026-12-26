import { useEffect, useState, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import * as Haptics from "expo-haptics";

const CLE_PIN = "catalogue-emsi-code-pin";
const CLE_WEBAUTHN = "catalogue-emsi-webauthn-id";

function versBase64(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}
function depuisBase64(texte: string): ArrayBuffer {
  const binaire = atob(texte);
  const octets = new Uint8Array(binaire.length);
  for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i);
  return octets.buffer;
}

export default function VerrouCode({ children }: { children: ReactNode }) {
  const [etape, setEtape] = useState<"chargement" | "creation" | "confirmation" | "saisie" | "web" | "ouvert">("chargement");
  const [code, setCode] = useState("");
  const [premier, setPremier] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (Platform.OS === "web") { setEtape("web"); return; }
    SecureStore.getItemAsync(CLE_PIN)
      .then((pin) => setEtape(pin ? "saisie" : "creation"))
      .catch(() => setEtape("creation"));
  }, []);

  async function valider(saisi: string) {
    if (etape === "creation") {
      setPremier(saisi); setCode(""); setEtape("confirmation");
      setMessage("Confirmez votre code");
      return;
    }
    if (etape === "confirmation") {
      if (saisi === premier) {
        await SecureStore.setItemAsync(CLE_PIN, saisi);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setEtape("ouvert");
      } else {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setCode(""); setPremier(""); setEtape("creation");
        setMessage("Les codes ne correspondent pas, recommencez");
      }
      return;
    }
    const pin = await SecureStore.getItemAsync(CLE_PIN);
    if (saisi === pin) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setEtape("ouvert");
    } else {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setCode(""); setMessage("Code incorrect");
    }
  }

  function touche(chiffre: string) {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const nouveau = (code + chiffre).slice(0, 4);
    setCode(nouveau);
    if (nouveau.length === 4) void valider(nouveau);
  }

  async function deverrouillerWeb() {
    try {
      if (!window.PublicKeyCredential) {
        setMessage("Windows Hello non disponible dans ce navigateur.");
        return;
      }
      const idStocke = localStorage.getItem(CLE_WEBAUTHN);
      if (!idStocke) {
        const identifiant = await navigator.credentials.create({
          publicKey: {
            challenge: crypto.getRandomValues(new Uint8Array(32)),
            rp: { name: "Catalogue EMSI" },
            user: {
              id: crypto.getRandomValues(new Uint8Array(16)),
              name: "catalogue-emsi",
              displayName: "Catalogue EMSI",
            },
            pubKeyCredParams: [
              { type: "public-key", alg: -7 },
              { type: "public-key", alg: -257 },
            ],
            authenticatorSelection: {
              authenticatorAttachment: "platform",
              userVerification: "required",
            },
          },
        });
        if (identifiant) {
          localStorage.setItem(CLE_WEBAUTHN, versBase64((identifiant as PublicKeyCredential).rawId));
          setEtape("ouvert");
        }
      } else {
        const resultat = await navigator.credentials.get({
          publicKey: {
            challenge: crypto.getRandomValues(new Uint8Array(32)),
            allowCredentials: [{ type: "public-key", id: depuisBase64(idStocke) }],
            userVerification: "required",
          },
        });
        if (resultat) setEtape("ouvert");
      }
    } catch {
      setMessage("Déverrouillage annulé ou refusé.");
    }
  }

  if (etape === "ouvert") return <>{children}</>;

  if (etape === "web") {
    return (
      <View style={styles.container}>
        <Text style={styles.titre}>Catalogue EMSI</Text>
        <Text style={styles.texte}>Déverrouillez avec Windows Hello (empreinte, visage ou PIN Windows).</Text>
        {message ? <Text style={styles.erreur}>{message}</Text> : null}
        <Pressable style={styles.bouton} onPress={() => void deverrouillerWeb()}>
          <Text style={styles.texteBouton}>Déverrouiller</Text>
        </Pressable>
      </View>
    );
  }

  const titre =
    etape === "creation" ? "Créez votre code PIN"
    : etape === "confirmation" ? "Confirmez votre code"
    : "Entrez votre code PIN";

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>{titre}</Text>
      <View style={styles.points}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.point, i < code.length && styles.pointPlein]} />
        ))}
      </View>
      {message ? <Text style={styles.erreur}>{message}</Text> : null}
      <View style={styles.clavier}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((t, i) =>
          t === "" ? (
            <View key={i} style={styles.touche} />
          ) : (
            <Pressable
              key={i}
              style={styles.touche}
              onPress={() => (t === "⌫" ? setCode(code.slice(0, -1)) : touche(t))}
            >
              <Text style={styles.chiffre}>{t}</Text>
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#F2F0E9" },
  titre: { fontSize: 24, fontWeight: "bold", color: "#0B3048", marginBottom: 24, textAlign: "center" },
  texte: { color: "#0B3048", textAlign: "center", marginBottom: 16 },
  erreur: { color: "#DC2626", marginBottom: 12, textAlign: "center" },
  points: { flexDirection: "row", gap: 14, marginBottom: 20 },
  point: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: "#0B3048" },
  pointPlein: { backgroundColor: "#0B3048" },
  clavier: { flexDirection: "row", flexWrap: "wrap", width: 240, justifyContent: "center" },
  touche: { width: 72, height: 72, margin: 4, borderRadius: 36, alignItems: "center", justifyContent: "center", backgroundColor: "white" },
  chiffre: { fontSize: 26, color: "#0B3048" },
  bouton: { backgroundColor: "#0B3048", paddingVertical: 14, paddingHorizontal: 28, borderRadius: 10 },
  texteBouton: { color: "#F2F0E9", fontWeight: "bold", fontSize: 16 },
});
