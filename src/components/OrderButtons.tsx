"use client";

import { useState } from "react";
import { secondary } from "@/components/ActionForm";
import { useKhaadyam } from "@/context/KhaadyamContext";

/** Puts everything that is still sold back on the plate, at today's prices. */
export function OrderAgain({ items }: { items: { productId: string; quantity: number }[] }) {
  const { catalog, addToPlate } = useKhaadyam();
  const [message, setMessage] = useState("");
  return (
    <>
      <button type="button" className={secondary} onClick={() => {
        let missing = 0;
        for (const { productId, quantity } of items) {
          const product = catalog.getProduct(productId);
          if (product && !product.soldOut) addToPlate(product, product.variants[0], quantity);
          else missing++;
        }
        setMessage(missing ? `${missing} ${missing === 1 ? "item is" : "items are"} not available right now.` : "");
      }}>
        Order again
      </button>
      {message && <span role="status" className="text-xs text-[#B45431]">{message}</span>}
    </>
  );
}

export const PrintButton = () => (
  <button type="button" className={`${secondary} print:hidden`} onClick={() => window.print()}>Print receipt</button>
);

