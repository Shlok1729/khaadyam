"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import React, { useState } from "react";
import { Lock } from "lucide-react";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Catalog, linesForProducts } from "@/data/catalog";
import { openRazorpay } from "@/lib/openRazorpay";
import { quoteOrder, quoteSubscription, ResolvedLine, Tenure } from "@/lib/pricing";
import { SITE } from "@/lib/site";
import { usePersisted } from "@/lib/usePersisted";
import { Customer, STATES } from "@/lib/validation";

const EMPTY: Customer = { name: "", phone: "", email: "", line1: "", line2: "", city: "", state: "Karnataka", pincode: "" };
const parseSaved = (value: unknown): Customer => {
  const saved = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(
    Object.entries(EMPTY).map(([key, fallback]) => [key, typeof saved[key] === "string" ? saved[key] : fallback])
  ) as unknown as Customer;
};

/** plan is "custom", "box:<id>" or "family:<id>". */
function resolvePlan(plan: string, catalog: Catalog, customList: ResolvedLine[]): { name: string; nameKn: string; items: ResolvedLine[] } | null {
  if (plan === "custom") return { name: "Your own list", nameKn: "ನಿಮ್ಮದೇ ಪಟ್ಟಿ", items: customList };
  const [type, id] = plan.split(":");
  if (type === "box") {
    const box = catalog.boxes.find((b) => b.id === id);
    if (box) return { name: box.title, nameKn: box.kannadaTitle, items: catalog.resolve(linesForProducts(box.includedProductIds)) };
  }
  if (type === "family") {
    const found = catalog.families.find(({ family }) => family.id === id);
    if (found) {
      return { name: `${found.family.name} family`, nameKn: found.family.kannadaName, items: catalog.resolve(linesForProducts(found.productIds)) };
    }
  }
  return null;
}

const input =
  "w-full p-3 bg-white border border-[#D9CFBF] rounded-xl text-sm text-[#1D1A17] focus:outline-2 focus:outline-[#5F252D]";

type Channel = "razorpay" | "cod" | "whatsapp";

export function CheckoutForm({ plan, account, online, cod }: {
  plan: string | null;
  /** The signed-in customer, if any. The default address comes first. */
  account?: { name: string; phone: string; email: string; addresses: { id: string; details: Customer }[] };
  online: boolean;
  cod: boolean;
}) {
  const router = useRouter();
  const {
    lang, plateItems, clearPlate, boxNote, setBoxNote, customList,
    subscriptionTenure, setSubscriptionTenure, catalog,
  } = useKhaadyam();
  const kn = lang === "kn";
  const [saved, setSaved] = usePersisted<Customer>("khaadyam_address", EMPTY, parseSaved);
  const [edits, setEdits] = useState<Partial<Customer>>({});
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const channels: Channel[] = [
    ...(online ? (["razorpay"] as const) : []),
    ...(cod && !plan ? (["cod"] as const) : []),
    ...(SITE.whatsapp && !plan ? (["whatsapp"] as const) : []),
  ];
  const [chosen, setChosen] = useState<Channel | null>(null);
  const channel = chosen ?? channels[0];
  const channelLabel: Record<Channel, [string, string]> = {
    razorpay: kn ? ["ಆನ್‌ಲೈನ್ ಪಾವತಿ", "ಯುಪಿಐ, ಕಾರ್ಡ್, ನೆಟ್‌ಬ್ಯಾಂಕಿಂಗ್ · Razorpay"] : ["Pay online", "UPI, cards and netbanking, handled securely by Razorpay"],
    cod: kn ? ["ತಲುಪಿದಾಗ ನಗದು", "ಪಾರ್ಸೆಲ್ ಬಂದಾಗ ಪಾವತಿಸಿ"] : ["Cash on delivery", "Pay when the parcel arrives"],
    whatsapp: kn ? ["ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್", "ಅಲ್ಲಿ ದೃಢಪಡಿಸಿ ಪಾವತಿಸಿ"] : ["Order on WhatsApp", "We confirm and take payment there"],
  };

  const [addressId, setAddressId] = useState(account?.addresses[0]?.id ?? "new");
  const picked = account?.addresses.find((a) => a.id === addressId)?.details;
  const base: Customer = account ? { ...EMPTY, name: account.name, phone: account.phone, ...picked, email: account.email } : saved;
  const customer = { ...base, ...edits };
  const subscription = plan ? resolvePlan(plan, catalog, customList) : null;
  const items = plan ? subscription?.items ?? [] : plateItems;
  const quote = plan ? quoteSubscription(items, subscriptionTenure) : quoteOrder(items);

  const field = (name: keyof Customer, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="flex flex-col gap-1 text-xs font-semibold text-[#1D1A17]">
      {label}
      <input
        name={name}
        className={input}
        value={customer[name]}
        onChange={(e) => setEdits((prev) => ({ ...prev, [name]: e.target.value }))}
        {...extra}
      />
    </label>
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: plan ? "subscription" : "order",
          channel,
          lines: items.map((i) => ({ variantId: i.variant.id, quantity: i.quantity })),
          tenure: subscriptionTenure,
          planName: subscription?.name,
          customer,
          saveAddress: Boolean(account) && remember,
          note: boxNote,
          expectedTotal: quote.total,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (!account) {
        setSaved(remember ? customer : EMPTY);
        if (!remember) setEdits(customer);
      }

      if (channel === "razorpay") {
        const paid = await openRazorpay({
          mode: plan ? "subscription" : "order",
          id: result.id,
          key: result.key,
          razorpayId: plan ? result.razorpaySubscriptionId : result.razorpayOrderId,
          customer,
        });
        if (!paid) {
          setError(kn ? "ಪಾವತಿ ಪೂರ್ಣವಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ." : "The payment was not completed. You can try again when you are ready.");
          setBusy(false);
          return;
        }
      }
      if (!plan) clearPlate();
      router.push(result.url);
    } catch (problem) {
      setError(problem instanceof Error && problem.message ? problem.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 gap-4">
        <h1 className="font-serif-brand text-3xl">
          {busy ? (kn ? "ನಿಮ್ಮ ಆರ್ಡರ್ ತೆರೆಯುತ್ತಿದೆ…" : "Opening your order…") : kn ? "ನಿಮ್ಮ ತಟ್ಟೆ ಖಾಲಿಯಾಗಿದೆ" : "There is nothing to check out yet"}
        </h1>
        {!busy && (
          <Link href="/pantry" className="bg-[#5F252D] text-[#F4EFE6] px-6 py-3 rounded-full text-sm font-semibold">
            {kn ? "ಅಡುಗೆಮನೆ ನೋಡಿ" : "Browse the pantry"}
          </Link>
        )}
      </main>
    );
  }

  return (
    <main className="w-full max-w-5xl mx-auto px-4 md:px-8 py-10 md:py-16">
      <h1 className="font-serif-brand text-3xl md:text-5xl mb-8">
        {plan ? (kn ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ" : "Your monthly box") : kn ? "ಚೆಕ್‌ಔಟ್" : "Checkout"}
      </h1>
      <form onSubmit={submit} className="grid md:grid-cols-[1fr_22rem] gap-8 items-start">
        <div className="flex flex-col gap-4">
          <h2 className="font-semibold text-[#5F252D]">{kn ? "ಎಲ್ಲಿಗೆ ಕಳಿಸಬೇಕು?" : "Where should we send it?"}</h2>
          {!account && (
            <p className="text-sm text-[#5A5048]">
              {kn ? "ಖಾತೆ ಇದೆಯೇ? " : "Have an account? "}
              <Link href={`/account/login?next=${encodeURIComponent(plan ? `/checkout?plan=${plan}` : "/checkout")}`} className="underline">{kn ? "ಲಾಗಿನ್ ಮಾಡಿ" : "Log in"}</Link>
              {kn ? ". ಖಾತೆ ಇಲ್ಲದೆಯೂ ಆರ್ಡರ್ ಮಾಡಬಹುದು." : ". You can also order without one."}
            </p>
          )}
          {account && account.addresses.length > 0 && (
            <fieldset className="grid sm:grid-cols-2 gap-3">
              <legend className="sr-only">{kn ? "ಉಳಿಸಿದ ವಿಳಾಸಗಳು" : "Saved addresses"}</legend>
              {[...account.addresses, { id: "new", details: null }].map(({ id, details }) => (
                <label key={id} className={`border rounded-xl p-3 text-sm flex gap-2 cursor-pointer ${id === addressId ? "border-[#5F252D] bg-[#FBF8F2]" : "border-[#D9CFBF]"}`}>
                  <input type="radio" name="savedAddress" checked={id === addressId} onChange={() => { setAddressId(id); setEdits({}); }} />
                  {details ? <span><strong>{details.name}</strong><br />{details.line1}, {details.city} {details.pincode}</span> : <span>{kn ? "ಹೊಸ ವಿಳಾಸ" : "A new address"}</span>}
                </label>
              ))}
            </fieldset>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            {field("name", kn ? "ಪೂರ್ಣ ಹೆಸರು" : "Full name", { required: true, minLength: 2, maxLength: 100, autoComplete: "name" })}
            {field("phone", kn ? "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" : "Mobile number", { required: true, type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 20 })}
          </div>
          {field("email", kn ? "ಇಮೇಲ್ (ಐಚ್ಛಿಕ)" : "Email (optional)", { type: "email", autoComplete: "email", maxLength: 200 })}
          {field("line1", kn ? "ಮನೆ ಸಂಖ್ಯೆ ಮತ್ತು ರಸ್ತೆ" : "House number and street", { required: true, minLength: 5, maxLength: 200, autoComplete: "address-line1" })}
          {field("line2", kn ? "ಬಡಾವಣೆ, ಹೆಗ್ಗುರುತು (ಐಚ್ಛಿಕ)" : "Area, landmark (optional)", { maxLength: 200, autoComplete: "address-line2" })}
          <div className="grid sm:grid-cols-3 gap-4">
            {field("city", kn ? "ಊರು" : "City or town", { required: true, maxLength: 100, autoComplete: "address-level2" })}
            <label className="flex flex-col gap-1 text-xs font-semibold">
              {kn ? "ರಾಜ್ಯ" : "State"}
              <select className={input} value={customer.state} autoComplete="address-level1"
                onChange={(e) => setEdits((prev) => ({ ...prev, state: e.target.value }))}>
                {STATES.map((state) => <option key={state}>{state}</option>)}
              </select>
            </label>
            {field("pincode", kn ? "ಪಿನ್‌ಕೋಡ್" : "PIN code", { required: true, inputMode: "numeric", pattern: "[1-9][0-9]{5}", title: "6-digit PIN code", autoComplete: "postal-code", maxLength: 6 })}
          </div>
          {!plan && (
            <label className="flex flex-col gap-1 text-xs font-semibold">
              {kn ? "ಪೆಟ್ಟಿಗೆಗೆ ಸಂದೇಶ (ಐಚ್ಛಿಕ)" : "Note for the box (optional)"}
              <textarea rows={3} maxLength={500} className={input} value={boxNote} onChange={(e) => setBoxNote(e.target.value)} />
            </label>
          )}
          <label className="flex items-center gap-2 text-xs text-[#5A5048]">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            {kn ? (account ? "ನನ್ನ ಖಾತೆಯಲ್ಲಿ ವಿಳಾಸ ಉಳಿಸಿ" : "ಈ ಸಾಧನದಲ್ಲಿ ವಿಳಾಸ ಉಳಿಸಿ") : account ? "Save this address to my account" : "Remember this address on this device"}
          </label>
        </div>

        <aside className="bg-[#F4EFE6] border border-[#D9CFBF] rounded-3xl p-6 flex flex-col gap-4 md:sticky md:top-28">
          {subscription && (
            <>
              <h2 className="font-serif-brand text-xl">{kn ? subscription.nameKn : subscription.name}</h2>
              <label className="flex items-center justify-between text-xs font-semibold">
                {kn ? "ಅವಧಿ" : "For how long"}
                <select value={subscriptionTenure} className="p-2 bg-white border border-[#D9CFBF] rounded-lg"
                  onChange={(e) => setSubscriptionTenure(Number(e.target.value) as Tenure)}>
                  <option value={6}>{kn ? "6 ತಿಂಗಳು" : "6 months"}</option>
                  <option value={9}>{kn ? "9 ತಿಂಗಳು (5% ಉಳಿತಾಯ)" : "9 months (save 5%)"}</option>
                  <option value={12}>{kn ? "12 ತಿಂಗಳು (10% ಉಳಿತಾಯ)" : "12 months (save 10%)"}</option>
                </select>
              </label>
            </>
          )}
          <ul className="flex flex-col gap-2 text-sm">
            {items.map(({ product, variant, quantity }) => (
              <li key={variant.id} className="flex justify-between gap-3">
                <span>{quantity} × {kn ? product.kannadaTitle : product.title} <span className="text-[#6B6157]">({variant.weight})</span></span>
                <span>₹{variant.price * quantity}</span>
              </li>
            ))}
          </ul>
          <dl className="border-t border-[#D9CFBF] pt-3 text-sm flex flex-col gap-1">
            <div className="flex justify-between"><dt>{kn ? "ಉಪಮೊತ್ತ" : "Subtotal"}</dt><dd>₹{quote.subtotal}</dd></div>
            {quote.discount > 0 && <div className="flex justify-between text-[#506D41]"><dt>{kn ? "ರಿಯಾಯಿತಿ" : "Tenure saving"}</dt><dd>−₹{quote.discount}</dd></div>}
            <div className="flex justify-between"><dt>{kn ? "ವಿತರಣೆ" : "Delivery"}</dt><dd>{quote.delivery ? `₹${quote.delivery}` : kn ? "ಉಚಿತ" : "Free"}</dd></div>
            <div className="flex justify-between font-serif-brand text-xl text-[#5F252D] pt-2">
              <dt>{plan ? (kn ? "ಪ್ರತಿ ತಿಂಗಳು" : "Every month") : kn ? "ಒಟ್ಟು" : "Total"}</dt><dd>₹{quote.total}</dd>
            </div>
          </dl>
          {plan && (
            <p className="text-xs text-[#5A5048]">
              {kn
                ? `ಇಂದು ₹${quote.total}, ನಂತರ ${subscriptionTenure} ತಿಂಗಳವರೆಗೆ ಪ್ರತಿ ತಿಂಗಳೂ ಅಷ್ಟೇ ಮೊತ್ತ ಸ್ವಯಂ ಪಾವತಿಯಾಗುತ್ತದೆ. ಯಾವಾಗ ಬೇಕಾದರೂ ರದ್ದುಮಾಡಿ.`
                : `You pay ₹${quote.total} today, then the same amount automatically each month, ${subscriptionTenure} payments in all. Cancel any time.`}
            </p>
          )}
          {error && <p role="alert" className="text-sm text-[#B45431] font-medium">{error}</p>}
          {channels.length > 1 && (
            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-semibold mb-2">{kn ? "ಹೇಗೆ ಪಾವತಿಸುತ್ತೀರಿ?" : "How would you like to pay?"}</legend>
              {channels.map((key) => (
                <label key={key} className={`border rounded-xl p-3 text-sm flex gap-3 items-start cursor-pointer ${key === channel ? "border-[#5F252D] bg-white" : "border-[#D9CFBF]"}`}>
                  <input type="radio" name="channel" className="mt-1" checked={key === channel} onChange={() => setChosen(key)} />
                  <span><strong>{channelLabel[key][0]}</strong><span className="block text-xs text-[#6B6157]">{channelLabel[key][1]}</span></span>
                </label>
              ))}
            </fieldset>
          )}
          {channel ? (
            <>
              <button type="submit" disabled={busy}
                className="w-full bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 text-[#F4EFE6] py-3.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
                {channel === "razorpay" && <Lock className="w-4 h-4" />}
                {busy ? (kn ? "ದಯವಿಟ್ಟು ಕಾಯಿರಿ…" : "Please wait…")
                  : plan ? (kn ? "ಪ್ರಾರಂಭಿಸಿ ಮತ್ತು ಪಾವತಿಸಿ" : "Start and pay")
                  : channel === "razorpay" ? (kn ? `₹${quote.total} ಪಾವತಿಸಿ` : `Pay ₹${quote.total}`)
                  : kn ? "ಆರ್ಡರ್ ಮಾಡಿ" : "Place order"}
              </button>
              {channels.length === 1 && <p className="text-[11px] text-center text-[#6B6157]">{channelLabel[channel].join(" · ")}</p>}
            </>
          ) : (
            <p className="text-sm text-[#5A5048]">
              {kn ? "ಆನ್‌ಲೈನ್ ಪಾವತಿ ಸದ್ಯ ಲಭ್ಯವಿಲ್ಲ." : "Online payment is not available right now."}{" "}
              <Link href="/policies/contact" className="underline">{kn ? "ಸಂಪರ್ಕಿಸಿ" : "Contact us to order"}</Link>.
            </p>
          )}
        </aside>
      </form>
    </main>
  );
}
