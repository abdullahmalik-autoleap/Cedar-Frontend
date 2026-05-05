export interface NapaRoPart {
  _id: string;
  partNumber: string;
  description: string;
  brand: string;
  price: number;
  cost?: number;
  quantity: number;
  lineCode?: string;
  category?: string;
  imageUrl?: string;
  availability?: string;
}
