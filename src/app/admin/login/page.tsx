import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Kitchen login", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="w-full flex-1 flex items-center justify-center px-4 py-16 md:py-24">
      <div className="w-full max-w-md rounded-3xl bg-[#EFE5D6] px-6 md:px-10 py-8 md:py-10">
        <h1 className="font-serif-brand text-4xl leading-tight">The kitchen</h1>
        <p className="mt-2 mb-7 text-base text-[#5A5048]">Orders, products and memories. For the Khaadyam team only.</p>
        <LoginForm />
      </div>
    </main>
  );
}
