import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getAddresses, getUser } from "@/lib/account";
import { codEnabled } from "@/lib/orders";
import { paymentsEnabled } from "@/lib/razorpay";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  const { plan } = await searchParams;
  const user = await getUser();
  const account = user && {
    name: user.name,
    phone: user.phone,
    email: user.email,
    addresses: (await getAddresses(user.id)).map(({ id, details }) => ({ id, details })),
  };
  return <CheckoutForm plan={typeof plan === "string" ? plan : null} account={account} online={paymentsEnabled()} cod={codEnabled()} />;
}
