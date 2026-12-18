import Image from "next/image";
import React from "react";
import { Product } from "@/data/catalog";
import { productImage } from "@/lib/product-image";

// Rendered pictures in public/thali: one for each family, and one for each product listed here.
const OWN_PICTURE = new Set([
  "lime-chutney", "red-chutney", "ginger-chutney", "karindi-chutney", "masala-khara", "tamarind-chutney", "methi-chutney", "garlic-chutney",
  "groundnut-chatnipudi", "bengal-gram-chatnipudi", "niger-seed-chatnipudi", "flax-seed-chatnipudi",
  "rasam-powder", "sambar-powder", "puliogare-mixture", "bisi-bele-bath-mixture", "vangi-bath-mixture",
  "badam-powder", "ragi-malt", "multigrain-malt",
  "rice-papad", "urad-dal-papad", "green-gram-papad", "multigrain-papad", "sandige",
  "mango-pickle", "nipattu", "kodbale", "palak-strips", "karad-kaddi",
]);

/** A bowl of the product, or of its family for products added later. The bowl fills 69% of the picture; the rest is its shadow. */
export const bowlPicture = (product: Pick<Product, "id" | "familyId">) => `/thali/${OWN_PICTURE.has(product.id) ? product.id : product.familyId}.webp`;

/** One round bowl, or the product's photo once it has one. */
export function Bowl({ product, className }: { product: Product; className: string }) {
  const photo = productImage(product);
  return (
    <span className={`relative shrink-0 rounded-full overflow-hidden ${className}`}>
      <Image src={photo ?? bowlPicture(product)} alt="" fill sizes="120px" className={photo ? "object-cover" : "scale-[1.42]"} />
    </span>
  );
}

/** Where bowl `index` of `count` sits around a plate, as a CSS position of its centre. */
export function seat(index: number, count: number, radius: number): React.CSSProperties {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  return { left: `${(50 + radius * Math.cos(angle)).toFixed(1)}%`, top: `${(50 + radius * Math.sin(angle)).toFixed(1)}%` };
}

/** Six bowls around the edge and one in the middle. */
export const PLATE_HOLDS = 7;

/** A brass plate with a bowl for each product. Each bowl opens that product. */
/** With `still`, only a picture: the bowls do not open anything. */
export function ServingPlate({ products, label, onOpen, className = "", still = false }: { products: Product[]; label: (product: Product) => string; onOpen: (product: Product, from: Element) => void; className?: string; still?: boolean }) {
  const count = products.length;
  const Seat = still ? "span" : "button";
  const size = count > 4 ? 43 : count === 4 ? 50 : 54;
  return (
    <div aria-hidden={still || undefined} className={`relative aspect-square ${className}`}>
      <Image src="/thali/tray.webp" alt="" width={1200} height={1200} sizes="(min-width: 1024px) 560px, 95vw" className="absolute -inset-[7.8%] w-[115.6%] h-[115.6%] max-w-none" />
      {products.map((product, index) => (
        <Seat
          key={product.id}
          {...(still ? {} : { type: "button" as const, onClick: (event: React.MouseEvent<HTMLButtonElement>) => onOpen(product, event.currentTarget), "aria-label": label(product) })}
          className="absolute rounded-full cursor-pointer group transition-[left,top,width,height] duration-500 motion-reduce:transition-none"
          style={{ ...(count === 1 || index === 6 ? { left: "50%", top: "50%" } : seat(index, Math.min(count, 6), count > 4 ? 30 : count === 4 ? 25 : 22.5)), width: `${size * 0.69}%`, height: `${size * 0.69}%`, translate: "-50% -50%" }}
        >
          {/* Only the round button takes taps: this picture is wider, and its shadow lies over the next bowl. */}
          <span className="serve absolute -inset-[22.5%] pointer-events-none" style={{ animationDelay: `${index * 110}ms` }}>
            <Image src={bowlPicture(product)} alt="" fill sizes="(min-width: 1024px) 270px, 45vw" className="transition-transform duration-500 group-hover:scale-105" />
          </span>
        </Seat>
      ))}
    </div>
  );
}
