"use client";

import { ChevronDown, Plus } from "lucide-react";
import React, { useState } from "react";
import { deleteAddress, makeDefaultAddress, saveAddress } from "@/app/account/actions";
import { box, Field, quiet, submit, useWords } from "@/app/account/ui";
import { ActionForm } from "@/components/ActionForm";
import { Border, House, Palm } from "@/components/WallArt";
import type { Address } from "@/lib/account";
import { Customer, STATES } from "@/lib/validation";

const text = "min-h-11 px-1 text-base font-medium text-[#5F252D] underline underline-offset-4 decoration-[#5F252D]/35 hover:decoration-[#5F252D] cursor-pointer";

function AddressForm({ id, details, onSaved, onCancel }: { id?: string; details: Partial<Customer>; onSaved: () => void; onCancel?: () => void }) {
  const { t, translate } = useWords();
  return (
    <ActionForm action={saveAddress} translate={translate} onDone={onSaved} className="mt-5 max-w-2xl flex flex-col gap-5">
      {id && <input type="hidden" name="id" value={id} />}
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label={t("Full name", "ಪೂರ್ಣ ಹೆಸರು")} name="name" minLength={2} maxLength={100} autoComplete="name" defaultValue={details.name} autoFocus={Boolean(onCancel)} />
        <Field label={t("Mobile number", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")} name="phone" type="tel" maxLength={20} autoComplete="tel" defaultValue={details.phone} />
      </div>
      <Field label={t("House number and street", "ಮನೆ ಸಂಖ್ಯೆ ಮತ್ತು ಬೀದಿ")} name="line1" minLength={5} maxLength={200} autoComplete="address-line1" defaultValue={details.line1} />
      <Field label={t("Area or landmark (optional)", "ಬಡಾವಣೆ ಅಥವಾ ಗುರುತು (ಬೇಕಿದ್ದರೆ)")} name="line2" required={false} maxLength={200} autoComplete="address-line2" defaultValue={details.line2} />
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label={t("City or town", "ಊರು")} name="city" maxLength={100} autoComplete="address-level2" defaultValue={details.city} />
        <Field label={t("PIN code", "ಪಿನ್ ಕೋಡ್")} name="pincode" inputMode="numeric" pattern="[1-9][0-9]{5}" title={t("6-digit PIN code", "6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್")} maxLength={6} autoComplete="postal-code" defaultValue={details.pincode} />
      </div>
      <div>
        <label htmlFor="state" className="block mb-1.5 text-base font-medium">{t("State", "ರಾಜ್ಯ")}</label>
        <div className="relative">
          <select id="state" name="state" className={`${box} appearance-none`} autoComplete="address-level1" defaultValue={details.state ?? "Karnataka"}>
            {STATES.map((state) => <option key={state}>{state}</option>)}
          </select>
          <ChevronDown aria-hidden className="absolute right-4 top-4.5 w-5 h-5 text-[#5A5048] pointer-events-none" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button className={`${submit} mt-0! px-8`}>{t("Save address", "ವಿಳಾಸ ಉಳಿಸಿ")}</button>
        {onCancel && <button type="button" onClick={onCancel} className={text}>{t("Cancel", "ಬೇಡ")}</button>}
      </div>
    </ActionForm>
  );
}

function SavedAddress({ address: { id, details, is_default }, onEdit, onDeleted }: { address: Address; onEdit: () => void; onDeleted: () => void }) {
  const { kn, t, translate } = useWords();
  const [asking, setAsking] = useState(false);
  return (
    <li className={`rounded-3xl p-5 md:p-7 flex flex-col items-start ${is_default ? "bg-[#EFE5D6]" : "border border-[#D9CFBF]"}`}>
      {is_default && <p className="mb-2 text-base font-medium text-[#5F252D]">{t("Used first at checkout", "ಆರ್ಡರ್ ಮಾಡುವಾಗ ಮೊದಲು ಇದೇ ಬರುತ್ತದೆ")}</p>}
      <address className="not-italic text-base leading-relaxed w-full break-words">
        <strong className={`block text-2xl leading-tight font-normal ${kn ? "font-kannada" : "font-serif-brand"}`}>{details.name}</strong>
        <span className="block mt-2">{[details.line1, details.line2].filter(Boolean).join(", ")}</span>
        <span className="block">{details.city}, {details.state} {details.pincode}</span>
        <span className="block text-[#5A5048]">{details.phone}</span>
      </address>
      <div className="mt-auto pt-4 w-full">
        {asking ? (
          <ActionForm action={deleteAddress} translate={translate} onDone={onDeleted} className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <input type="hidden" name="id" value={id} />
            <p className="w-full text-base font-medium">{t("Delete this address?", "ಈ ವಿಳಾಸ ಅಳಿಸಬೇಕೇ?")}</p>
            <button className={quiet}>{t("Yes, delete", "ಹೌದು, ಅಳಿಸಿ")}</button>
            <button type="button" autoFocus onClick={() => setAsking(false)} className={text}>{t("Keep it", "ಇರಲಿ")}</button>
          </ActionForm>
        ) : (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="button" onClick={onEdit} className={quiet} aria-label={`${t("Edit", "ಬದಲಿಸಿ")}: ${details.line1}`}>{t("Edit", "ಬದಲಿಸಿ")}</button>
            {!is_default && <form action={makeDefaultAddress}><input type="hidden" name="id" value={id} /><button className={text}>{t("Use this first", "ಮೊದಲು ಇದನ್ನು ಬಳಸಿ")}</button></form>}
            <button type="button" onClick={() => setAsking(true)} className={text} aria-label={`${t("Delete", "ಅಳಿಸಿ")}: ${details.line1}`}>{t("Delete", "ಅಳಿಸಿ")}</button>
          </div>
        )}
      </div>
    </li>
  );
}

export function AddressesView({ addresses, name, phone, limit }: { addresses: Address[]; name: string; phone: string; limit: number }) {
  const { kn, t } = useWords();
  /** An address's id, "new", or nothing. */
  const [editing, setEditing] = useState("");
  const [done, setDone] = useState<"saved" | "deleted" | "">("");
  const heading = `text-3xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`;
  const edited = addresses.find((address) => address.id === editing);

  const open = (id: string) => {
    setEditing(id);
    setDone("");
  };
  const finish = (what: "saved" | "deleted") => {
    setEditing("");
    setDone(what);
  };
  const reply = done && <p role="status" className="mb-5 px-4 py-3 rounded-xl bg-[#E6EBDC] text-base text-[#34491F]">{done === "saved" ? t("Address saved.", "ವಿಳಾಸ ಉಳಿಸಲಾಗಿದೆ.") : t("Address deleted.", "ವಿಳಾಸ ಅಳಿಸಲಾಗಿದೆ.")}</p>;

  if (addresses.length === 0) {
    return (
      <section className="grid lg:grid-cols-[minmax(0,1fr)_22rem] gap-x-16">
        <div>
          {reply}
          <h2 className={heading}>{t("Where should we bring your food?", "ನಿಮ್ಮ ಊಟ ಎಲ್ಲಿಗೆ ತರೋಣ?")}</h2>
          <p className="mt-1 text-base md:text-lg text-[#5A5048]">{t("Save an address once, and checkout fills it in for you.", "ಒಮ್ಮೆ ವಿಳಾಸ ಉಳಿಸಿ. ಆರ್ಡರ್ ಮಾಡುವಾಗ ಅದು ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ.")}</p>
          <AddressForm details={{ name, phone }} onSaved={() => finish("saved")} />
        </div>
        <svg viewBox="0 -132 240 153" aria-hidden className="max-lg:hidden w-full self-center text-[#5F252D]"><House x={80} /><Palm x={172} height={98} /><Border y={2} width={240} /></svg>
      </section>
    );
  }
  if (edited || editing === "new") {
    return (
      <section>
        <h2 className={heading}>{edited ? t("Change this address", "ಈ ವಿಳಾಸ ಬದಲಿಸಿ") : t("Add an address", "ಹೊಸ ವಿಳಾಸ ಸೇರಿಸಿ")}</h2>
        <AddressForm key={editing} id={edited?.id} details={edited?.details ?? { name, phone }} onSaved={() => finish("saved")} onCancel={() => setEditing("")} />
      </section>
    );
  }
  return (
    <section>
      {reply}
      <h2 className="sr-only">{t("Saved addresses", "ಉಳಿಸಿದ ವಿಳಾಸಗಳು")}</h2>
      <ul className="grid md:grid-cols-2 gap-4 md:gap-6">
        {addresses.map((address) => <SavedAddress key={address.id} address={address} onEdit={() => open(address.id)} onDeleted={() => finish("deleted")} />)}
        {addresses.length < limit && (
          <li>
            <button type="button" onClick={() => open("new")} className="group w-full h-full min-h-44 max-md:min-h-16 max-md:py-3 rounded-3xl border-2 border-dashed border-[#B9AB97] hover:border-[#5F252D] text-[#5F252D] flex flex-col max-md:flex-row items-center justify-center gap-2 max-md:gap-3 p-5 text-lg font-semibold transition-smooth cursor-pointer">
              <svg viewBox="-50 -96 100 100" aria-hidden className="w-20 max-md:w-10"><House x={0} /></svg>
              <span className="flex items-center gap-1.5"><Plus aria-hidden className="w-5 h-5" />{t("Add an address", "ಹೊಸ ವಿಳಾಸ ಸೇರಿಸಿ")}</span>
            </button>
          </li>
        )}
      </ul>
      {addresses.length >= limit && <p className="mt-5 text-base text-[#5A5048]">{t(`You have saved ${limit} addresses, which is the most we keep. Delete one to add another.`, `${limit} ವಿಳಾಸಗಳನ್ನು ಮಾತ್ರ ಉಳಿಸಬಹುದು. ಹೊಸದನ್ನು ಸೇರಿಸಲು ಒಂದನ್ನು ಅಳಿಸಿ.`)}</p>}
    </section>
  );
}
