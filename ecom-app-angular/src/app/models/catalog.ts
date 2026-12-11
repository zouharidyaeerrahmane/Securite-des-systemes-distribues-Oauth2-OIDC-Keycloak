export interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export type OrderState = 'PENDING' | 'CONFIRMED' | 'CANCELED';

export const orderStateLabels: Record<OrderState, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  CANCELED: 'Annulée'
};

export interface ProductItem {
  id: number;
  productId: string;
  price: number;
  quantity: number;
  product: Product;
}

export interface Order {
  id: string;
  date: string;
  state: OrderState;
  productItems: ProductItem[];
}
