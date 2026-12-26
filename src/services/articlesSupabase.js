const BASE = process.env.EXPO_PUBLIC_SUPABASE_URL + "/rest/v1/articles";
const CLE = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

async function lire(filtre) {
  const reponse = await fetch(BASE + filtre, { headers: { apikey: CLE } });
  if (!reponse.ok) {
    throw new Error("Erreur " + reponse.status + ": " + (await reponse.text()));
  }
  return reponse.json();
}

export function getArticles() {
  return lire("?select=*&order=code.asc");
}

export async function getArticle(code) {
  const lignes = await lire("?select=*&code=eq." + encodeURIComponent(code));
  return lignes[0];
}

export function calculerTTC(article) {
  return Math.round(article.prixHT * (1 + article.tva / 100) * 100) / 100;
}

export function getEtatStock(article) {
  if (article.stock === 0) return "Rupture de stock";
  if (article.stock <= article.seuilAlerte) return "Stock faible";
  return "En stock";
}
