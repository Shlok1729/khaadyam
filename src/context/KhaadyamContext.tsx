"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Storefront } from "@/app/api/storefront/route";
import { buildCatalog, Catalog, CustomerMemory, linesForProducts, MealPlate, Product, ProductVariant } from "@/data/catalog";
import { flyBowl } from "@/lib/bowl-flight";
import { Line, MAX_QUANTITY, quoteOrder, quoteSubscription, ResolvedLine, Tenure } from "@/lib/pricing";
import { usePersisted } from "@/lib/usePersisted";

type Lang = "en" | "kn";
type Door = "meal" | "category";

interface KhaadyamContextType {
  // Plate (cart)
  plateItems: ResolvedLine[];
  addToPlate: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  addMealToPlate: (meal: MealPlate) => void;
  removeFromPlate: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearPlate: () => void;
  plateSubtotal: number;
  plateItemCount: number;
  deliveryFee: number;
  plateTotal: number;
  boxNote: string;
  setBoxNote: (note: string) => void;
  isPlateOpen: boolean;
  setIsPlateOpen: (open: boolean) => void;

  shopDoor: Door;
  setShopDoor: (door: Door) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;

  activeProductModal: Product | null;
  /** Opens the quick view. `from` is what was tapped: a picture inside it flies into the view, and back on closing. */
  openProduct: (product: Product, from?: Element) => void;
  /** `still` closes without the bowl flying back. */
  closeProduct: (options?: { still?: boolean }) => void;

  // Subscription builder
  customList: ResolvedLine[];
  addToCustomList: (product: Product, variant: ProductVariant, quantity?: number) => void;
  updateCustomListQuantity: (variantId: string, quantity: number) => void;
  subscriptionTenure: Tenure;
  setSubscriptionTenure: (tenure: Tenure) => void;
  monthlyAmount: number;

  // Live data from the server
  catalog: Catalog;
  isSoldOut: (productId: string) => boolean;
  memories: CustomerMemory[];
  /** null until the server has answered. */
}

const KhaadyamContext = createContext<KhaadyamContextType | undefined>(undefined);

const NO_LINES: Line[] = [];
const STARTER_LIST = linesForProducts(["groundnut-chatnipudi", "niger-seed-chatnipudi", "lime-pickle"]);

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)));

// Only ids and quantities are stored, so saved carts always use current prices.
function parseStoredLines(value: unknown): Line[] {
  if (!Array.isArray(value)) return NO_LINES;
  return value
    .filter((l): l is Line => typeof l?.variantId === "string" && Number.isFinite(l?.quantity))
    .map((l) => ({ variantId: l.variantId, quantity: clamp(l.quantity) }));
}
const parseText = (value: unknown) => (typeof value === "string" ? value : "");
const parseLang = (value: unknown): Lang => (value === "kn" ? "kn" : "en");
const parseDoor = (value: unknown): Door => (value === "category" ? "category" : "meal");
const parseTenure = (value: unknown): Tenure => (value === 6 || value === 9 ? value : 12);

function withAdded(lines: Line[], added: Line[]): Line[] {
  return added.reduce<Line[]>((all, { variantId, quantity }) => {
    const exists = all.some((l) => l.variantId === variantId);
    return exists
      ? all.map((l) => (l.variantId === variantId ? { ...l, quantity: clamp(l.quantity + quantity) } : l))
      : [...all, { variantId, quantity: clamp(quantity) }];
  }, lines);
}
const without = (lines: Line[], variantId: string) => lines.filter((l) => l.variantId !== variantId);
const withQuantity = (lines: Line[], variantId: string, quantity: number) =>
  quantity < 1
    ? without(lines, variantId)
    : lines.map((l) => (l.variantId === variantId ? { ...l, quantity: clamp(quantity) } : l));

export function KhaadyamProvider({ initialProducts, children }: { initialProducts: Product[]; children: React.ReactNode }) {
  const [plateLines, setPlateLines] = usePersisted("khaadyam_plate", NO_LINES, parseStoredLines);
  const [boxNote, setBoxNote] = usePersisted("khaadyam_note", "", parseText);
  const [shopDoor, setShopDoor] = usePersisted<Door>("khaadyam_door", "meal", parseDoor);
  const [lang, setLang] = usePersisted<Lang>("khaadyam_lang", "en", parseLang);
  const [customLines, setCustomLines] = usePersisted("khaadyam_monthly", STARTER_LIST, parseStoredLines);
  const [subscriptionTenure, setSubscriptionTenure] = usePersisted<Tenure>("khaadyam_tenure", 12, parseTenure);

  const [isPlateOpen, setIsPlateOpen] = useState(false);
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const tapped = useRef<HTMLElement | null>(null);
  const [storefront, setStorefront] = useState<Storefront | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    fetch("/api/storefront")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(setStorefront)
      .catch((error) => {
        console.error("Could not load live stock", error);
        setStorefront({ products: initialProducts, memories: [] });
      });
  }, [initialProducts]);

  const products = storefront?.products ?? initialProducts;
  const catalog = useMemo(() => buildCatalog(products), [products]);
  const plateItems = useMemo(() => catalog.resolve(plateLines), [catalog, plateLines]);
  const customList = useMemo(() => catalog.resolve(customLines), [catalog, customLines]);
  const plateQuote = quoteOrder(plateItems);

  const addLines = (lines: Line[]) => {
    setPlateLines((prev) => withAdded(prev, lines));
    setIsPlateOpen(true);
  };

  return (
    <KhaadyamContext.Provider
      value={{
        plateItems,
        addToPlate: (product, variant = product.variants[0], quantity = 1) =>
          addLines([{ variantId: variant.id, quantity }]),
        addMealToPlate: (meal) => addLines(linesForProducts(meal.includedProductIds)),
        removeFromPlate: (variantId) => setPlateLines((prev) => without(prev, variantId)),
        updateQuantity: (variantId, quantity) => setPlateLines((prev) => withQuantity(prev, variantId, quantity)),
        clearPlate: () => {
          setPlateLines(NO_LINES);
          setBoxNote("");
        },
        plateSubtotal: plateQuote.subtotal,
        plateItemCount: plateItems.reduce((sum, item) => sum + item.quantity, 0),
        deliveryFee: plateQuote.delivery,
        plateTotal: plateQuote.total,
        boxNote,
        setBoxNote,
        isPlateOpen,
        setIsPlateOpen,
        shopDoor,
        setShopDoor,
        lang,
        setLang,
        activeProductModal,
        openProduct: (product, from) => {
          tapped.current = from?.querySelector("img") ?? null;
          flyBowl(() => setActiveProductModal(product), { from: tapped.current });
        },
        closeProduct: ({ still = false } = {}) => {
          if (!activeProductModal) return;
          const close = () => setActiveProductModal(null);
          if (still) close();
          else flyBowl(close, { to: () => tapped.current });
        },
        customList,
        addToCustomList: (_product, variant, quantity = 1) =>
          setCustomLines((prev) => withAdded(prev, [{ variantId: variant.id, quantity }])),
        updateCustomListQuantity: (variantId, quantity) =>
          setCustomLines((prev) => withQuantity(prev, variantId, quantity)),
        subscriptionTenure,
        setSubscriptionTenure,
        monthlyAmount: quoteSubscription(customList, subscriptionTenure).total,
        catalog,
        isSoldOut: (productId) => catalog.getProduct(productId)?.soldOut ?? false,
        memories: storefront?.memories ?? [],
      }}
    >
      {children}
    </KhaadyamContext.Provider>
  );
}

export function useKhaadyam() {
  const context = useContext(KhaadyamContext);
  if (!context) throw new Error("useKhaadyam must be used within a KhaadyamProvider");
  return context;
}
