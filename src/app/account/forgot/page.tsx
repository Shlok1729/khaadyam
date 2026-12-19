import type { Metadata } from "next";
import { connection } from "next/server";
import { ForgotPage } from "@/app/account/AuthPages";
import { emailEnabled } from "@/lib/notify";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default async function Page() {
  await connection();
  return <ForgotPage canEmail={emailEnabled()} />;
}
