import { markRefundedBy, recordOrderPayment, recordPaymentFailure, recordSubscriptionCharge, setSubscriptionStatus } from "@/lib/orders";
import { RazorpayPayment, RazorpaySubscription, validWebhookSignature } from "@/lib/razorpay";

interface Event {
  event: string;
  payload: { payment?: { entity: RazorpayPayment }; subscription?: { entity: RazorpaySubscription } };
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (!validWebhookSignature(raw, request.headers.get("x-razorpay-signature") ?? "")) {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }
  const { event, payload } = JSON.parse(raw) as Event;
  const payment = payload.payment?.entity;
  const subscription = payload.subscription?.entity;
  try {
    if (event === "subscription.charged" && subscription && payment) {
      await recordSubscriptionCharge(subscription.id, payment);
      await setSubscriptionStatus(subscription.id, subscription.status);
    } else if (event.startsWith("subscription.") && subscription) {
      await setSubscriptionStatus(subscription.id, subscription.status);
    } else if (event === "refund.processed" && payment?.status === "refunded") {
      await markRefundedBy("razorpay_payment_id", payment.id);
    } else if (event === "payment.failed" && payment?.order_id) {
      await recordPaymentFailure(payment.order_id);
    } else if ((event === "payment.captured" || event === "payment.authorized" || event === "order.paid") && payment) {
      await recordOrderPayment(payment);
    }
    return Response.json({ ok: true });
  } catch (error) {
    // A non-2xx reply makes Razorpay retry later.
    console.error(`Razorpay webhook ${event} failed`, error);
    return Response.json({ error: "Could not process event" }, { status: 500 });
  }
}
