"use client";

import { saveAddress } from "@/app/account/actions";
import { ActionForm, Field, input, primary } from "@/components/ActionForm";
import { Customer, STATES } from "@/lib/validation";

export function AddressForm({ id, details }: { id?: string; details?: Partial<Customer> }) {
  return (
    <ActionForm action={saveAddress}>
      {id && <input type="hidden" name="id" value={id} />}
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Full name" name="name" required minLength={2} maxLength={100} autoComplete="name" defaultValue={details?.name} />
        <Field label="Mobile number" name="phone" type="tel" required maxLength={20} autoComplete="tel" defaultValue={details?.phone} />
      </div>
      <Field label="House number and street" name="line1" required minLength={5} maxLength={200} autoComplete="address-line1" defaultValue={details?.line1} />
      <Field label="Area, landmark (optional)" name="line2" maxLength={200} autoComplete="address-line2" defaultValue={details?.line2} />
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="City or town" name="city" required maxLength={100} autoComplete="address-level2" defaultValue={details?.city} />
        <label className="flex flex-col gap-1 text-xs font-semibold">
          State
          <select name="state" className={input} autoComplete="address-level1" defaultValue={details?.state ?? "Karnataka"}>
            {STATES.map((state) => <option key={state}>{state}</option>)}
          </select>
        </label>
        <Field label="PIN code" name="pincode" required inputMode="numeric" pattern="[1-9][0-9]{5}" title="6-digit PIN code" maxLength={6} autoComplete="postal-code" defaultValue={details?.pincode} />
      </div>
      <button className={`${primary} self-start`}>Save address</button>
    </ActionForm>
  );
}
