import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signUp } from "@/app/account/actions";
import { ActionForm, Field } from "@/components/ActionForm";
import { SubmitButton } from "@/components/SubmitButton";
import { getUser, MIN_PASSWORD, safeNext } from "@/lib/account";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function SignUpPage({ searchParams }: PageProps<"/account/signup">) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  return (
    <main className="w-full max-w-sm mx-auto px-4 py-16 flex flex-col gap-6">
      <div>
        <h1 className="font-serif-brand text-3xl">Create an account</h1>
        <p className="text-sm text-[#5A5048] mt-2">Keep your addresses and orders in one place.</p>
      </div>
      <ActionForm action={signUp}>
        <input type="hidden" name="next" value={next} />
        <Field label="Full name" name="name" required minLength={2} maxLength={100} autoComplete="name" />
        <Field label="Mobile number" name="phone" type="tel" required maxLength={20} autoComplete="tel" />
        <Field label="Email" name="email" type="email" required maxLength={200} autoComplete="email" />
        <Field label="Password" name="password" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters`} />
        <SubmitButton>Create account</SubmitButton>
      </ActionForm>
      <p className="text-sm text-[#5A5048]">
        Have an account? <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="underline">Log in</Link>. See how we use your details in <Link href="/policies/privacy" className="underline">Privacy</Link>.
      </p>
    </main>
  );
}
