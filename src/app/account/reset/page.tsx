import type { Metadata } from "next";
import { choosePassword } from "@/app/account/actions";
import { ActionForm, Field } from "@/components/ActionForm";
import { SubmitButton } from "@/components/SubmitButton";
import { MIN_PASSWORD } from "@/lib/account";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPage({ searchParams }: PageProps<"/account/reset">) {
  const { token } = await searchParams;
  return (
    <main className="w-full max-w-sm mx-auto px-4 py-16 flex flex-col gap-6">
      <h1 className="font-serif-brand text-3xl">Choose a new password</h1>
      <ActionForm action={choosePassword}>
        <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
        <Field label="New password" name="password" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters`} />
        <SubmitButton>Save password</SubmitButton>
      </ActionForm>
    </main>
  );
}
