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
  };
}

export async function chargerToutesLesCommandes(): Promise<Commande[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<CommandeRow>(
    `SELECT id, date, login, articles, total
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
    `INSERT INTO commandes (date, login, articles, total)
     VALUES (?, ?, ?, ?)`,
    commande.date,
    commande.login,
    JSON.stringify(commande.articles),
    commande.total,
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
