import type { Metadata } from "next";
import { PolicyView } from "@/components/PolicyView";
import { POLICIES } from "@/data/policies";

export const dynamicParams = false;
export const generateStaticParams = () => POLICIES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: POLICIES.find((p) => p.slug === slug)?.title, alternates: { canonical: `/policies/${slug}` } };
}

export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  return <PolicyView slug={(await params).slug} />;
}
