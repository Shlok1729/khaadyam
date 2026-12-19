import { requireUser } from "@/lib/account";
import { AccountHeader } from "./AccountHeader";

// Each page checks the login too, because layouts are not re-run on every visit.
export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-20 flex flex-col">
      <AccountHeader firstName={user.name.split(" ")[0]} />
      <div className="mt-8 max-md:mt-5 md:mt-10">{children}</div>
    </main>
  );
}
