"use client";

import React, { useState } from "react";
import { box, main, quiet } from "@/lib/styles";
import { ActionForm } from "@/components/ActionForm";
import { makeResetLink, markPaid, refundOrder, reviewMemory, setStock, updateOrder, updateSubscription } from "./actions";

// The kitchen's own pages: the same look as the shop, sized for a phone held while packing.

const danger = "h-12 px-5 rounded-full text-[#7A1F14] hover:bg-[#F6E1DA] text-base font-medium transition-smooth inline-flex items-center justify-center cursor-pointer";
const keep = "h-12 px-5 rounded-full text-[#3D352E] hover:bg-[#EFE5D6] text-base font-medium transition-smooth inline-flex items-center justify-center cursor-pointer";

type Reply = { error?: string; ok?: string };
type Action = (form: FormData) => Promise<Reply>;
const Hidden = ({ fields }: { fields: Record<string, string> }) => Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />);

/** A button that asks first, in the page. "Keep" has the focus, so Enter does no harm. */
export function TwoStep({ label, question, yes, action, fields, strong }: { label: string; question: string; yes: string; action: Action; fields: Record<string, string>; strong?: boolean }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" onClick={() => setAsking(true)} className={strong ? main : danger}>{label}</button>;
  return (
    <ActionForm action={action} once className="basis-full flex flex-col gap-3 rounded-2xl bg-[#F6E1DA]/60 px-4 py-4">
      <Hidden fields={fields} />
      <p className="text-base font-medium text-[#1D1A17]">{question}</p>
      <div className="flex flex-wrap gap-2">
        <button className={main}>{yes}</button>
        <button type="button" autoFocus onClick={() => setAsking(false)} className={keep}>Keep it</button>
      </div>
    </ActionForm>
  );
}

const NEXT: Partial<Record<string, [status: string, label: string]>> = { new: ["packed", "Mark packed"], packed: ["shipped", "Mark shipped"], shipped: ["delivered", "Mark delivered"] };
const STATUS_WORDS: Record<string, string> = { new: "New", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

export function OrderControls({ order }: {
  order: { id: string; number: string; status: string; tracking: string; trackingUrl: string; total: number; name: string; online: boolean; paid: boolean; collect: boolean };
}) {
  const next = NEXT[order.status];
  const tracking = { tracking: order.tracking, tracking_url: order.trackingUrl };
  const open = order.status !== "delivered" && order.status !== "cancelled";
  return (
    <div className="flex flex-col gap-3">
      {next && next[0] === "shipped" ? (
        // Shipping is when the customer wants the courier's number.
        <ActionForm action={updateOrder} className="grid sm:grid-cols-2 gap-3">
          <Hidden fields={{ id: order.id, status: "shipped" }} />
          <label className="flex flex-col gap-1.5 text-base font-medium">Courier and tracking number<input name="tracking" defaultValue={order.tracking} maxLength={200} placeholder="DTDC D123456789" className={box} /></label>
          <label className="flex flex-col gap-1.5 text-base font-medium">Tracking link <span className="sr-only">(optional)</span><input name="tracking_url" type="url" defaultValue={order.trackingUrl} maxLength={500} placeholder="https://… (optional)" className={box} /></label>
          <button className={`${main} sm:col-span-2 sm:justify-self-start`}>Mark shipped</button>
        </ActionForm>
      ) : next ? (
        <ActionForm action={updateOrder} className="flex flex-wrap items-center gap-3">
          <Hidden fields={{ id: order.id, status: next[0], ...tracking }} />
          <button className={main}>{next[1]}</button>
        </ActionForm>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
        {order.collect && (
          <ActionForm action={markPaid} className="flex flex-wrap items-center gap-3">
            <Hidden fields={{ id: order.id }} />
            <button className={quiet}>Payment received</button>
          </ActionForm>
        )}
        {/* Money goes back once the order is cancelled; cancelling first keeps it from being packed by mistake. */}
        {order.paid && order.status === "cancelled" && (
          <TwoStep strong action={refundOrder} fields={{ id: order.id }}
            label={order.online ? `Refund ₹${order.total}` : "Mark as refunded"}
            question={order.online ? `Send ₹${order.total} back to ${order.name} through Razorpay?` : `Have you already given ₹${order.total} back to ${order.name}? This only records it.`}
            yes={order.online ? `Yes, refund ₹${order.total}` : "Yes, I have"} />
        )}
        {open && (
          <TwoStep action={updateOrder} fields={{ id: order.id, status: "cancelled", ...tracking }} label="Cancel order"
            question={`Cancel ${order.number}?${order.paid ? " You can refund it afterwards." : ""}`} yes="Yes, cancel it" />
        )}
        <details className="group basis-full">
          <summary className="min-h-11 inline-flex items-center text-base text-[#5A5048] cursor-pointer hover:text-[#5F252D] list-none">
            <span className="underline underline-offset-4 decoration-[#5A5048]/40">Change status or tracking by hand</span>
          </summary>
          <ActionForm action={updateOrder} className="mt-2 grid sm:grid-cols-3 gap-3 items-end">
            <Hidden fields={{ id: order.id }} />
            <label className="flex flex-col gap-1.5 text-base font-medium">Status
              <select name="status" defaultValue={order.status} className={box}>
                {Object.entries(STATUS_WORDS).map(([value, words]) => <option key={value} value={value}>{words}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-base font-medium">Courier and number<input name="tracking" defaultValue={order.tracking} maxLength={200} className={box} /></label>
            <label className="flex flex-col gap-1.5 text-base font-medium">Tracking link<input name="tracking_url" type="url" defaultValue={order.trackingUrl} maxLength={500} placeholder="https://…" className={box} /></label>
            <button className={`${quiet} sm:col-span-3 justify-self-start`}>Save</button>
          </ActionForm>
        </details>
      </div>
    </div>
  );
}

export function SubscriptionControls({ id, number, status }: { id: string; number: string; status: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {(status === "active" || status === "paused") && (
        <ActionForm action={updateSubscription} className="flex flex-wrap items-center gap-3">
          <Hidden fields={{ id, action: status === "active" ? "pause" : "resume" }} />
          <button className={quiet}>{status === "active" ? "Pause" : "Resume"}</button>
        </ActionForm>
      )}
      <TwoStep action={updateSubscription} fields={{ id, action: "cancel" }} label="Cancel for good"
        question={`Cancel ${number} for good? Razorpay stops the monthly payments, and it cannot be started again.`} yes="Yes, cancel it" />
    </div>
  );
}

export function MemoryControls({ id, approved, author }: { id: string; approved: boolean; author: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!approved && (
        <ActionForm action={reviewMemory} className="flex flex-wrap items-center gap-3">
          <Hidden fields={{ id, decision: "approve" }} />
          <button className={main}>Hang it on the wall</button>
        </ActionForm>
      )}
      <TwoStep action={reviewMemory} fields={{ id, decision: "delete" }} label={approved ? "Take it down" : "Delete"}
        question={`Delete ${author ? `${author}'s` : "this"} memory? It cannot be brought back.`} yes="Yes, delete it" />
    </div>
  );
}

export function StockButton({ id, soldOut }: { id: string; soldOut: boolean }) {
  return (
    <ActionForm action={setStock} className="flex flex-wrap items-center gap-3">
      <Hidden fields={{ id, soldOut: String(!soldOut) }} />
      <button className={quiet}>{soldOut ? "Back in stock" : "Mark sold out"}</button>
    </ActionForm>
  );
}

/** Puts text on the clipboard, and says so. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className={quiet} onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}>
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}

/** For customers who write in because they forgot their password. */
export function ResetLink({ id }: { id: string }) {
  const [made, setMade] = useState("");
  if (made) {
    return (
      <div className="flex flex-col gap-2">
        <input readOnly value={made} aria-label="Password reset link" onFocus={(e) => e.currentTarget.select()} className={`${box} text-sm`} />
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton text={made} label="Copy link" />
          <span className="text-base text-[#5A5048]">Works once, for one hour.</span>
        </div>
      </div>
    );
  }
  return (
    <form action={async (form) => { const reply = await makeResetLink(form); if (reply.ok) setMade(reply.ok); }}>
      <input type="hidden" name="id" value={id} />
      <button className={quiet}>Make a password reset link</button>
    </form>
  );
}
