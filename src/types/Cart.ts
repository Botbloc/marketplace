export type CartItem = {
  id: string | number;
  quantity: number | string;
  currency?: string;
  price?: number | string;
  product_name?: string;
};

export type UseCartProps = {
  local_cart?: CartItem[];
};

export type CartResponse = { cart?: CartItem[] };
export type CartMutationResponse = { cart?: { items?: CartItem[] } };
export type CartMergeResponse = { cart: { items: CartItem[] } };

export type CartMergeRequest = {
  mergeRequestId: string;
  items: CartItem[];
};

export type PendingCartMerge = CartMergeRequest & { createdAt: string };
