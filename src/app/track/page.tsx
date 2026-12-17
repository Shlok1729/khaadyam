import type { Metadata } from "next";
import { TrackPage } from "@/app/account/AuthPages";
import { getUser } from "@/lib/account";

export const metadata: Metadata = { title: "Track your order", robots: { index: false } };

export default async function Track() {
  return <TrackPage signedIn={Boolean(await getUser())} />;
}
