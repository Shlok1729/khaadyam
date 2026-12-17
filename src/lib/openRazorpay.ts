"use client";

interface RazorpayResult {
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayOptions {
  key: string;
  name: string;
  order_id?: string;
  subscription_id?: string;
  prefill?: { name?: string; contact?: string; email?: string };
  theme: { color: string };
  handler: (result: RazorpayResult) => void;
  modal: { ondismiss: () => void };
}
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

let loading: Promise<void> | undefined;

function loadScript() {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("The payment window could not load. Check your connection and try again."));
    };
    document.head.append(script);
  });
  return loading;
}

/** Resolves true after a payment, or false if the customer closed the window. */
export async function openRazorpay(options: {
  mode: "order" | "subscription";
  id: string;
  key: string;
  razorpayId: string;
  customer?: { name: string; phone: string; email: string };
}): Promise<boolean> {
  await loadScript();
  const result = await new Promise<RazorpayResult | null>((resolve) => {
    new window.Razorpay!({
      key: options.key,
      name: "Khaadyam",
      ...(options.mode === "subscription" ? { subscription_id: options.razorpayId } : { order_id: options.razorpayId }),
      prefill: options.customer && {
        name: options.customer.name,
        contact: `+91${options.customer.phone}`,
        email: options.customer.email || undefined,
      },
      theme: { color: "#5F252D" },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
  if (!result) return false;
  // If this call fails the payment is still safe: the order page and the
  // webhook both check with Razorpay directly.
  await fetch("/api/checkout/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: options.mode,
      id: options.id,
      paymentId: result.razorpay_payment_id,
      signature: result.razorpay_signature,
    }),
  }).catch((error) => console.error("Verification request failed", error));
  return true;
}
