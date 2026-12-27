export type Product = {
  id: string;
  name_ar: string;
  name_fr: string;
  description_ar: string | null;
  description_fr: string | null;
  price: number;
  category: string;
  image_url: string | null;
  active: boolean;
  created_at?: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};
