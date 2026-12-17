import { Product } from "@/data/catalog";
import images from "@/data/product-images.json";

/** The photo added in /admin, or else a file in public/products. */
export const productImage = (product: Product): string | undefined =>
  product.image ?? (images as Record<string, string>)[product.id];
