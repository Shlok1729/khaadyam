"use client";

import Image from "next/image";
import { bowlPicture } from "@/components/ServingPlate";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";
import { productImage } from "@/lib/product-image";

/** The product's photo, or a rendered bowl of it until one is added. */
export function ProductPhoto({ product, sizes }: { product: Product; sizes: string }) {
  const src = productImage(product);
  if (src) {
    return <Image src={src} alt={product.title} fill sizes={sizes} className="object-cover" />;
  }
  return <Image src={bowlPicture(product)} alt="" fill sizes={sizes} className="object-contain scale-[1.16]" />;
}

/** Says that rendered pictures are not photos. Shows nothing once every product here has its own photo. */
export function PictureNote({ products, className = "" }: { products: Product[]; className?: string }) {
  const { lang } = useKhaadyam();
  if (products.every(productImage)) return null;
  return (
    <p className={`text-xs text-[#6B6157] ${className}`}>
      {lang === "kn" ? "ಇವು ಚಿತ್ರಣಗಳು, ಫೋಟೋಗಳಲ್ಲ. ನಿಜವಾದ ಪದಾರ್ಥ ಬೇರೆಯಾಗಿ ಕಾಣಬಹುದು." : "Pictures are illustrations, not photos. What you receive may look different."}
    </p>
  );
}
