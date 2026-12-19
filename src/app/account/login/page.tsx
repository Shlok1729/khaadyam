import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginPage } from "@/app/account/AuthPages";
import { getUser, safeNext } from "@/lib/account";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function Page({ searchParams }: PageProps<"/account/login">) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  return <LoginPage next={next} />;
}
