import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignUpPage } from "@/app/account/AuthPages";
import { getUser, MIN_PASSWORD, safeNext } from "@/lib/account";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function Page({ searchParams }: PageProps<"/account/signup">) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  return <SignUpPage next={next} minPassword={MIN_PASSWORD} />;
}
