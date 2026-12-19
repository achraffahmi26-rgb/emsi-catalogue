import { useCallback, useState } from "react";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { ajouterCommande } from "../../../redux/commandesSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { usePanier } from "../../../store/panierStore";
import NoteVocale from "../../../components/NoteVocale";
import { confirmerIdentite } from "../../../utilitaires/biometrie";
import { lirePosition } from "../../../utilitaires/position";
import { useSecousse } from "../../../utilitaires/secousse";

export default function PanierScreen() {
  const dispatch = useAppDispatch();
  const articles = usePanier((state) => state.articles);
  const ajouter = usePanier((state) => state.ajouter);
  const diminuer = usePanier((state) => state.diminuer);
  const retirer = usePanier((state) => state.retirer);
  const vider = usePanier((state) => state.vider);
  const { user } = useAuth();
  const enregistrementEnCours = useAppSelector(
    (state) => state.commandes.enregistrementEnCours,
  );
  const erreur = useAppSelector((state) => state.commandes.erreurAction);
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [demandeVider, setDemandeVider] = useState(false);
  const demanderVider = useCallback(() => setDemandeVider(true), []);
  // Secouer le téléphone propose de vider le panier (avec confirmation).
  useSecousse(demanderVider);
  const total = articles.reduce(
    (somme, article) => somme + article.prix * article.quantite,
    0,
  );

  async function commander() {
    if (!user || articles.length === 0 || enregistrementEnCours || envoi) {
      return;
    }
    setEnvoi(true);
    try {
      // Bonus 2 : empreinte / visage avant tout envoi.
      if (!(await confirmerIdentite())) {
        setMessage("Commande annulée");
        return;
      }
      // Atelier 1 : position (peut être null si refusée).
      const position = await lirePosition();
      const resultat = await dispatch(
        ajouterCommande({
          date: new Date().toLocaleString("fr-FR"),
          login: user.login,
          articles: articles.map((article) => ({ ...article })),
          total,
          latitude: position?.latitude ?? null,
          longitude: position?.longitude ?? null,
          ville: position?.ville ?? null,
        }),
      );
      if (!ajouterCommande.fulfilled.match(resultat)) {
        return; // échec : le panier n'est pas vidé
      }
      const commande = resultat.payload;
      // Atelier 3 : vibration de succès. Atelier 4 : annonce vocale.
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
      Speech.speak(
        `Commande numéro ${commande.id} enregistrée. Total : ${commande.total} dirhams.`,
        { language: "fr-FR" },
      );
      setMessage(
        `Commande n°${commande.id} enregistrée${position?.ville ? ` à ${position.ville}` : ""} : ${total} DH`,
      );
      vider();
    } finally {
      setEnvoi(false);
    }
  }

  if (articles.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Votre panier est vide</Text>
        {message !== "" ? <Text style={styles.succes}>{message}</Text> : null}
        {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {demandeVider ? (
        <View style={styles.bandeau}>
          <Text style={styles.texteBandeau}>
            Vous avez secoué le téléphone. Vider le panier ?
          </Text>
          <Pressable
            onPress={() => {
              vider();
              setDemandeVider(false);
            }}
          >
            <Text style={styles.oui}>Oui, vider</Text>
          </Pressable>
          <Pressable onPress={() => setDemandeVider(false)}>
            <Text style={styles.non}>Non</Text>
          </Pressable>
        </View>
      ) : null}
      {message !== "" ? <Text style={styles.succes}>{message}</Text> : null}
      <FlatList
        data={articles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.ligne}>
            <View style={styles.details}>
              <Text style={styles.nom}>{item.nom}</Text>
              <Text>
                {item.prix} DH × {item.quantite} ={" "}
                {item.prix * item.quantite} DH
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => diminuer(item.id)}
              style={styles.petitBouton}
            >
              <Text style={styles.texteBouton}>-</Text>
            </Pressable>
            <Text style={styles.quantite}>{item.quantite}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => ajouter(item)}
              style={styles.petitBouton}
            >
              <Text style={styles.texteBouton}>+</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => retirer(item.id)}
            >
              <Text style={styles.supprimer}>Supprimer</Text>
            </Pressable>
          </View>
        )}
      />
      <NoteVocale />
      <Text style={styles.total}>Total : {total} DH</Text>
      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: enregistrementEnCours || envoi }}
        disabled={enregistrementEnCours || envoi}
        onPress={() => void commander()}
        style={[
          styles.bouton,
          (enregistrementEnCours || envoi) && styles.boutonDesactive,
        ]}
      >
        <Text style={styles.texteBouton}>
          {enregistrementEnCours || envoi ? "Enregistrement…" : "Commander"}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={vider}
        style={[styles.bouton, styles.boutonVider]}
      >
        <Text style={styles.texteBouton}>Vider le panier</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: "#F3F6FA",
  },
  vide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F3F6FA",
  },
  titre: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#172B4D",
  },
  succes: {
    color: "#16A34A",
    marginTop: 15,
    textAlign: "center",
  },
  erreur: {
    color: "#DC2626",
    marginTop: 10,
    textAlign: "center",
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    gap: 8,
  },
  details: {
    flex: 1,
  },
  nom: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#172B4D",
  },
  petitBouton: {
    backgroundColor: "#1D4ED8",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quantite: {
    fontSize: 16,
    fontWeight: "bold",
    minWidth: 20,
    textAlign: "center",
  },
  supprimer: {
    color: "#DC2626",
    marginLeft: 6,
  },
  total: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "right",
    marginVertical: 15,
    color: "#172B4D",
  },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonVider: {
    backgroundColor: "#DC2626",
    marginTop: 10,
  },
  boutonDesactive: {
    opacity: 0.6,
  },
  texteBouton: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  bandeau: {
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    gap: 8,
  },
  texteBandeau: { color: "#92400E", fontWeight: "bold" },
  oui: { color: "#DC2626", fontWeight: "bold" },
  non: { color: "#1D4ED8", fontWeight: "bold" },
});
