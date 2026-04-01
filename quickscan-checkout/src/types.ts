export interface Product {
  id: string;
  name: string;
  price: number;
  barcode: string;
  image?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type AppState = 'SCANNING' | 'CHECKOUT' | 'PAYMENT' | 'RECEIPT';
