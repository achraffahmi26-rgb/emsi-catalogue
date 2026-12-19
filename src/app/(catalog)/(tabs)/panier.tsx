import { useState } from "react";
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
  const total = articles.reduce(
    (somme, article) => somme + article.prix * article.quantite,
    0,
  );

  async function commander() {
    if (!user || articles.length === 0 || enregistrementEnCours) {
      return;
    }

    const resultat = await dispatch(
      ajouterCommande({
        date: new Date().toLocaleString("fr-FR"),
        login: user.login,
        articles: articles.map((article) => ({ ...article })),
        total,
      }),
    );
    if (!ajouterCommande.fulfilled.match(resultat)) {
      return;
    }

    setMessage(
      `Commande validée pour ${user.nom ?? "l'utilisateur"} : ${total} DH`,
    );
    vider();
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
      <Text style={styles.total}>Total : {total} DH</Text>
      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: enregistrementEnCours }}
        disabled={enregistrementEnCours}
        onPress={() => void commander()}
        style={[styles.bouton, enregistrementEnCours && styles.boutonDesactive]}
      >
        <Text style={styles.texteBouton}>
          {enregistrementEnCours ? "Enregistrement…" : "Commander"}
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
});
