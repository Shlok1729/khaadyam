import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  const { plan } = await searchParams;
  return <CheckoutForm plan={typeof plan === "string" ? plan : null} />;
}
