import Image from "next/image";
import { Product } from "@/data/catalog";
import images from "@/data/product-images.json";

/** A file in public/products wins over the image set in the database. */
export const productImage = (product: Product): string | undefined =>
  (images as Record<string, string>)[product.id] ?? product.image;

/** The product's photo, or a brass katori in the family colour until one is added. */
export function ProductPhoto({ product, lang, sizes, label = true }: { product: Product; lang: string; sizes: string; label?: boolean }) {
  const src = productImage(product);
  if (src) {
    return <Image src={src} alt={product.title} fill sizes={sizes} className="object-cover" />;
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="h-[72%] max-h-44 aspect-square rounded-full border-4 border-[#C8A265] bg-gradient-to-br from-[#E3C588] via-[#B88E4B] to-[#8F6A2C] shadow-lg p-1.5">
        <div className="relative w-full h-full rounded-full shadow-inner flex items-center justify-center" style={{ backgroundColor: product.accentColor }}>
          <div className="absolute inset-1 rounded-full border border-dashed border-white/25" />
          {label && (
            <span className="text-xs text-[#FAF9F5] font-serif-brand text-center px-2">
              {(lang === "kn" ? product.kannadaTitle : product.title).split(" ")[0]}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
