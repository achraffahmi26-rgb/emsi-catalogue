import { Platform } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";

// Renvoie true si l'utilisateur est bien le propriétaire du téléphone.
export async function confirmerIdentite(): Promise<boolean> {
  if (Platform.OS === "web") return true; // pas de biométrie dans le navigateur
  try {
    const aUnCapteur = await LocalAuthentication.hasHardwareAsync();
    const estConfigure = await LocalAuthentication.isEnrolledAsync();
    if (!aUnCapteur || !estConfigure) return true; // rien de configuré : on laisse passer
    const resultat = await LocalAuthentication.authenticateAsync({
      promptMessage: "Confirmer la commande",
      cancelLabel: "Annuler",
    });
    return resultat.success;
  } catch {
    return true;
  }
}
