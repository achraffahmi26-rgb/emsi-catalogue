import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { supprimerCommande, viderHistorique } from "../../redux/commandesSlice";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";

export default function CommandesScreen() {
  const toutesLesCommandes = useAppSelector(
    (state) => state.commandes.liste,
  );
  const initialisation = useAppSelector(
    (state) => state.commandes.initialisation,
  );
  const erreur = useAppSelector((state) => state.commandes.erreurAction);
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const mesCommandes = toutesLesCommandes.filter(
    (commande) => commande.login === user?.login,
  );

  if (mesCommandes.length === 0) {
    return (
      <View style={styles.vide}>
        {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
        <Text style={styles.titre}>Aucune commande pour le moment</Text>
        <Text style={styles.date}>
          Passez une commande depuis l&apos;onglet Panier.
        </Text>
      </View>
    );
  }

  function viderMesCommandes() {
    if (!user) {
      return;
    }

    void dispatch(viderHistorique(user.login));
  }

  return (
    <View style={styles.container}>
      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
      <FlatList
        data={mesCommandes}
        keyExtractor={(commande) => String(commande.id)}
        contentContainerStyle={styles.liste}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.titre}>Commande du {item.date}</Text>
            {item.articles.map((article, index) => (
              <Text key={`${article.id}-${index}`}>
                {article.nom} x {article.quantite} ={" "}
                {article.prix * article.quantite} DH
              </Text>
            ))}
            <Text style={styles.total}>Total : {item.total} DH</Text>
            {item.latitude !== null && item.longitude !== null ? (
              <Text style={styles.date}>
                Position : {item.ville ?? "ville inconnue"} (
                {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)})
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                void dispatch(
                  supprimerCommande({ id: item.id, login: item.login }),
                )
              }
            >
              <Text style={styles.supprimer}>Supprimer cette commande</Text>
            </Pressable>
          </View>
        )}
      />
      <Pressable
        accessibilityRole="button"
        onPress={viderMesCommandes}
        disabled={initialisation !== "ready"}
        style={styles.bouton}
      >
        <Text style={styles.texteBouton}>Vider mon historique</Text>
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
  liste: {
    flexGrow: 1,
  },
  vide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F3F6FA",
  },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
    gap: 4,
  },
  titre: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 4,
  },
  date: {
    color: "#475569",
    marginTop: 6,
    textAlign: "center",
  },
  total: {
    fontWeight: "bold",
    color: "#1D4ED8",
    marginTop: 6,
  },
  supprimer: {
    color: "#DC2626",
    marginTop: 8,
  },
  erreur: {
    color: "#DC2626",
    marginBottom: 10,
    textAlign: "center",
  },
  bouton: {
    backgroundColor: "#DC2626",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  texteBouton: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
