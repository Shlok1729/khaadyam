import type { Metadata } from "next";
import Link from "next/link";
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
    <main className="w-full max-w-3xl mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-16 md:pb-24">
      <Link href="/admin?tab=products" className="min-h-11 inline-flex items-center text-base text-[#5A5048] hover:text-[#5F252D]">← All products</Link>
      <h1 className="font-serif-brand text-4xl md:text-5xl leading-tight mt-1 mb-8">{product ? product.name : "Add a product"}</h1>
      {product && <PhotoUpload id={product.id} image={product.image_url} />}
      <ProductForm product={product} />
    </main>
  );
}
