import type { FirestoreTimestamp } from "./User";

export type Products_type = {
    id: string
    img: string | string[]
    product_name: string
    price: number
    currency: string
    category: string
    stock: number
    condition: string
    rating: number
    shipping: string[]
    description: string
    status: string
    delivery_status: string
    specs: Record<string, string>
    active: boolean
    updatedAt?: string | FirestoreTimestamp
}

// Public responses may omit fields required by the admin editor.
export type Product = Pick<Products_type, "id"> &
  Partial<Omit<Products_type, "specs">> & {
    name?: string;
    preorder?: boolean;
    createdAt?: string;
    review?: unknown;
    specs?: Record<string, string | number>;
  };

export type ProductListItem = Product & Pick<Products_type, "price" | "currency">;

export type ProductFilters = {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  availability?: string;
  condition?: string;
  minRating?: number;
  shipping?: string;
  brand?: string[];
  sort?: string;
  order?: "asc" | "desc";
};

export type ProductsResponse = {
  products: ProductListItem[];
  nextCursor: string | null;
  count: number;
  hasMore: boolean;
  error?: string;
  details?: string;
};

export type ProductResponse = { product: Product };

export type ProductPageProps = {
  params: Promise<{ id: string }>;
};
