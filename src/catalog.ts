export interface Product {
  id: string;
  name: string;
  priceCents: number;
  stock: number;
  warehouse: "WAW" | "BER";
}

export const products: Product[] = [
  { id: "p-100", name: "Linen Shirt", priceCents: 4900, stock: 12, warehouse: "WAW" },
  { id: "p-101", name: "Żółta Kurtka Przeciwdeszczowa", priceCents: 12900, stock: 4, warehouse: "WAW" },
  { id: "p-102", name: "Wool Beanie", priceCents: 1900, stock: 40, warehouse: "BER" },
  { id: "p-103", name: "Café Crème Mug", priceCents: 1500, stock: 0, warehouse: "BER" },
  { id: "p-104", name: "Canvas Tote", priceCents: 2500, stock: 25, warehouse: "WAW" },
  { id: "p-105", name: "Łódź Poster", priceCents: 3500, stock: 8, warehouse: "WAW" },
];

export function findProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
