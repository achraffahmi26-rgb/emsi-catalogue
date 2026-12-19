import * as Location from "expo-location";

export type PositionCommande = {
  latitude: number;
  longitude: number;
  ville: string | null;
};

// Renvoie { latitude, longitude, ville } ou null si refusé / impossible :
// la commande part quand même sans position.
export async function lirePosition(): Promise<PositionCommande | null> {
  try {
    // 1. Demander
    const { status } = await Location.requestForegroundPermissionsAsync();
    // 2. Vérifier
    if (status !== "granted") return null;
    // 3. Utiliser
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const { latitude, longitude } = pos.coords;
    let ville: string | null = null;
    try {
      const [adresse] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      ville = adresse?.city ?? adresse?.region ?? null;
    } catch {
      // Pas grave : on garde les coordonnées sans la ville.
    }
    return { latitude, longitude, ville };
  } catch {
    return null; // GPS désactivé, pas de signal… la commande part quand même.
  }
}
