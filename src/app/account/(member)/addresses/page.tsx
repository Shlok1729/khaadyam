import type { Metadata } from "next";
import { deleteAddress, makeDefaultAddress } from "@/app/account/actions";
import { AddressForm } from "@/components/AddressForm";
import { getAddresses, requireUser } from "@/lib/account";

export const metadata: Metadata = { title: "Your addresses", robots: { index: false } };

export default async function AddressesPage() {
  const user = await requireUser();
  const addresses = await getAddresses(user.id);
  return (
    <>
      {addresses.map(({ id, details, is_default }) => (
        <article key={id} className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-5 text-sm flex flex-col gap-3">
          <address className="not-italic">
            <strong>{details.name}</strong>{is_default && <span className="ml-2 text-xs bg-[#E9DFCE] px-2 py-0.5 rounded-full">Default</span>}<br />
            {[details.line1, details.line2, details.city, details.state].filter(Boolean).join(", ")} {details.pincode}<br />
            {details.phone}
          </address>
          <div className="flex gap-4 text-xs font-semibold">
            {!is_default && <form action={makeDefaultAddress}><input type="hidden" name="id" value={id} /><button className="underline cursor-pointer">Make default</button></form>}
            <form action={deleteAddress}><input type="hidden" name="id" value={id} /><button className="underline cursor-pointer text-[#B45431]">Delete</button></form>
          </div>
          <details>
            <summary className="cursor-pointer text-xs font-semibold mb-3">Edit</summary>
            <AddressForm id={id} details={details} />
          </details>
        </article>
      ))}
      {/* A new key after each save, so the form opens empty again. */}
      <details key={addresses.length} open={addresses.length === 0} className="border border-[#D9CFBF] rounded-2xl p-5">
        <summary className="cursor-pointer font-semibold text-sm">Add an address</summary>
        <div className="mt-4"><AddressForm details={{ name: user.name, phone: user.phone }} /></div>
      </details>
    </>
  );
}
