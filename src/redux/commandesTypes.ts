export type CommandeArticle = {
  id: string | number;
  nom: string;
  prix: number;
  quantite: number;
};

export type Commande = {
  id: number;
  date: string;
  login: string;
  articles: CommandeArticle[];
  total: number;
  latitude: number | null;
  longitude: number | null;
  ville: string | null;
};

export type NouvelleCommande = Omit<Commande, "id">;
