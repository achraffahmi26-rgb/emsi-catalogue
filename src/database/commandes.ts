import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import type {
  Commande,
  CommandeArticle,
  NouvelleCommande,
} from "../redux/commandesTypes";

type CommandeRow = {
  id: number;
  date: string;
  login: string;
  articles: string;
  total: number;
  latitude: number | null;
  longitude: number | null;
  ville: string | null;
};

let databasePromise: Promise<SQLiteDatabase> | null = null;

function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync("emsi-catalogue.db")
      .then(async (database) => {
        await database.execAsync(`
          CREATE TABLE IF NOT EXISTS commandes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            login TEXT NOT NULL,
            articles TEXT NOT NULL,
            total REAL NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_commandes_login
          ON commandes(login);
        `);
        // Atelier GPS : ajouter les colonnes de position si elles
        // n'existent pas encore (la base existe déjà, on ne perd rien).
        const colonnes = await database.getAllAsync<{ name: string }>(
          "PRAGMA table_info(commandes)",
        );
        const noms = colonnes.map((c) => c.name);
        if (!noms.includes("latitude"))
          await database.execAsync(
            "ALTER TABLE commandes ADD COLUMN latitude REAL",
          );
        if (!noms.includes("longitude"))
          await database.execAsync(
            "ALTER TABLE commandes ADD COLUMN longitude REAL",
          );
        if (!noms.includes("ville"))
          await database.execAsync(
            "ALTER TABLE commandes ADD COLUMN ville TEXT",
          );
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}

function isCommandeArticle(value: unknown): value is CommandeArticle {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const article = value as Record<string, unknown>;
  return (
    (typeof article.id === "string" || typeof article.id === "number") &&
    typeof article.nom === "string" &&
    typeof article.prix === "number" &&
    typeof article.quantite === "number"
  );
}

function parseCommandeRow(row: CommandeRow): Commande {
  const articles: unknown = JSON.parse(row.articles);
  if (!Array.isArray(articles) || !articles.every(isCommandeArticle)) {
    throw new Error(`Articles invalides dans la commande ${row.id}.`);
  }

  return {
    id: row.id,
    date: row.date,
    login: row.login,
    articles,
    total: row.total,
    latitude: nombreOuNull(row.latitude),
    longitude: nombreOuNull(row.longitude),
    ville: row.ville ? String(row.ville) : null,
  };
}

// Une coordonnée doit être un vrai nombre, sinon on enregistre NULL.
function nombreOuNull(valeur: unknown): number | null {
  return typeof valeur === "number" && Number.isFinite(valeur)
    ? valeur
    : null;
}

export async function chargerToutesLesCommandes(): Promise<Commande[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<CommandeRow>(
    `SELECT id, date, login, articles, total, latitude, longitude, ville
     FROM commandes
     ORDER BY id DESC`,
  );
  return rows.map(parseCommandeRow);
}

export async function enregistrerCommande(
  commande: NouvelleCommande,
): Promise<Commande> {
  const database = await getDatabase();
  const result = await database.runAsync(
    `INSERT INTO commandes (date, login, articles, total, latitude, longitude, ville)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    commande.date,
    commande.login,
    JSON.stringify(commande.articles),
    commande.total,
    nombreOuNull(commande.latitude),
    nombreOuNull(commande.longitude),
    commande.ville ? String(commande.ville) : null,
  );

  return { ...commande, id: result.lastInsertRowId };
}

export async function supprimerCommandeEnBase(
  id: Commande["id"],
  login: Commande["login"],
): Promise<void> {
  const database = await getDatabase();
  const result = await database.runAsync(
    "DELETE FROM commandes WHERE id = ? AND login = ?",
    id,
    login,
  );

  if (result.changes === 0) {
    throw new Error("La commande n'existe plus dans la base de données.");
  }
}

export async function viderHistoriqueEnBase(
  login: Commande["login"],
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM commandes WHERE login = ?", login);
}
