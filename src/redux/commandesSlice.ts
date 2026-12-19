import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  chargerToutesLesCommandes,
  enregistrerCommande,
  supprimerCommandeEnBase,
  viderHistoriqueEnBase,
} from "../database/commandes";
import type {
  Commande,
  NouvelleCommande,
} from "./commandesTypes";

type CommandesState = {
  liste: Commande[];
  initialisation: "idle" | "loading" | "ready" | "error";
  initialisationErreur: string | null;
  enregistrementEnCours: boolean;
  erreurAction: string | null;
};

const initialState: CommandesState = {
  liste: [],
  initialisation: "idle",
  initialisationErreur: null,
  enregistrementEnCours: false,
  erreurAction: null,
};

function messageErreur(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Une erreur inattendue est survenue.";
}

export const chargerCommandes = createAsyncThunk<
  Commande[],
  void,
  { rejectValue: string }
>("commandes/charger", async (_, { rejectWithValue }) => {
  try {
    return await chargerToutesLesCommandes();
  } catch (error) {
    return rejectWithValue(messageErreur(error));
  }
});

export const ajouterCommande = createAsyncThunk<
  Commande,
  NouvelleCommande,
  {
    rejectValue: string;
    state: { commandes: CommandesState };
  }
>(
  "commandes/ajouter",
  async (commande, { rejectWithValue }) => {
    try {
      return await enregistrerCommande(commande);
    } catch (error) {
      return rejectWithValue(messageErreur(error));
    }
  },
  {
    condition: (_, { getState }) =>
      !getState().commandes.enregistrementEnCours,
  },
);

export const supprimerCommande = createAsyncThunk<
  Commande["id"],
  { id: Commande["id"]; login: Commande["login"] },
  { rejectValue: string }
>(
  "commandes/supprimer",
  async ({ id, login }, { rejectWithValue }) => {
    try {
      await supprimerCommandeEnBase(id, login);
      return id;
    } catch (error) {
      return rejectWithValue(messageErreur(error));
    }
  },
);

export const viderHistorique = createAsyncThunk<
  Commande["login"],
  Commande["login"],
  { rejectValue: string }
>("commandes/vider", async (login, { rejectWithValue }) => {
  try {
    await viderHistoriqueEnBase(login);
    return login;
  } catch (error) {
    return rejectWithValue(messageErreur(error));
  }
});

const commandesSlice = createSlice({
  name: "commandes",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(chargerCommandes.pending, (state) => {
        state.initialisation = "loading";
        state.initialisationErreur = null;
      })
      .addCase(chargerCommandes.fulfilled, (state, action) => {
        state.liste = action.payload;
        state.initialisation = "ready";
      })
      .addCase(chargerCommandes.rejected, (state, action) => {
        state.initialisation = "error";
        state.initialisationErreur =
          action.payload ?? action.error.message ?? "Échec de lecture SQLite.";
      })
      .addCase(ajouterCommande.pending, (state) => {
        state.enregistrementEnCours = true;
        state.erreurAction = null;
      })
      .addCase(ajouterCommande.fulfilled, (state, action) => {
        state.enregistrementEnCours = false;
        if (!state.liste.some((item) => item.id === action.payload.id)) {
          state.liste.unshift(action.payload);
        }
      })
      .addCase(ajouterCommande.rejected, (state, action) => {
        state.enregistrementEnCours = false;
        if (!action.meta.condition) {
          state.erreurAction =
            action.payload ??
            action.error.message ??
            "Échec d'enregistrement SQLite.";
        }
      })
      .addCase(supprimerCommande.pending, (state) => {
        state.erreurAction = null;
      })
      .addCase(supprimerCommande.fulfilled, (state, action) => {
        state.liste = state.liste.filter(
          (commande) => commande.id !== action.payload,
        );
      })
      .addCase(supprimerCommande.rejected, (state, action) => {
        state.erreurAction =
          action.payload ??
          action.error.message ??
          "Échec de suppression SQLite.";
      })
      .addCase(viderHistorique.pending, (state) => {
        state.erreurAction = null;
      })
      .addCase(viderHistorique.fulfilled, (state, action) => {
        state.liste = state.liste.filter(
          (commande) => commande.login !== action.payload,
        );
      })
      .addCase(viderHistorique.rejected, (state, action) => {
        state.erreurAction =
          action.payload ??
          action.error.message ??
          "Échec de suppression SQLite.";
      });
  },
});

export default commandesSlice.reducer;
