import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

// Vibrations sûres : aucun effet sur le web, jamais d'erreur bloquante.
export function vibrerSucces() {
  if (Platform.OS === "web") return;
  void Haptics.notificationAsync(
    Haptics.NotificationFeedbackType.Success,
  ).catch(() => {});
}

export function vibrerErreur() {
  if (Platform.OS === "web") return;
  void Haptics.notificationAsync(
    Haptics.NotificationFeedbackType.Error,
  ).catch(() => {});
}

export function vibrerToucher() {
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
    () => {},
  );
}
