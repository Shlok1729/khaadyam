import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logIn } from "@/app/account/actions";
import { ActionForm, Field } from "@/components/ActionForm";
import { SubmitButton } from "@/components/SubmitButton";
import { getUser, safeNext } from "@/lib/account";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/account/login">) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  return (
    <main className="w-full max-w-sm mx-auto px-4 py-16 flex flex-col gap-6">
      <h1 className="font-serif-brand text-3xl">Log in</h1>
      <ActionForm action={logIn}>
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" required autoComplete="email" maxLength={200} />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" maxLength={200} />
        <SubmitButton>Log in</SubmitButton>
      </ActionForm>
      <p className="text-sm text-[#5A5048] flex flex-col gap-2">
        <Link href="/account/forgot" className="underline">Forgot your password?</Link>
        <span>New here? <Link href={`/account/signup?next=${encodeURIComponent(next)}`} className="underline">Create an account</Link></span>
        <span>Ordered as a guest? <Link href="/track" className="underline">Track your order</Link></span>
      </p>
    </main>
  );
}
