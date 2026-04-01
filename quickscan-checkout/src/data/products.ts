import { Product } from '../types';

export const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'Parle-G Biscuits', price: 10, barcode: '8901719119118' },
  { id: '2', name: 'Oreo Original', price: 35, barcode: '7622210815118' },
  { id: '3', name: 'Maggi Noodles', price: 14, barcode: '6001068586806' },
  { id: '4', name: 'Amul Butter 100g', price: 56, barcode: '8901262010013' },
  { id: '5', name: 'Coca Cola 500ml', price: 40, barcode: '5449000000996' },
  { id: '6', name: 'Lays Classic Salted', price: 20, barcode: '8901491101836' },
  { id: '7', name: 'Britannia Good Day', price: 30, barcode: '8901063013013' },
  { id: '8', name: 'Dairy Milk Silk', price: 80, barcode: '7622201138837' },
];

export const findProductByBarcode = (barcode: string): Product | undefined => {
  return MOCK_PRODUCTS.find(p => p.barcode === barcode);
};
