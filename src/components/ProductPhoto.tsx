import Image from "next/image";
import { artFor, FoodBowl } from "@/components/FoodBowl";
import { Product } from "@/data/catalog";
import images from "@/data/product-images.json";

/** The photo added in /admin, or else a file in public/products. */
export const productImage = (product: Product): string | undefined =>
  product.image ?? (images as Record<string, string>)[product.id];

/** The product's photo, or a drawn bowl of it until one is added. */
export function ProductPhoto({ product, sizes }: { product: Product; sizes: string }) {
  const src = productImage(product);
  if (src) {
    return <Image src={src} alt={product.title} fill sizes={sizes} className="object-cover" />;
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <FoodBowl art={artFor(product)} className="h-[82%] max-h-64 drop-shadow-lg" />
    </div>
  );
}
