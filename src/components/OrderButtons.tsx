"use client";

import { useState } from "react";
import { quiet } from "@/app/account/ui";
import { useKhaadyam } from "@/context/KhaadyamContext";

/** Puts everything that is still sold back on the plate, at today's prices. */
export function OrderAgain({ items }: { items: { productId: string; title: string; quantity: number }[] }) {
  const { catalog, addToPlate, lang } = useKhaadyam();
  const [missing, setMissing] = useState<string[]>([]);
  const kn = lang === "kn";
  return (
    <>
      <button type="button" className={quiet} onClick={() => {
        const gone: string[] = [];
        for (const { productId, title, quantity } of items) {
          const product = catalog.getProduct(productId);
          if (product && !product.soldOut) addToPlate(product, product.variants[0], quantity);
          else gone.push((kn && product?.kannadaTitle) || title);
        }
        setMissing(gone);
      }}>
        {kn ? "ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಿ" : "Order again"}
      </button>
      {missing.length > 0 && <span role="status" className="text-base text-[#7A1F14] max-w-60">{kn ? `ಈಗ ಸಿಗುತ್ತಿಲ್ಲ: ${missing.join(", ")}` : `Not available now: ${missing.join(", ")}`}</span>}
    </>
  );
}

export const PrintButton = () => {
  const kn = useKhaadyam().lang === "kn";
  return <button type="button" className={`${quiet} print:hidden`} onClick={() => window.print()}>{kn ? "ರಸೀದಿ ಮುದ್ರಿಸಿ" : "Print receipt"}</button>;
};
