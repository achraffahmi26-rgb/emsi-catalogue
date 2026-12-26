export interface Article {
  code: string; nom: string; famille: string; gamme: string; marque: string;
  prixHT: number; tva: number; stock: number; seuilAlerte: number;
  unite: string; description: string; actif: boolean;
}
export declare function getArticles(): Promise<Article[]>;
export declare function getArticle(code: string): Promise<Article | undefined>;
export declare function calculerTTC(article: Article): number;
export declare function getEtatStock(article: Article): string;
