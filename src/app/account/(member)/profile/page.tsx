import type { Metadata } from "next";
import { MIN_PASSWORD, requireUser } from "@/lib/account";
import { ProfileView } from "./ProfileView";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };

export default async function ProfilePage() {
  const { name, phone, email } = await requireUser();
  return <ProfileView name={name} phone={phone} email={email} minPassword={MIN_PASSWORD} />;
}
