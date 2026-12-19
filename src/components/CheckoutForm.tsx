"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Lock } from "lucide-react";
import { box, Field, link, quiet, submit as button, useWords } from "@/app/account/ui";
import { ItemsPlate, OrderSummary } from "@/components/OrderParts";
import { onScroll } from "@/components/ScrollEffects";
import { ServingPlate } from "@/components/ServingPlate";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Catalog, linesForProducts } from "@/data/catalog";
import { openRazorpay } from "@/lib/openRazorpay";
import { quoteOrder, quoteSubscription, ResolvedLine, Tenure, TENURE_DISCOUNT } from "@/lib/pricing";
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

type Channel = "razorpay" | "cod" | "whatsapp";

const TENURES: Tenure[] = [6, 9, 12];
const choice = "relative rounded-2xl border-2 cursor-pointer transition-smooth has-focus-visible:outline-2 outline-offset-2 outline-[#5F252D]";
const picking = (on: boolean) => (on ? "border-[#5F252D] bg-white" : "border-[#D9CFBF] hover:border-[#B9AB97]");

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  const { kn } = useWords();
  return (
    <section>
      <h2 className={`mb-4 text-2xl md:text-3xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h2>
      {children}
    </section>
  );
}

/** The sold-out reply names the products, so it cannot be a fixed sentence. */
const soldOutKn = (reply: string) => reply.replace(/^Sold out right now: (.*)\. Remove it to continue\.$/, "ಈಗ ಖಾಲಿಯಾಗಿದೆ: $1. ಮುಂದುವರಿಯಲು ಅದನ್ನು ತೆಗೆಯಿರಿ.");

export function CheckoutForm({ plan, account, online, cod }: {
  plan: string | null;
  /** The signed-in customer, if any. The default address comes first. */
  account?: { name: string; phone: string; email: string; addresses: { id: string; details: Customer }[] };
  online: boolean;
  cod: boolean;
}) {
  const router = useRouter();
  const { plateItems, clearPlate, boxNote, setBoxNote, customList, subscriptionTenure, setSubscriptionTenure, catalog } = useKhaadyam();
  const { kn, t, translate } = useWords();
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const [saved, setSaved] = usePersisted<Customer>("khaadyam_address", EMPTY, parseSaved);
  const [edits, setEdits] = useState<Partial<Customer>>({});
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  /** The order already made for exactly this request, so paying again after closing the payment window does not make another. */
  const made = useRef<{ request: string; result: Record<string, string> } | null>(null);
  /** The pay button in the summary. While it is below the screen, phones show a pay bar instead. */
  const pay = useRef<HTMLButtonElement>(null);
  const [payBelow, setPayBelow] = useState(false);
  const filled = Boolean(plan) || plateItems.length > 0; // the plate arrives from this device after the first paint
  useEffect(() => onScroll(() => setPayBelow((pay.current?.getBoundingClientRect().top ?? 0) > window.innerHeight)), [filled]);

  const channels: Channel[] = [
    ...(online ? (["razorpay"] as const) : []),
    ...(cod && !plan ? (["cod"] as const) : []),
    ...(SITE.whatsapp && !plan ? (["whatsapp"] as const) : []),
  ];
  const [chosen, setChosen] = useState<Channel | null>(null);
  const channel = chosen ?? channels[0];
  const ways: Record<Channel, [string, string]> = {
    razorpay: [t("Pay online", "ಆನ್‌ಲೈನ್ ಪಾವತಿ"), t("UPI, cards or netbanking, through Razorpay", "ಯುಪಿಐ, ಕಾರ್ಡ್ ಅಥವಾ ನೆಟ್‌ಬ್ಯಾಂಕಿಂಗ್, ರೇಜರ್‌ಪೇ ಮೂಲಕ")],
    cod: [t("Cash on delivery", "ತಲುಪಿದಾಗ ನಗದು"), t("Pay when the parcel arrives", "ಪಾರ್ಸೆಲ್ ಬಂದಾಗ ಪಾವತಿಸಿ")],
    whatsapp: [t("Order on WhatsApp", "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್"), t("We confirm and take payment there", "ಅಲ್ಲೇ ಖಚಿತಪಡಿಸಿ ಪಾವತಿ ಪಡೆಯುತ್ತೇವೆ")],
  };

  const [addressId, setAddressId] = useState(account?.addresses[0]?.id ?? "new");
  const [allAddresses, setAllAddresses] = useState(false);
  const picked = account?.addresses.find((a) => a.id === addressId)?.details;
  const base: Customer = account ? { ...EMPTY, name: account.name, phone: account.phone, ...picked, email: account.email } : saved;
  // A saved address is sent as it is. Only a new one has fields to fill in.
  const customer = picked ? base : { ...base, ...edits };
  const subscription = plan ? resolvePlan(plan, catalog, customList) : null;
  const items = plan ? subscription?.items ?? [] : plateItems;
  const quote = plan ? quoteSubscription(items, subscriptionTenure) : quoteOrder(items);
  const lines = items.map(({ product, variant, quantity }) => ({ productId: product.id, variantId: variant.id, title: product.title, weight: variant.weight, price: variant.price, quantity }));

  const field = (name: keyof Customer) => ({
    name,
    value: customer[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setEdits((prev) => ({ ...prev, [name]: event.target.value })),
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const request = JSON.stringify({
        mode: plan ? "subscription" : "order",
        channel,
        lines: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
        tenure: subscriptionTenure,
        planName: subscription?.name,
        customer,
        saveAddress: Boolean(account) && !picked && remember,
        note: boxNote,
        expectedTotal: quote.total,
      });
      if (made.current?.request !== request) {
        const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: request });
        const reply = await response.json();
        if (!response.ok) throw new Error(reply.error);
        made.current = { request, result: reply };
      }
      const { result } = made.current;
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
        if (!paid) throw new Error("The payment was not completed. You can try again when you are ready.");
      }
      if (!plan) clearPlate();
      router.push(result.url);
    } catch (problem) {
      setError(problem instanceof Error && problem.message ? problem.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  const count = items.reduce((sum, { quantity }) => sum + quantity, 0);
  const payLabel = busy ? t("Please wait…", "ದಯವಿಟ್ಟು ಕಾಯಿರಿ…")
    : plan ? t(`Start, and pay ₹${quote.total}`, `ಶುರುಮಾಡಿ, ₹${quote.total} ಪಾವತಿಸಿ`)
    : channel === "razorpay" ? t(`Pay ₹${quote.total}`, `₹${quote.total} ಪಾವತಿಸಿ`)
    : t("Place my order", "ಆರ್ಡರ್ ಮಾಡಿ");
  const summaryTitle = subscription ? (kn ? subscription.nameKn : subscription.name) : t("Your plate", "ನಿಮ್ಮ ತಟ್ಟೆ");

  if (items.length === 0) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-14">
        {!busy && <ServingPlate products={[]} label={() => ""} onOpen={() => {}} className="w-52 md:w-64 mb-8" />}
        <h1 role="status" className={`text-3xl md:text-4xl leading-tight text-balance ${serif}`}>
          {busy ? t("Opening your order…", "ನಿಮ್ಮ ಆರ್ಡರ್ ತೆರೆಯುತ್ತಿದೆ…") : plan ? t("There is nothing in this box yet", "ಈ ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ") : t("Your plate is empty", "ನಿಮ್ಮ ತಟ್ಟೆ ಖಾಲಿಯಾಗಿದೆ")}
        </h1>
        {!busy && <Link href="/pantry" className={`${button} mt-6! px-8 inline-flex items-center justify-center`}>{t("Browse the pantry", "ಪದಾರ್ಥಗಳನ್ನು ನೋಡಿ")}</Link>}
      </main>
    );
  }

  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-20 max-md:pb-32">
      <h1 className={`text-4xl md:text-5xl leading-tight ${serif}`}>{plan ? t("Start your monthly box", "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ಶುರುಮಾಡಿ") : t("Checkout", "ಆರ್ಡರ್ ಪೂರ್ಣಗೊಳಿಸಿ")}</h1>
      {!account && (
        <p className="mt-2 text-base md:text-lg text-[#5A5048]">
          {t("No account needed. If you have one,", "ಖಾತೆ ಬೇಕಿಲ್ಲ. ಈಗಾಗಲೇ ಇದ್ದರೆ,")}{" "}
          <Link href={`/account/login?next=${encodeURIComponent(plan ? `/checkout?plan=${plan}` : "/checkout")}`} className={link}>{t("log in", "ಲಾಗಿನ್ ಮಾಡಿ")}</Link>
          {t(" to use your saved addresses.", ".")}
        </p>
      )}
      {/* Phones see what they are paying for first; the full summary is at the end */}
      <a href="#summary" className="md:hidden mt-5 flex items-center gap-3 rounded-2xl bg-[#EFE5D6] p-3 pr-4">
        <ItemsPlate items={lines} still className="w-14 shrink-0" />
        <span className="flex-1 min-w-0 leading-tight">
          <span className={`block text-lg truncate ${serif}`}>{summaryTitle}</span>
          <span className="block text-sm text-[#5A5048]">{t(`${count} ${count === 1 ? "item" : "items"}`, `${count} ಪದಾರ್ಥ`)}</span>
        </span>
        <span className="text-right leading-tight">
          <strong className="block text-lg font-semibold">₹{quote.total}{plan && <span className="text-sm font-normal">{t(" a month", " / ತಿಂಗಳು")}</span>}</strong>
          <span className="text-sm text-[#5F252D] underline underline-offset-4">{t("See all", "ಎಲ್ಲಾ ನೋಡಿ")}</span>
        </span>
      </a>
      <form onSubmit={submit} className="mt-8 md:mt-10 grid lg:grid-cols-[minmax(0,1fr)_26rem] gap-x-14 gap-y-10 items-start">
        <div className="flex flex-col gap-10 md:gap-12">
          {plan && (
            <Step title={t("For how long?", "ಎಷ್ಟು ಕಾಲ?")}>
              <div role="radiogroup" aria-label={t("For how long?", "ಎಷ್ಟು ಕಾಲ?")} className="grid grid-cols-3 gap-2 md:gap-3">
                {TENURES.map((months) => {
                  const saving = Math.round(TENURE_DISCOUNT[months] * 100);
                  return (
                    <label key={months} className={`${choice} py-3 px-1 text-center ${picking(months === subscriptionTenure)}`}>
                      <input type="radio" name="tenure" className="sr-only" checked={months === subscriptionTenure} onChange={() => setSubscriptionTenure(months)} />
                      <span className="block text-lg font-semibold">{t(`${months} months`, `${months} ತಿಂಗಳು`)}</span>
                      <span className={`block text-base ${saving ? "text-[#3F5524]" : "text-[#5A5048]"}`}>{saving ? t(`Save ${saving}%`, `${saving}% ಉಳಿತಾಯ`) : t("Full price", "ಪೂರ್ಣ ಬೆಲೆ")}</span>
                    </label>
                  );
                })}
              </div>
            </Step>
          )}

          <Step title={t("Where should we bring it?", "ಎಲ್ಲಿಗೆ ತರೋಣ?")}>
            {account && account.addresses.length > 0 && (
              <div role="radiogroup" aria-label={t("Saved addresses", "ಉಳಿಸಿದ ವಿಳಾಸಗಳು")} className="grid sm:grid-cols-2 gap-3">
                {[...account.addresses.slice(0, allAddresses ? undefined : 3), { id: "new", details: null }].map(({ id, details }) => (
                  <label key={id} className={`${choice} p-4 flex items-start gap-3 text-base leading-relaxed ${picking(id === addressId)}`}>
                    <input type="radio" name="savedAddress" className="mt-1 shrink-0 w-5 h-5 accent-[#5F252D]" checked={id === addressId} onChange={() => setAddressId(id)} />
                    {details ? (
                      <span className="min-w-0 break-words">
                        <strong className="block font-semibold">{details.name}</strong>
                        {[details.line1, details.line2].filter(Boolean).join(", ")}, {details.city} {details.pincode}
                        <span className="block text-[#5A5048]">{details.phone}</span>
                      </span>
                    ) : <span className="font-semibold">{t("A new address", "ಹೊಸ ವಿಳಾಸ")}</span>}
                  </label>
                ))}
              </div>
            )}
            {account && account.addresses.length > 3 && !allAddresses && (
              <button type="button" onClick={() => setAllAddresses(true)} className={`${quiet} mt-4`}>{t(`Show all ${account.addresses.length} addresses`, `ಎಲ್ಲಾ ${account.addresses.length} ವಿಳಾಸ ತೋರಿಸಿ`)}</button>
            )}
            {!picked && (
              <div className={`flex flex-col gap-5 ${account?.addresses.length ? "mt-6" : ""}`}>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field {...field("name")} label={t("Full name", "ಪೂರ್ಣ ಹೆಸರು")} minLength={2} maxLength={100} autoComplete="name" />
                  <Field {...field("phone")} label={t("Mobile number", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")} type="tel" maxLength={20} autoComplete="tel" />
                </div>
                {!account && <Field {...field("email")} required={false} label={t("Email (optional)", "ಇಮೇಲ್ (ಬೇಕಿದ್ದರೆ)")} type="email" maxLength={200} autoComplete="email" />}
                <Field {...field("line1")} label={t("House number and street", "ಮನೆ ಸಂಖ್ಯೆ ಮತ್ತು ಬೀದಿ")} minLength={5} maxLength={200} autoComplete="address-line1" />
                <Field {...field("line2")} required={false} label={t("Area or landmark (optional)", "ಬಡಾವಣೆ ಅಥವಾ ಗುರುತು (ಬೇಕಿದ್ದರೆ)")} maxLength={200} autoComplete="address-line2" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field {...field("city")} label={t("City or town", "ಊರು")} maxLength={100} autoComplete="address-level2" />
                  <Field {...field("pincode")} label={t("PIN code", "ಪಿನ್ ಕೋಡ್")} inputMode="numeric" pattern="[1-9][0-9]{5}" title={t("6-digit PIN code", "6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್")} maxLength={6} autoComplete="postal-code" />
                </div>
                <div>
                  <label htmlFor="state" className="block mb-1.5 text-base font-medium">{t("State", "ರಾಜ್ಯ")}</label>
                  <div className="relative">
                    <select id="state" className={`${box} appearance-none`} value={customer.state} autoComplete="address-level1" onChange={(event) => setEdits((prev) => ({ ...prev, state: event.target.value }))}>
                      {STATES.map((state) => <option key={state}>{state}</option>)}
                    </select>
                    <ChevronDown aria-hidden className="absolute right-4 top-4.5 w-5 h-5 text-[#5A5048] pointer-events-none" />
                  </div>
                </div>
                <label className="min-h-11 flex items-center gap-3 text-base cursor-pointer">
                  <input type="checkbox" className="shrink-0 w-5 h-5 accent-[#5F252D]" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                  {account ? t("Save this address to my account", "ಈ ವಿಳಾಸ ನನ್ನ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಿ") : t("Remember this address on this device", "ಈ ಸಾಧನದಲ್ಲಿ ವಿಳಾಸ ನೆನಪಿಡಿ")}
                </label>
              </div>
            )}
          </Step>

          {channels.length > 0 && (
            <Step title={channels.length === 1 ? t("Payment", "ಪಾವತಿ") : t("How would you like to pay?", "ಹೇಗೆ ಪಾವತಿಸುತ್ತೀರಿ?")}>
              {channels.length === 1 ? <p className="text-base"><strong className="font-semibold">{ways[channel][0]}</strong><span className="block text-[#5A5048]">{ways[channel][1]}</span></p> : (
                <div role="radiogroup" aria-label={t("How would you like to pay?", "ಹೇಗೆ ಪಾವತಿಸುತ್ತೀರಿ?")} className="flex flex-col gap-3">
                  {channels.map((key) => (
                    <label key={key} className={`${choice} p-4 flex items-start gap-3 text-base ${picking(key === channel)}`}>
                      <input type="radio" name="channel" className="mt-0.5 shrink-0 w-5 h-5 accent-[#5F252D]" checked={key === channel} onChange={() => setChosen(key)} />
                      <span><strong className="block font-semibold">{ways[key][0]}</strong><span className="text-[#5A5048]">{ways[key][1]}</span></span>
                    </label>
                  ))}
                </div>
              )}
            </Step>
          )}

          {!plan && (
            <label className="block">
              <span className={`text-2xl md:text-3xl leading-tight ${serif}`}>{t("A note for the box", "ಪೆಟ್ಟಿಗೆಗೆ ಒಂದು ಸಂದೇಶ")}</span>
              <textarea rows={2} maxLength={500} value={boxNote} onChange={(event) => setBoxNote(event.target.value)} placeholder={t("Optional, for example: With love for Ajji", "ಬೇಕಿದ್ದರೆ ಮಾತ್ರ. ಉದಾ: ಅಜ್ಜಿಗೆ ಪ್ರೀತಿಯಿಂದ")}
                className="mt-3 w-full p-4 rounded-xl bg-white border border-[#B9AB97] text-base placeholder:text-[#6B6157] focus:outline-2 outline-[#5F252D] resize-none" />
            </label>
          )}
        </div>

        <aside id="summary" className="rounded-3xl bg-[#EFE5D6] p-5 md:p-8 lg:sticky lg:top-24 max-md:scroll-mt-24">
          <ItemsPlate items={lines} className="w-44 md:w-52 mx-auto mt-1 mb-5" />
          <h2 className={`mb-1 text-2xl md:text-3xl leading-tight ${serif}`}>{summaryTitle}</h2>
          <OrderSummary items={lines} {...quote} monthly={Boolean(plan)} />
          {plan && (
            <p className="mt-4 text-base leading-relaxed text-[#3D352E]">
              {t(`You pay ₹${quote.total} today, then the same amount each month, ${subscriptionTenure} payments in all. Cancel any time.`, `ಇಂದು ₹${quote.total}, ನಂತರ ಪ್ರತಿ ತಿಂಗಳೂ ಅಷ್ಟೇ. ಒಟ್ಟು ${subscriptionTenure} ಪಾವತಿಗಳು. ಯಾವಾಗ ಬೇಕಾದರೂ ರದ್ದು ಮಾಡಬಹುದು.`)}
            </p>
          )}
          {error && <p role="alert" className="mt-5 px-4 py-3 rounded-xl bg-[#F6E1DA] text-base text-[#7A1F14]">{kn ? soldOutKn(translate(error)) : error}</p>}
          {channel ? (
            <button ref={pay} disabled={busy} className={`${button} mt-5! w-full flex items-center justify-center gap-2`}>
              {channel === "razorpay" && !busy && <Lock aria-hidden className="w-4 h-4" />}
              {payLabel}
            </button>
          ) : (
            <p className="mt-5 text-base leading-relaxed">
              {t("We cannot take orders on the site just yet.", "ಸೈಟ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳಲು ಇನ್ನೂ ಆಗುತ್ತಿಲ್ಲ.")}{" "}
              <Link href="/policies/contact" className={link}>{t("Contact us to order", "ಆರ್ಡರ್ ಮಾಡಲು ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ")}</Link>
            </p>
          )}
        </aside>

        {/* On phones, the total and the pay button stay in reach until the real one comes into view */}
        {channel && (
          <div inert={!payBelow} className={`md:hidden fixed inset-x-0 bottom-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-md border-t border-[#D9CFBF] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-4 transition-[translate,opacity] duration-300 motion-reduce:transition-none ${payBelow ? "" : "translate-y-full opacity-0 pointer-events-none"}`}>
            <p className="leading-tight">
              <span className="block text-sm text-[#5A5048]">{plan ? t("Each month", "ಪ್ರತಿ ತಿಂಗಳು") : t("Total", "ಒಟ್ಟು")}</span>
              <strong className={`block text-2xl font-normal ${serif}`}>₹{quote.total}</strong>
            </p>
            <button disabled={busy} className={`${button} mt-0! flex-1 min-w-0 px-4 flex items-center justify-center gap-2`}>
              {channel === "razorpay" && !busy && <Lock aria-hidden className="w-4 h-4 shrink-0" />}
              <span className="truncate">{payLabel}</span>
            </button>
          </div>
        )}
      </form>
    </main>
  );
}
