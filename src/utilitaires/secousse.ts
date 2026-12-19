import { useCallback } from "react";
import { Platform } from "react-native";
import { useFocusEffect } from "expo-router";
import { Accelerometer } from "expo-sensors";

// Appelle quandSecoue() quand on secoue le téléphone,
// SEULEMENT si l'écran est affiché ; se désabonne en le quittant.
export function useSecousse(quandSecoue: () => void) {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === "web") return; // pas d'accéléromètre dans le navigateur
      Accelerometer.setUpdateInterval(200); // 5 mesures par seconde
      const abonnement = Accelerometer.addListener(({ x, y, z }) => {
        const force = Math.sqrt(x * x + y * y + z * z); // ≈ 1 au repos
        if (force > 2.2) quandSecoue();
      });
      return () => abonnement.remove();
    }, [quandSecoue]),
  );
}
