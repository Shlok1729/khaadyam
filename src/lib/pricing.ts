// The only place totals are calculated. The browser uses it for display and
// the server uses it again to decide what is actually charged.
import type { Product, ProductVariant } from "@/data/catalog";

export interface Line {
  variantId: string;
  quantity: number;
}

export interface ResolvedLine {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export type Tenure = 6 | 9 | 12;

export const MAX_QUANTITY = 50;
export const FREE_DELIVERY_FROM = 500;
export const DELIVERY_FEE = 49;
export const TENURE_DISCOUNT: Record<Tenure, number> = { 6: 0, 9: 0.05, 12: 0.1 };

export const subtotalOf = (items: ResolvedLine[]) =>
  items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);

const deliveryFor = (amount: number) => (amount === 0 || amount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE);

export function quoteOrder(items: ResolvedLine[]) {
  const subtotal = subtotalOf(items);
  const delivery = deliveryFor(subtotal);
  return { subtotal, discount: 0, delivery, total: subtotal + delivery };
}

export function quoteSubscription(items: ResolvedLine[], tenure: Tenure) {
  const subtotal = subtotalOf(items);
  const discount = Math.round(subtotal * TENURE_DISCOUNT[tenure]);
  const delivery = deliveryFor(subtotal);
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}
