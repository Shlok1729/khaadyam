"use client";

import Link from "next/link";
import React, { useActionState, useState } from "react";
import { FOOD_FAMILIES } from "@/data/catalog";
import type { ProductRow } from "@/lib/products";
import { saveProduct } from "../../actions";
import { box, main, quiet } from "@/lib/styles";

const area = "w-full px-4 py-3 rounded-xl bg-white border border-[#B9AB97] text-base font-normal leading-relaxed focus:outline-2 outline-[#5F252D]";
const label = "flex flex-col gap-1.5 text-base font-medium";

export function ProductForm({ product }: { product: ProductRow | null }) {
  const [error, setError] = useState("");
  const [, action, pending] = useActionState(async (previous: string, form: FormData) => {
    const problem = await saveProduct(previous, form);
    setError(problem);
    return problem;
  }, "");

  const field = (name: keyof ProductRow & string, title: string, options: { rows?: number; required?: boolean; type?: string; hint?: string } = {}) => {
    const value = product?.[name];
    const shared = { name, required: options.required, defaultValue: value == null ? "" : String(value) };
    return (
      <label className={label}>
        {title}
        {options.rows ? <textarea rows={options.rows} {...shared} className={area} /> : <input type={options.type ?? "text"} {...shared} className={`${box} font-normal`} />}
        {options.hint && <span className="text-sm font-normal text-[#5A5048]">{options.hint}</span>}
      </label>
    );
  };

  return (
    // onSubmit keeps what was typed when there is a problem; a plain form action would clear it.
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        React.startTransition(() => action(form));
      }}
    >
      {product && <input type="hidden" name="id" value={product.id} />}
      {field("name", "Name", { required: true })}
      {field("name_kn", "Name in Kannada")}
      <div className="grid sm:grid-cols-3 gap-5">
        {field("price", "Price (₹)", { required: true, type: "number" })}
        {field("weight", "Pack size", { required: true, hint: "For example 200 g" })}
        <label className={label}>
          Family
          <select name="family" defaultValue={product?.family ?? FOOD_FAMILIES[0].id} className={`${box} font-normal`}>
            {FOOD_FAMILIES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </label>
      </div>
      {field("tagline", "Short line under the name", { required: true })}
      {field("description", "Description", { rows: 3 })}
      {field("amma_note", "Amma's note", { rows: 2 })}
      {field("amma_note_kn", "Amma's note in Kannada", { rows: 2 })}
      {field("goes_with", "Goes with", { hint: "Separate with commas" })}
      {field("ingredients", "Ingredients", { rows: 2, hint: "Copy exactly from the label, including allergens" })}
      {field("nutrition", "Nutrition", { rows: 2 })}
      {field("shelf_life", "Shelf life", { hint: "For example 3 months" })}
      <label className="min-h-12 self-start flex items-center gap-3 text-base font-medium cursor-pointer">
        <input type="checkbox" name="sold_out" defaultChecked={product?.sold_out} className="size-5 accent-[#5F252D]" /> Sold out
      </label>
      {error && <p role="alert" className="px-4 py-3 rounded-xl bg-[#F6E1DA] text-base text-[#7A1F14]">{error}</p>}
      <div className="mt-2 flex flex-wrap gap-3 items-center">
        <button disabled={pending} className={`${main} h-14 px-10`}>{pending ? "Saving…" : product ? "Save changes" : "Add product"}</button>
        <Link href="/admin?tab=products" className={quiet}>Back to products</Link>
      </div>
    </form>
  );
}
