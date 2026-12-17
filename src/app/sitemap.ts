import type { MetadataRoute } from "next";
import { POLICIES } from "@/data/policies";
import { loadProducts } from "@/lib/products";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    "",
    "/pantry",
    "/our-story",
    "/memory-wall",
    ...(await loadProducts()).map((p) => `/product/${p.slug}`),
    ...POLICIES.map((p) => `/policies/${p.slug}`),
  ].map((path) => ({ url: SITE.url + path }));
}
