import { connection } from "next/server";
import { CustomerMemory, Product } from "@/data/catalog";
import { query } from "@/lib/db";
import { loadProducts } from "@/lib/products";

export interface Storefront {
  products: Product[];
  memories: CustomerMemory[];
}

export async function GET() {
  await connection();
  try {
    const [products, memories] = await Promise.all([
      loadProducts(),
      query<CustomerMemory & Record<string, unknown>>(
        "SELECT id, quote, author, city FROM memories WHERE approved ORDER BY created_at DESC LIMIT 40"
      ),
    ]);
    return Response.json({ products, memories } satisfies Storefront);
  } catch (error) {
    console.error("Could not load storefront data", error);
    return Response.json({ error: "Unavailable" }, { status: 503 });
  }
}
