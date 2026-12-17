import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { forgotPassword } from "@/app/account/actions";
import { ActionForm, Field } from "@/components/ActionForm";
import { SubmitButton } from "@/components/SubmitButton";
import { emailEnabled } from "@/lib/notify";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default async function ForgotPage() {
  await connection();
  return (
    <main className="w-full max-w-sm mx-auto px-4 py-16 flex flex-col gap-6">
      <h1 className="font-serif-brand text-3xl">Forgot your password?</h1>
      {emailEnabled() ? (
        <ActionForm action={forgotPassword}>
          <Field label="Email" name="email" type="email" required autoComplete="email" maxLength={200} />
          <SubmitButton>Send me a link</SubmitButton>
        </ActionForm>
      ) : (
        <p className="text-sm text-[#5A5048]">
          <Link href="/policies/contact" className="underline">Contact us</Link> from the email or phone number on your account, and we will send you a link to choose a new one.
        </p>
      )}
      <Link href="/account/login" className="text-sm underline">Back to log in</Link>
    </main>
  );
}
