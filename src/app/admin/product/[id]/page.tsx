import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { query } from "@/lib/db";
import { ProductRow } from "@/lib/products";
import { PhotoUpload } from "./PhotoUpload";
import { ProductForm } from "./ProductForm";

export const metadata: Metadata = { title: "Edit product", robots: { index: false } };

export default async function EditProductPage({ params }: PageProps<"/admin/product/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const product = id === "new" ? null : (await query<ProductRow>("SELECT * FROM products WHERE id = $1", [id]))[0] ?? notFound();
  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-serif-brand text-3xl mb-6">{product ? product.name : "Add a product"}</h1>
      {product && <PhotoUpload id={product.id} image={product.image_url} />}
      <ProductForm product={product} />
    </main>
  );
}
