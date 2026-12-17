import { getOrder, getSubscriptionRecord, recordOrderPayment, recordSubscriptionCharge, refreshSubscription } from "@/lib/orders";
import { getPayment, validCheckoutSignature } from "@/lib/razorpay";
import { readBody, text } from "@/lib/validation";

// Called by the browser right after Razorpay reports success. The signature is
// checked against the Razorpay id we stored, never one sent by the browser.
export async function POST(request: Request) {
  const body = await readBody(request);
  const id = text(body.id, 64);
  const paymentId = text(body.paymentId, 64);
  const signature = text(body.signature, 128);
  try {
    if (body.mode === "subscription") {
      const sub = await getSubscriptionRecord(id);
      if (!sub || !validCheckoutSignature(`${paymentId}|${sub.razorpay_subscription_id}`, signature)) {
        return Response.json({ error: "Payment could not be verified." }, { status: 400 });
      }
      await recordSubscriptionCharge(sub.razorpay_subscription_id, await getPayment(paymentId));
      await refreshSubscription(sub);
      return Response.json({ ok: true });
    }
    const order = await getOrder(id);
    if (!order?.razorpay_order_id || !validCheckoutSignature(`${order.razorpay_order_id}|${paymentId}`, signature)) {
      return Response.json({ error: "Payment could not be verified." }, { status: 400 });
    }
    return Response.json({ ok: await recordOrderPayment(await getPayment(paymentId)) });
  } catch (error) {
    console.error("Payment verification failed", error);
    return Response.json({ error: "We are still confirming your payment." }, { status: 500 });
  }
}
