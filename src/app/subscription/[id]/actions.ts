"use server";

import { revalidatePath } from "next/cache";
import type { Result } from "@/app/account/actions";
import { requireUser } from "@/lib/account";
import { getSubscriptionRecord, setSubscriptionStatus } from "@/lib/orders";
import { changeSubscription } from "@/lib/razorpay";
import { text } from "@/lib/validation";

export async function changeMyBox(form: FormData): Promise<Result> {
  const user = await requireUser();
  const action = text(form.get("action"), 10);
  if (action !== "pause" && action !== "resume" && action !== "cancel") return { error: "Unknown action." };
  const sub = await getSubscriptionRecord(text(form.get("id"), 64));
  if (!sub || sub.user_id !== user.id) return { error: "This monthly box could not be found." };
  try {
    const updated = await changeSubscription(sub.razorpay_subscription_id, action);
    await setSubscriptionStatus(sub.razorpay_subscription_id, updated.status);
  } catch (error) {
    console.error(`Could not ${action} subscription ${sub.number}`, error);
    return { error: "That did not go through. Please try again, or contact us." };
  }
  revalidatePath(`/subscription/${sub.id}`);
  return { ok: action === "cancel" ? "Cancelled. No more payments will be taken." : action === "pause" ? "Paused." : "Started again." };
}
