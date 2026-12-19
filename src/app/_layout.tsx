import { useEffect } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { chargerCommandes } from "../redux/commandesSlice";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { store } from "../redux/store";
import VerrouBiometrique from "../components/VerrouBiometrique";

function RootNavigator() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const initialisation = useAppSelector(
    (state) => state.commandes.initialisation,
  );
  const erreur = useAppSelector(
    (state) => state.commandes.initialisationErreur,
  );

  useEffect(() => {
    void dispatch(chargerCommandes());
  }, [dispatch]);

  if (initialisation === "idle" || initialisation === "loading") {
    return (
      <View style={styles.message}>
        <ActivityIndicator size="large" />
        <Text style={styles.texte}>Chargement des commandes…</Text>
      </View>
    );
  }

  if (initialisation === "error") {
    return (
      <View style={styles.message}>
        <Text style={styles.erreur}>
          Impossible de lire l’historique des commandes : {erreur}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void dispatch(chargerCommandes())}
          style={styles.bouton}
        >
          <Text style={styles.texteBouton}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(catalog)" options={{ headerShown: false }} />
        <Stack.Screen name="explore" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={user === null}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  message: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
    backgroundColor: "#F3F6FA",
  },
  texte: {
    color: "#172B4D",
  },
  erreur: {
    color: "#DC2626",
    textAlign: "center",
  },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 14,
    borderRadius: 8,
  },
  texteBouton: {
    color: "white",
    fontWeight: "bold",
  },
});

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <VerrouBiometrique>
          <RootNavigator />
        </VerrouBiometrique>
      </AuthProvider>
    </Provider>
  );
}