import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { productImage } from "@/components/ProductPhoto";
import { loadProducts } from "@/lib/products";
import { SITE } from "@/lib/site";

export const generateStaticParams = async () => (await loadProducts()).map(({ slug }) => ({ slug }));

async function find(slug: string) {
  return (await loadProducts()).find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await find(slug);
  const image = productImage(product);
  return {
    title: `${product.title} (${product.kannadaTitle})`,
    description: `${product.title}, ${product.variants[0].weight} for ₹${product.variants[0].price}. ${product.tagline || product.description} Delivered across India from Davangere.`,
    alternates: { canonical: `/product/${slug}` },
    ...(image && { openGraph: { images: [image] } }),
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const product = await find((await params).slug);
  const image = productImage(product);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: (product.tagline || product.description),
    brand: { "@type": "Brand", name: "Khaadyam" },
    ...(image && { image: new URL(image, SITE.url).href }),
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.id,
      price: v.price,
      priceCurrency: "INR",
      availability: `https://schema.org/${product.soldOut ? "OutOfStock" : "InStock"}`,
      url: `${SITE.url}/product/${product.slug}`,
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <ProductDetail key={product.id} initial={product} />
    </>
  );
}
