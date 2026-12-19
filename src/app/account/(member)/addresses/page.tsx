import type { Metadata } from "next";
import { getAddresses, MAX_ADDRESSES, requireUser } from "@/lib/account";
import { AddressesView } from "./AddressesView";

export const metadata: Metadata = { title: "Your addresses", robots: { index: false } };

export default async function AddressesPage() {
  const user = await requireUser();
  return <AddressesView addresses={await getAddresses(user.id)} name={user.name} phone={user.phone} limit={MAX_ADDRESSES} />;
}
