"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { link, quiet, submit, useWords } from "@/app/account/ui";
import { OrderAgain } from "@/components/OrderButtons";
import { bowlPicture, PLATE_HOLDS, ServingPlate } from "@/components/ServingPlate";
import { Carrying, House, Jars, line, Standing } from "@/components/WallArt";
import { useKhaadyam } from "@/context/KhaadyamContext";
import type { OrderItem } from "@/lib/orders";
import { productImage } from "@/lib/product-image";
import type { BoxView, OrderView } from "./page";

/** The short names from `orderLabel`, as shown here. */
const LABELS: Record<string, [string, string]> = {
  refunded: ["Refunded", "ಹಣ ಮರಳಿಸಲಾಗಿದೆ"],
  "cancelled, refund due": ["Cancelled, refund due", "ರದ್ದಾಗಿದೆ, ಹಣ ಮರಳಿ ಬರಲಿದೆ"],
  cancelled: ["Cancelled", "ರದ್ದಾಗಿದೆ"],
  confirmed: ["Confirmed", "ಖಚಿತವಾಗಿದೆ"],
  "pay on delivery": ["Order placed", "ಆರ್ಡರ್ ಬಂದಿದೆ"],
  "payment not received": ["Payment not received", "ಹಣ ಬಂದಿಲ್ಲ"],
  packed: ["Packed", "ಪ್ಯಾಕ್ ಆಗಿದೆ"],
  "on its way": ["On its way", "ದಾರಿಯಲ್ಲಿದೆ"],
  delivered: ["Delivered", "ತಲುಪಿದೆ"],
};

const BOX_STATUS: Record<string, [string, string]> = {
  created: ["The payment is not set up yet.", "ಪಾವತಿ ಇನ್ನೂ ಸಿದ್ಧವಾಗಿಲ್ಲ."],
  authenticated: ["We start packing when the first payment arrives.", "ಮೊದಲ ಪಾವತಿ ಬಂದಾಗ ಪ್ಯಾಕ್ ಮಾಡಲು ಶುರುಮಾಡುತ್ತೇವೆ."],
  active: ["We pack a new box after each monthly payment.", "ಪ್ರತಿ ತಿಂಗಳ ಪಾವತಿಯ ನಂತರ ಹೊಸ ಪೆಟ್ಟಿಗೆ ಪ್ಯಾಕ್ ಮಾಡುತ್ತೇವೆ."],
  pending: ["A payment did not go through. It will be tried again.", "ಒಂದು ಪಾವತಿ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತದೆ."],
  halted: ["On hold, because several payments failed.", "ಹಲವು ಪಾವತಿಗಳು ಆಗದ ಕಾರಣ ನಿಂತಿದೆ."],
  paused: ["Paused. No payments are taken.", "ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ."],
  cancelled: ["Cancelled", "ರದ್ದಾಗಿದೆ"],
  completed: ["Complete", "ಪೂರ್ಣವಾಗಿದೆ"],
  expired: ["Not set up in time", "ಸಮಯಕ್ಕೆ ಸಿದ್ಧವಾಗಲಿಲ್ಲ"],
};

const STEPS: [string, string][] = [["Received", "ಬಂದಿದೆ"], ["Packed", "ಪ್ಯಾಕ್"], ["On its way", "ದಾರಿಯಲ್ಲಿ"], ["Delivered", "ತಲುಪಿದೆ"]];

function useItemName() {
  const { catalog, lang } = useKhaadyam();
  return (item: OrderItem) => (lang === "kn" && catalog.getProduct(item.productId)?.kannadaTitle) || item.title;
}

/** What was ordered, as a row of overlapping bowls. Products no longer sold have no picture. */
function Bowls({ items }: { items: OrderItem[] }) {
  const { catalog } = useKhaadyam();
  const products = items.flatMap((item) => catalog.getProduct(item.productId) ?? []);
  const shown = products.length > 4 ? 3 : 4;
  return (
    <div aria-hidden className="shrink-0 flex">
      {products.slice(0, shown).map((product) => {
        const photo = productImage(product);
        return (
          <span key={product.id} className="relative w-16 h-16 not-first:-ml-5 rounded-full overflow-hidden ring-3 ring-[#FAF9F5] bg-[#EFE5D6]">
            <Image src={photo ?? bowlPicture(product)} alt="" fill sizes="100px" className={photo ? "object-cover" : "scale-[1.42]"} />
          </span>
        );
      })}
      {products.length > shown && <span className="relative w-16 h-16 -ml-5 rounded-full ring-3 ring-[#FAF9F5] bg-[#EFE5D6] text-[#5F252D] text-lg font-semibold flex items-center justify-center">+{products.length - shown}</span>}
    </div>
  );
}

/** The parcel is carried from the kitchen to the customer's house. */
function Journey({ step }: { step: number }) {
  const { t } = useWords();
  const at = [75, 225, 375, 525];
  return (
    <div>
      <svg viewBox="0 -132 600 148" aria-hidden className="w-full text-[#5F252D]" style={{ "--wall": "#EFE5D6" } as React.CSSProperties}>
        <Jars x={22} count={1} />
        <House x={535} />
        {step === 0 ? <Standing x={88}><path d="M12-75L28-64 38-56M-12-75L4-60 34-50" {...line} /><path d="M28-54H50V-36H28Z" /></Standing> : <Carrying x={at[step]} />}
        <path d="M75 8H525" {...line} strokeDasharray="0.1 9" opacity=".55" />
        {step > 0 && <path d={`M75 8H${at[step]}`} {...line} strokeWidth={4} />}
        {at.map((x, i) => <circle key={x} cx={x} cy="8" r="6.5" fill={i <= step ? "currentColor" : "#EFE5D6"} stroke="currentColor" strokeWidth="2.5" />)}
      </svg>
      <ol className="mt-1.5 grid grid-cols-4 text-center text-sm sm:text-base leading-tight">
        {STEPS.map(([english, kannada], i) => (
          <li key={english} aria-current={i === step ? "step" : undefined} className={i === step ? "font-semibold text-[#5F252D]" : "text-[#5A5048]"}>{t(english, kannada)}</li>
        ))}
      </ol>
    </div>
  );
}

function OpenOrder({ order }: { order: OrderView }) {
  const { kn, t } = useWords();
  const name = useItemName();
  const whatsapp = order.waiting && order.channel === "whatsapp";
  const title = whatsapp ? t("One step left", "ಒಂದೇ ಹೆಜ್ಜೆ ಬಾಕಿ") : t(...LABELS[order.label]);
  const cash = order.channel === "cod" && !order.paid;
  const message = whatsapp
    ? t("Send us this order on WhatsApp, and we will confirm it there.", "ಈ ಆರ್ಡರ್ ಅನ್ನು ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳಿಸಿ. ಅಲ್ಲೇ ಖಚಿತಪಡಿಸುತ್ತೇವೆ.")
    : order.waiting
      ? t("If you have just paid, look again in a minute.", "ಈಗಷ್ಟೇ ಪಾವತಿಸಿದ್ದರೆ, ಒಂದು ನಿಮಿಷ ಬಿಟ್ಟು ನೋಡಿ.")
      : cash
        ? t(`Please keep ₹${order.total} ready in cash.`, `ದಯವಿಟ್ಟು ₹${order.total} ನಗದು ಸಿದ್ಧವಾಗಿಡಿ.`)
        : [t("We will start packing soon.", "ಬೇಗ ಪ್ಯಾಕ್ ಮಾಡಲು ಶುರುಮಾಡುತ್ತೇವೆ."), t("It leaves our kitchen next.", "ಇನ್ನು ನಮ್ಮ ಅಡುಗೆಮನೆಯಿಂದ ಹೊರಡಲಿದೆ."), t("It will reach you soon.", "ಬೇಗ ನಿಮ್ಮ ಮನೆ ತಲುಪುತ್ತದೆ.")][order.step];
  return (
    <article className="rounded-3xl bg-[#EFE5D6] p-5 md:p-8 grid lg:grid-cols-2 gap-x-12 gap-y-6 lg:items-center">
      <div className="flex flex-col items-start">
        <h3 className={`text-3xl md:text-4xl leading-tight text-[#5F252D] ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h3>
        <p className="mt-1 text-base md:text-lg">{message}</p>
        <p className="mt-4 text-base leading-relaxed text-[#3D352E]">{order.items.map((item) => `${item.quantity}\u00a0×\u00a0${name(item)}`).join(", ")}</p>
        <p className="mt-1 text-base text-[#5A5048]">{order.number}, {kn ? order.placed.kn : order.placed.en}, <strong className="font-semibold text-[#1D1A17]">₹{order.total}</strong></p>
        {order.step === 2 && order.tracking && <p className="mt-1 text-base break-all">{t("Courier number:", "ಕೊರಿಯರ್ ಸಂಖ್ಯೆ:")} {order.tracking}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          {order.waiting ? (
            <Link href={`/order/${order.id}`} className={`${submit} mt-0! px-7 inline-flex items-center justify-center`}>{whatsapp ? t("Send the order", "ಆರ್ಡರ್ ಕಳಿಸಿ") : t("Finish this order", "ಆರ್ಡರ್ ಪೂರ್ಣಗೊಳಿಸಿ")}</Link>
          ) : (
            <>
              {order.step === 2 && order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className={`${submit} mt-0! h-12! px-6 inline-flex items-center justify-center`}>{t("Track the parcel", "ಪಾರ್ಸೆಲ್ ಎಲ್ಲಿದೆ ನೋಡಿ")}</a>}
              <Link href={`/order/${order.id}`} className={quiet}>{t("See details", "ವಿವರ ನೋಡಿ")}</Link>
            </>
          )}
        </div>
      </div>
      {order.moving ? <Journey step={order.step} /> : <div className="max-lg:hidden justify-self-center"><Plate items={order.items} className="w-64" /></div>}
    </article>
  );
}

/** A brass plate with a bowl for each item. */
function Plate({ items, className }: { items: OrderItem[]; className: string }) {
  const { catalog, openProduct, lang } = useKhaadyam();
  const products = items.flatMap((item) => catalog.getProduct(item.productId) ?? []).slice(0, PLATE_HOLDS);
  return <ServingPlate products={products} label={(p) => (lang === "kn" ? p.kannadaTitle : p.title)} onOpen={openProduct} className={className} />;
}

function PastOrder({ order }: { order: OrderView }) {
  const { kn, t } = useWords();
  const name = useItemName();
  const number = `${t("order", "ಆರ್ಡರ್")} ${order.number}`;
  return (
    <li className="py-6 border-b border-[#D9CFBF] grid md:grid-cols-[11.5rem_minmax(0,1fr)_auto] gap-x-6 gap-y-3 md:items-center">
      <Bowls items={order.items} />
      <div>
        <p className="text-lg leading-snug font-medium">{order.items.map((item) => `${item.quantity}\u00a0×\u00a0${name(item)}`).join(", ")}</p>
        <p className="mt-1 text-base text-[#5A5048]">
          {t(...LABELS[order.label])}, {kn ? order.placed.kn : order.placed.en}, ₹{order.total}
          {order.channel === "subscription" && t(", from your monthly box", ", ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಯಿಂದ")}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 md:flex-col md:items-end">
        <OrderAgain items={order.items} />
        <Link href={`/order/${order.id}`} aria-label={`${t("See details", "ವಿವರ ನೋಡಿ")}: ${number}`} className={`${link} min-h-11 inline-flex items-center text-base md:px-1`}>{t("See details", "ವಿವರ ನೋಡಿ")}</Link>
      </div>
    </li>
  );
}

function MonthlyBox({ box }: { box: BoxView }) {
  const { kn, t } = useWords();
  return (
    <article className="flex flex-col sm:flex-row sm:items-center gap-x-10 gap-y-5">
      <Plate items={box.items} className="shrink-0 w-44 md:w-56 max-sm:mx-auto" />
      <div>
        <h3 className={`text-2xl md:text-3xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{box.name}</h3>
        <p className="mt-1 text-lg">{t(`₹${box.monthlyTotal} a month for ${box.tenure} months`, `ತಿಂಗಳಿಗೆ ₹${box.monthlyTotal}, ${box.tenure} ತಿಂಗಳು`)}</p>
        <p className="mt-1 text-base text-[#5A5048]">{BOX_STATUS[box.status] ? t(...BOX_STATUS[box.status]) : box.status}</p>
        <Link href={`/subscription/${box.id}`} className={`${quiet} mt-4`}>{box.status === "created" ? t("Finish setting it up", "ಸಿದ್ಧತೆ ಪೂರ್ಣಗೊಳಿಸಿ") : t("See or change your box", "ಪೆಟ್ಟಿಗೆ ನೋಡಿ, ಬದಲಿಸಿ")}</Link>
      </div>
    </article>
  );
}

function NothingYet() {
  const { kn, t } = useWords();
  return (
    <section className="grid sm:grid-cols-[auto_minmax(0,1fr)] gap-x-12 gap-y-6 items-center">
      <ServingPlate products={[]} label={() => ""} onOpen={() => {}} className="w-52 md:w-72 max-sm:mx-auto" />
      <div className="flex flex-col items-start">
        <h2 className={`text-3xl md:text-4xl leading-tight text-balance ${kn ? "font-kannada" : "font-serif-brand"}`}>{t("Your first plate is still empty", "ನಿಮ್ಮ ಮೊದಲ ತಟ್ಟೆ ಇನ್ನೂ ಖಾಲಿ ಇದೆ")}</h2>
        <p className="mt-2 text-base md:text-lg text-[#5A5048]">{t("When you order, you can follow it home from here.", "ಆರ್ಡರ್ ಮಾಡಿದ ಮೇಲೆ, ಅದು ಎಲ್ಲಿದೆ ಎಂದು ಇಲ್ಲೇ ನೋಡಬಹುದು.")}</p>
        <Link href="/pantry" className={`${submit} mt-5! px-8 inline-flex items-center justify-center`}>{t("Browse the pantry", "ಪದಾರ್ಥಗಳನ್ನು ನೋಡಿ")}</Link>
        <p className="mt-4 text-base">
          {t("Ordered as a guest?", "ಖಾತೆ ಇಲ್ಲದೆ ಆರ್ಡರ್ ಮಾಡಿದ್ದೀರಾ?")} <Link href="/track" className={`${link} min-h-11 inline-flex items-center`}>{t("Find that order and save it here", "ಅದನ್ನು ಹುಡುಕಿ ಇಲ್ಲಿ ಉಳಿಸಿ")}</Link>
        </p>
      </div>
    </section>
  );
}

export function OrdersView({ orders, boxes, page, older }: { orders: OrderView[]; boxes: BoxView[]; page: number; older: boolean }) {
  const { kn, t } = useWords();
  const heading = `text-3xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`;
  const open = orders.filter((order) => order.open);
  const past = orders.filter((order) => !order.open);
  const running = boxes.filter((box) => box.open);
  const ended = boxes.filter((box) => !box.open);
  return (
    <div className="flex flex-col gap-12 md:gap-16">
      {orders.length === 0 && page === 0 && <NothingYet />}
      {open.length > 0 && (
        <section>
          <h2 className="sr-only">{t("Orders on the go", "ನಡೆಯುತ್ತಿರುವ ಆರ್ಡರ್‌ಗಳು")}</h2>
          <div className="flex flex-col gap-4">{open.map((order) => <OpenOrder key={order.id} order={order} />)}</div>
        </section>
      )}
      {running.length > 0 && (
        <section>
          <h2 className={heading}>{running.length > 1 ? t("Your monthly boxes", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗಳು") : t("Your monthly box", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ")}</h2>
          <div className="mt-5 flex flex-col gap-8">{running.map((box) => <MonthlyBox key={box.id} box={box} />)}</div>
        </section>
      )}
      {(past.length > 0 || page > 0) && (
        <section>
          <h2 className={heading}>{t("Past orders", "ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು")}</h2>
          {past.length > 0 ? <ul className="mt-2">{past.map((order) => <PastOrder key={order.id} order={order} />)}</ul> : <p className="mt-2 text-base text-[#5A5048]">{t("There are no more.", "ಇನ್ನು ಇಲ್ಲ.")}</p>}
        </section>
      )}
      {(page > 0 || older) && (
        <nav aria-label={t("More orders", "ಇನ್ನಷ್ಟು ಆರ್ಡರ್‌ಗಳು")} className="flex gap-3">
          {page > 0 && <Link href={page === 1 ? "/account" : `/account?page=${page - 1}`} className={quiet}>{t("Newer orders", "ಹೊಸ ಆರ್ಡರ್‌ಗಳು")}</Link>}
          {older && <Link href={`/account?page=${page + 1}`} className={quiet}>{t("Older orders", "ಹಳೆಯ ಆರ್ಡರ್‌ಗಳು")}</Link>}
        </nav>
      )}
      {ended.length > 0 && (
        <section>
          <h2 className={`text-2xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{t("Earlier monthly boxes", "ಹಿಂದಿನ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗಳು")}</h2>
          <ul className="mt-2 text-base">
            {ended.map((box) => (
              <li key={box.id} className="min-h-11 flex flex-wrap items-center gap-x-2">
                <Link href={`/subscription/${box.id}`} className={`${link} min-h-11 inline-flex items-center`}>{box.name}</Link>
                <span className="text-[#5A5048]">{(BOX_STATUS[box.status] ? t(...BOX_STATUS[box.status]) : box.status).replace(/\.$/, "")}, {kn ? box.started.kn : box.started.en}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
