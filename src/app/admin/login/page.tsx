import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Kitchen login", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="w-full max-w-sm mx-auto px-4 py-20">
      <h1 className="font-serif-brand text-3xl mb-6">Kitchen login</h1>
      <LoginForm />
    </main>
  );
}
