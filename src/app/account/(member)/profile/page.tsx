import type { Metadata } from "next";
import { changePassword, deleteAccount, saveProfile } from "@/app/account/actions";
import { ActionForm, Field } from "@/components/ActionForm";
import { SubmitButton } from "@/components/SubmitButton";
import { MIN_PASSWORD, requireUser } from "@/lib/account";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="flex flex-col gap-10 max-w-md">
      <section>
        <h2 className="font-serif-brand text-xl mb-4">Your details</h2>
        <ActionForm action={saveProfile}>
          <Field label="Full name" name="name" required minLength={2} maxLength={100} autoComplete="name" defaultValue={user.name} />
          <Field label="Mobile number" name="phone" type="tel" required maxLength={20} autoComplete="tel" defaultValue={user.phone} />
          <p className="text-sm text-[#5A5048]">Email: {user.email}</p>
          <SubmitButton>Save</SubmitButton>
        </ActionForm>
      </section>
      <section>
        <h2 className="font-serif-brand text-xl mb-4">Change password</h2>
        <ActionForm action={changePassword}>
          <Field label="Current password" name="current" type="password" required autoComplete="current-password" maxLength={200} />
          <Field label="New password" name="password" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters`} />
          <SubmitButton>Change password</SubmitButton>
        </ActionForm>
      </section>
      <details>
        <summary className="cursor-pointer text-sm text-[#B45431]">Delete my account</summary>
        <div className="mt-4">
          <ActionForm action={deleteAccount} confirm="Delete your account and saved addresses? This cannot be undone.">
            <p className="text-sm text-[#5A5048]">This removes your login and saved addresses. We keep past orders for our accounts.</p>
            <Field label="Current password" name="current" type="password" required autoComplete="current-password" maxLength={200} />
            <SubmitButton>Delete my account</SubmitButton>
          </ActionForm>
        </div>
      </details>
    </div>
  );
}
