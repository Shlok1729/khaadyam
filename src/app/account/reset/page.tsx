import type { Metadata } from "next";
import { ResetPage } from "@/app/account/AuthPages";
import { MIN_PASSWORD, resetLinkWorks } from "@/lib/account";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function Page({ searchParams }: PageProps<"/account/reset">) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  return <ResetPage token={value} works={value !== "" && (await resetLinkWorks(value))} minPassword={MIN_PASSWORD} />;
}
