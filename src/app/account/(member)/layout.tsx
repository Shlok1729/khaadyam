import Link from "next/link";
import { logOut } from "@/app/account/actions";
import { requireUser } from "@/lib/account";

// Each page checks the login too, because layouts are not re-run on every visit.
export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <main className="w-full max-w-3xl mx-auto px-4 py-12 flex flex-col gap-6">
      <div className="flex justify-between items-center gap-4">
        <h1 className="font-serif-brand text-3xl">Namaskara, {user.name.split(" ")[0]}</h1>
        <form action={logOut}><button className="border border-[#5F252D] text-[#5F252D] hover:bg-[#E9DFCE] px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap">Log out</button></form>
      </div>
      <nav aria-label="Account" className="flex gap-5 text-sm border-b border-[#D9CFBF] pb-3">
        <Link href="/account" className="underline underline-offset-4">Orders</Link>
        <Link href="/account/addresses" className="underline underline-offset-4">Addresses</Link>
        <Link href="/account/profile" className="underline underline-offset-4">Profile</Link>
      </nav>
      {children}
    </main>
  );
}
