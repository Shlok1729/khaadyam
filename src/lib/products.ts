import "server-only";
import { cache } from "react";
import { DEFAULT_PRODUCTS, FOOD_FAMILIES, Product } from "@/data/catalog";
import { query } from "@/lib/db";

/** A row of the products table. The id is also the product's web address. */
export interface ProductRow extends Record<string, unknown> {
  id: string;
  family: string;
  name: string;
  name_kn: string;
  price: number;
  weight: string;
  sold_out: boolean;
  tagline: string;
  description: string;
  amma_note: string;
  amma_note_kn: string;
  goes_with: string;
  ingredients: string;
  nutrition: string;
  shelf_life: string;
  image_url: string;
}

export const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Photos must come from our own Supabase Storage. */
export const isOwnPhoto = (url: string) =>
  /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/\S+$/.test(url);

function toProduct(row: ProductRow): Product {
  const note = row.amma_note || row.tagline;
  return {
    id: row.id,
    slug: row.id,
    title: row.name,
    kannadaTitle: row.name_kn || row.name,
    familyId: row.family,
    tagline: row.tagline,
    description: row.description,
    ammaNoteEn: note,
    ammaNote: row.amma_note_kn || note,
    goesWith: row.goes_with.split(",").map((item) => item.trim()).filter(Boolean),
    variants: [{ id: row.id, weight: row.weight, price: row.price }],
    accentColor: FOOD_FAMILIES.find((f) => f.id === row.family)?.accentColor ?? "#5F252D",
    soldOut: row.sold_out,
    image: isOwnPhoto(row.image_url) ? row.image_url : undefined,
    ingredients: row.ingredients || undefined,
    nutrition: row.nutrition || undefined,
    shelfLife: row.shelf_life || undefined,
  };
}

export const loadProducts = cache(async (): Promise<Product[]> => {
  if (!process.env.DATABASE_URL && process.env.NEXT_PHASE === "phase-production-build") {
    console.warn("DATABASE_URL is not set, so this build starts with the default catalog.");
    return DEFAULT_PRODUCTS;
  }
  return (await query<ProductRow>("SELECT * FROM products ORDER BY position")).map(toProduct);
});
