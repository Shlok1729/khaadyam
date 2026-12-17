"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";
import { Field, link, quiet, useWords } from "@/app/account/ui";
import { ActionForm } from "@/components/ActionForm";
import { OrderAgain, PrintButton } from "@/components/OrderButtons";
import { ItemsPlate, Journey, OrderSummary } from "@/components/OrderParts";
import { PayButton } from "@/components/PayButton";
import { Border } from "@/components/WallArt";
import { cancelOrder, claimOrder } from "./actions";
import type { OrderPageData } from "./page";

const gold = "h-14 px-8 rounded-full bg-[#FFCF70] hover:bg-[#FFDD95] disabled:opacity-60 text-[#4A1820] text-base font-semibold transition-smooth inline-flex items-center justify-center cursor-pointer";
const pale = "h-14 px-6 rounded-full border border-[#FFF6E4]/60 hover:bg-[#FFF6E4] hover:text-[#5F252D] disabled:opacity-60 text-base font-medium transition-smooth inline-flex items-center justify-center cursor-pointer";

type Words = [english: string, kannada: string];

function headline({ payment, status, channel, total, pay }: OrderPageData): [Words, Words] {
  const cash: Words = [`Please keep ₹${total} ready in cash when it arrives.`, `ತಲುಪಿದಾಗ ₹${total} ನಗದು ಸಿದ್ಧವಾಗಿಡಿ.`];
  const cashDue = channel === "cod" && payment !== "paid";
  if (payment === "refunded") return [["This order was refunded", "ಈ ಆರ್ಡರ್‌ನ ಹಣ ಮರಳಿಸಲಾಗಿದೆ"], ["The money goes back the way you paid. Your bank may take a few days to show it.", "ನೀವು ಪಾವತಿಸಿದ ರೀತಿಯಲ್ಲೇ ಹಣ ಮರಳುತ್ತದೆ. ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಕಾಣಲು ಕೆಲವು ದಿನ ಬೇಕಾಗಬಹುದು."]];
  if (status === "cancelled") return [["This order was cancelled", "ಈ ಆರ್ಡರ್ ರದ್ದಾಗಿದೆ"], payment === "paid" ? ["We will refund your full payment.", "ನೀವು ಪಾವತಿಸಿದ ಪೂರ್ತಿ ಹಣ ಮರಳಿಸುತ್ತೇವೆ."] : ["You have not been charged.", "ನಿಮ್ಮಿಂದ ಹಣ ಪಡೆದಿಲ್ಲ."]];
  if (status === "delivered") return [["It has reached you", "ನಿಮ್ಮನ್ನು ತಲುಪಿದೆ"], ["We hope it tastes like home.", "ಮನೆ ರುಚಿ ಸಿಕ್ಕಿತೆಂದು ಭಾವಿಸುತ್ತೇವೆ."]];
  if (status === "shipped") return [["Your order is on its way", "ನಿಮ್ಮ ಆರ್ಡರ್ ದಾರಿಯಲ್ಲಿದೆ"], cashDue ? cash : ["It will reach you soon.", "ಬೇಗ ನಿಮ್ಮ ಮನೆ ತಲುಪುತ್ತದೆ."]];
  if (status === "packed") return [["Your order is packed", "ನಿಮ್ಮ ಆರ್ಡರ್ ಪ್ಯಾಕ್ ಆಗಿದೆ"], cashDue ? cash : ["It leaves our kitchen next.", "ಇನ್ನು ನಮ್ಮ ಅಡುಗೆಮನೆಯಿಂದ ಹೊರಡಲಿದೆ."]];
  if (payment === "paid") return [["Thank you! Your order is confirmed", "ಧನ್ಯವಾದ! ನಿಮ್ಮ ಆರ್ಡರ್ ಖಚಿತವಾಗಿದೆ"], ["We have received your payment and will start packing.", "ನಿಮ್ಮ ಪಾವತಿ ಬಂದಿದೆ. ಪ್ಯಾಕ್ ಮಾಡಲು ಶುರುಮಾಡುತ್ತೇವೆ."]];
  if (channel === "cod") return [["Thank you! Your order is placed", "ಧನ್ಯವಾದ! ನಿಮ್ಮ ಆರ್ಡರ್ ಬಂದಿದೆ"], cash];
  if (channel === "whatsapp") return [["One step left", "ಒಂದೇ ಹೆಜ್ಜೆ ಬಾಕಿ"], ["Send us the order on WhatsApp. We will confirm it and take payment there.", "ಆರ್ಡರ್ ಅನ್ನು ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳಿಸಿ. ಅಲ್ಲೇ ಖಚಿತಪಡಿಸಿ ಪಾವತಿ ಪಡೆಯುತ್ತೇವೆ."]];
  return [["Payment not received yet", "ಪಾವತಿ ಇನ್ನೂ ಬಂದಿಲ್ಲ"], !pay ? ["If you have paid, write to us and we will look into it.", "ನೀವು ಪಾವತಿಸಿದ್ದರೆ ನಮಗೆ ತಿಳಿಸಿ, ನೋಡುತ್ತೇವೆ."] : ["If you have just paid, wait a minute and check again. Otherwise you can pay now.", "ಈಗಷ್ಟೇ ಪಾವತಿಸಿದ್ದರೆ, ಒಂದು ನಿಮಿಷ ಬಿಟ್ಟು ಮತ್ತೆ ನೋಡಿ. ಇಲ್ಲದಿದ್ದರೆ ಈಗ ಪಾವತಿಸಬಹುದು."]];
}

const PAID: Record<OrderPageData["channel"], Words> = {
  razorpay: ["Paid online", "ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪಾವತಿಸಲಾಗಿದೆ"],
  subscription: ["Paid with your monthly box", "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಯ ಜೊತೆ ಪಾವತಿಸಲಾಗಿದೆ"],
  whatsapp: ["Paid", "ಪಾವತಿಸಲಾಗಿದೆ"],
  cod: ["Paid in cash", "ನಗದು ಪಾವತಿಸಲಾಗಿದೆ"],
};

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  const { kn } = useWords();
  return (
    <section className="text-base leading-relaxed">
      <h2 className={`mb-1.5 text-2xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h2>
      {children}
    </section>
  );
}

export function OrderPageView({ order }: { order: OrderPageData }) {
  const { kn, t, translate } = useWords();
  const router = useRouter();
  const [checking, startChecking] = useTransition();
  const [cancelling, setCancelling] = useState(false);
  const [title, message] = headline(order);
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const placed = kn ? order.placed.kn : order.placed.en;
  const id = <input type="hidden" name="id" value={order.id} />;
  const phone = !order.mine && <Field label={t("Mobile number on this order", "ಈ ಆರ್ಡರ್‌ನಲ್ಲಿರುವ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")} name="phone" type="tel" maxLength={20} autoComplete="tel" />;

  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-20">
      {order.mine && (
        <Link href="/account" className={`${link} print:hidden min-h-11 mb-2 md:mb-4 md:-mt-3 inline-flex items-center gap-2 text-base`}><ArrowLeft aria-hidden className="w-4 h-4" />{t("All your orders", "ನಿಮ್ಮ ಎಲ್ಲಾ ಆರ್ಡರ್‌ಗಳು")}</Link>
      )}
      <div className="wall print:hidden overflow-clip rounded-3xl text-[#FFF6E4]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
        <div className="relative z-10 px-5 md:px-10 pt-7 md:pt-10 pb-12 md:pb-14 grid lg:grid-cols-2 gap-x-12 gap-y-8 items-center">
          <div>
            <h1 className={`text-4xl md:text-5xl leading-tight text-balance ${serif}`}>{t(...title)}</h1>
            <p className="mt-3 text-lg leading-relaxed">{t(...message)}</p>
            <p className="mt-3 text-base opacity-85">{order.number}, {placed}</p>
            {order.step === 2 && order.tracking && <p className="mt-1 text-base break-all">{t("Courier number:", "ಕೊರಿಯರ್ ಸಂಖ್ಯೆ:")} {order.tracking}</p>}
            <div className="mt-6 flex flex-wrap items-start gap-3 empty:hidden">
              {order.whatsapp && <a href={order.whatsapp} target="_blank" rel="noopener noreferrer" className={gold}>{t("Send on WhatsApp", "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳಿಸಿ")}</a>}
              {order.pay && (
                <>
                  <PayButton mode="order" id={order.id} {...order.pay} label={t(`Pay ₹${order.total}`, `₹${order.total} ಪಾವತಿಸಿ`)} className={gold} />
                  <button type="button" disabled={checking} onClick={() => startChecking(() => router.refresh())} className={pale}>{checking ? t("Checking…", "ನೋಡುತ್ತಿದ್ದೇವೆ…") : t("Check again", "ಮತ್ತೆ ನೋಡಿ")}</button>
                </>
              )}
              {order.step === 2 && order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className={gold}>{t("Track with the courier", "ಕೊರಿಯರ್‌ನಲ್ಲಿ ಎಲ್ಲಿದೆ ನೋಡಿ")}</a>}
            </div>
          </div>
          {order.confirmed ? <Journey step={order.step} dates={order.dates} /> : <ItemsPlate items={order.items} className="w-48 md:w-72 mx-auto" />}
        </div>
        <svg viewBox="0 0 1 20" aria-hidden className="absolute z-10 bottom-0 left-0 h-5 overflow-visible"><Border y={2} width={1600} /></svg>
      </div>

      {/* The painted panel does not print well, so a receipt starts with plain words */}
      <div className="hidden print:block mb-6">
        <p className="text-3xl font-serif-brand">khaadyam</p>
        <p className="mt-2">{t("Order", "ಆರ್ಡರ್")} {order.number}, {placed}</p>
      </div>

      <div className="mt-10 md:mt-14 grid lg:grid-cols-[minmax(0,1fr)_24rem] print:block gap-x-16 gap-y-10 items-start">
        <section>
          <h2 className={`mb-2 text-3xl leading-tight ${serif}`}>{t("What you ordered", "ನೀವು ಆರ್ಡರ್ ಮಾಡಿದ್ದು")}</h2>
          <OrderSummary {...order} />
          <div className="mt-6 flex flex-wrap items-center gap-3 print:hidden">
            <OrderAgain items={order.items} />
            {order.confirmed && <PrintButton />}
          </div>
        </section>

        <div className="flex flex-col gap-8 print:mt-8">
          <Part title={t("Delivering to", "ತಲುಪಿಸುವ ವಿಳಾಸ")}>
            <address className="not-italic break-words">
              {order.address.name}
              {order.address.lines.map((text) => <span key={text} className="block">{text}</span>)}
              <span className="block text-[#5A5048]">{order.mine ? order.address.phone : t(`Phone ending ${order.address.phone}`, `ಫೋನ್ ಕೊನೆಯ ಅಂಕಿಗಳು ${order.address.phone}`)}</span>
            </address>
          </Part>
          {order.note && order.channel !== "subscription" && <Part title={t("Your note for the box", "ಪೆಟ್ಟಿಗೆಗೆ ನಿಮ್ಮ ಸಂದೇಶ")}><p className="break-words whitespace-pre-line">{order.note}</p></Part>}
          {order.paidAt && <Part title={t("Payment", "ಪಾವತಿ")}><p>{t(...PAID[order.channel])}, {kn ? order.paidAt.kn : order.paidAt.en}</p></Part>}

          {order.claimable && (
            <div className="print:hidden">
              <Part title={t("Keep this order", "ಈ ಆರ್ಡರ್ ಉಳಿಸಿಕೊಳ್ಳಿ")}>
                {order.signedIn ? (
                  <ActionForm action={claimOrder} translate={translate} className="mt-2 flex flex-col items-stretch gap-4">
                    {id}{phone}
                    <button className={`${quiet} self-start`}>{t("Save to my account", "ನನ್ನ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಿ")}</button>
                  </ActionForm>
                ) : (
                  <>
                    <p>{t("Save this page's link, or keep it in an account with your other orders.", "ಈ ಪುಟದ ಲಿಂಕ್ ಉಳಿಸಿ, ಅಥವಾ ಖಾತೆಯಲ್ಲಿ ಬೇರೆ ಆರ್ಡರ್‌ಗಳ ಜೊತೆ ಇಟ್ಟುಕೊಳ್ಳಿ.")}</p>
                    <p className="mt-1 flex flex-wrap gap-x-6">
                      <Link href={`/account/signup?next=/order/${order.id}`} className={`${link} min-h-11 inline-flex items-center`}>{t("Create an account", "ಖಾತೆ ತೆರೆಯಿರಿ")}</Link>
                      <Link href={`/account/login?next=/order/${order.id}`} className={`${link} min-h-11 inline-flex items-center`}>{t("Log in", "ಲಾಗಿನ್ ಮಾಡಿ")}</Link>
                    </p>
                  </>
                )}
              </Part>
            </div>
          )}

          <div className="print:hidden">
            <Part title={t("Need to change something?", "ಏನಾದರೂ ಬದಲಿಸಬೇಕೇ?")}>
              <p>
                <Link href="/policies/contact" className={link}>{t("Write to us", "ನಮಗೆ ಬರೆಯಿರಿ")}</Link> {t(`and mention ${order.number}.`, `ಮತ್ತು ${order.number} ಎಂದು ತಿಳಿಸಿ.`)}
                {order.canCancel && ` ${t("You can cancel until we start packing.", "ಪ್ಯಾಕ್ ಮಾಡಲು ಶುರುಮಾಡುವವರೆಗೆ ರದ್ದು ಮಾಡಬಹುದು.")}`}
              </p>
              {order.canCancel && (cancelling ? (
                <ActionForm action={cancelOrder} translate={translate} className="mt-4 flex flex-col gap-4">
                  {id}
                  <p className="font-medium">{t("Cancel this order?", "ಈ ಆರ್ಡರ್ ರದ್ದು ಮಾಡಬೇಕೇ?")}{order.payment === "paid" && ` ${t("We will refund your full payment.", "ನೀವು ಪಾವತಿಸಿದ ಪೂರ್ತಿ ಹಣ ಮರಳಿಸುತ್ತೇವೆ.")}`}</p>
                  {phone}
                  <div className="flex flex-wrap gap-3">
                    <button className={quiet}>{t("Yes, cancel it", "ಹೌದು, ರದ್ದು ಮಾಡಿ")}</button>
                    <button type="button" autoFocus={order.mine} onClick={() => setCancelling(false)} className={`${link} min-h-12 px-2 cursor-pointer`}>{t("Keep my order", "ಆರ್ಡರ್ ಇರಲಿ")}</button>
                  </div>
                </ActionForm>
              ) : (
                <button type="button" onClick={() => setCancelling(true)} className={`${quiet} mt-4`}>{t("Cancel this order", "ಈ ಆರ್ಡರ್ ರದ್ದು ಮಾಡಿ")}</button>
              ))}
            </Part>
          </div>
        </div>
      </div>
    </main>
  );
}
