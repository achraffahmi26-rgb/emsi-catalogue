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
};

export type NouvelleCommande = Omit<Commande, "id">;
