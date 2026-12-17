import { buildCatalog } from "@/data/catalog";
import { addAddress, getUser } from "@/lib/account";
import { allow, clientIp } from "@/lib/db";
import { codEnabled, createOrder, createSubscription } from "@/lib/orders";
import { quoteOrder, quoteSubscription } from "@/lib/pricing";
import { loadProducts } from "@/lib/products";
import { paymentsEnabled, publicKey } from "@/lib/razorpay";
import { SITE } from "@/lib/site";
import { InputError, parseCustomer, parseLines, parseTenure, readBody, text } from "@/lib/validation";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    const requested = parseLines(body.lines);
    const customer = parseCustomer(body.customer);
    const subscribing = body.mode === "subscription";
    const channel = !subscribing && (body.channel === "whatsapp" || body.channel === "cod") ? body.channel : "razorpay";

    if (!{ whatsapp: SITE.whatsapp, cod: codEnabled(), razorpay: paymentsEnabled() }[channel]) {
      return fail("This way of ordering is not available right now.", 503);
    }
    if (!(await allow(`checkout:${clientIp(request.headers)}`, 20, 600))) {
      return fail("Too many attempts. Please wait a few minutes and try again.", 429);
    }

    const lines = buildCatalog(await loadProducts()).resolve(requested);
    if (lines.length !== requested.length) {
      throw new InputError("An item in your plate is no longer sold. Refresh the page and try again.");
    }
    const missing = lines.filter((line) => line.product.soldOut);
    if (missing.length) {
      throw new InputError(`Sold out right now: ${missing.map((line) => line.product.title).join(", ")}. Remove it to continue.`);
    }

    const tenure = subscribing ? parseTenure(body.tenure) : null;
    const quote = tenure ? quoteSubscription(lines, tenure) : quoteOrder(lines);
    if (body.expectedTotal !== quote.total) {
      return fail("Our prices have changed since you opened this page. Refresh to see the new total.", 409);
    }

    const user = await getUser();
    if (user && body.saveAddress === true) {
      // A full address book must not stop the order.
      await addAddress(user.id, customer).catch((error) => {
        if (!(error instanceof InputError)) throw error;
      });
    }
    if (tenure) {
      const sub = await createSubscription(lines, tenure, customer, text(body.planName, 60) || "Monthly box", user?.id ?? null);
      return Response.json({ url: `/subscription/${sub.id}`, id: sub.id, key: publicKey(), razorpaySubscriptionId: sub.razorpay_subscription_id });
    }
    const order = await createOrder(lines, customer, text(body.note, 500), channel, user?.id ?? null);
    return Response.json({ url: `/order/${order.id}`, id: order.id, key: publicKey(), razorpayOrderId: order.razorpay_order_id });
  } catch (error) {
    if (error instanceof InputError) return fail(error.message, 400);
    console.error("Checkout failed", error);
    return fail("We could not start your order. You have not been charged. Please try again.", 500);
  }
}
