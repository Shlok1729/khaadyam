"use client";

import Link from "next/link";
import React, { useActionState, useState } from "react";
import { FOOD_FAMILIES } from "@/data/catalog";
import type { ProductRow } from "@/lib/products";
import { saveProduct } from "../../actions";

const input = "w-full p-3 bg-white border border-[#D9CFBF] rounded-xl text-sm font-normal";

export function ProductForm({ product }: { product: ProductRow | null }) {
  const [error, setError] = useState("");
  const [, action, pending] = useActionState(async (previous: string, form: FormData) => {
    const problem = await saveProduct(previous, form);
    setError(problem);
    return problem;
  }, "");

  const field = (name: keyof ProductRow & string, label: string, options: { rows?: number; required?: boolean; type?: string; hint?: string } = {}) => {
    const value = product?.[name];
    const shared = { name, required: options.required, defaultValue: value == null ? "" : String(value), className: input };
    return (
      <label className="flex flex-col gap-1 text-xs font-semibold">
        {label}
        {options.rows ? <textarea rows={options.rows} {...shared} /> : <input type={options.type ?? "text"} {...shared} />}
        {options.hint && <span className="font-normal text-[#6B6157]">{options.hint}</span>}
      </label>
    );
  };

  return (
    // onSubmit keeps what was typed when there is a problem; a plain form action would clear it.
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        React.startTransition(() => action(form));
      }}
    >
      {product && <input type="hidden" name="id" value={product.id} />}
      {field("name", "Name", { required: true })}
      {field("name_kn", "Name in Kannada")}
      <div className="grid sm:grid-cols-3 gap-4">
        {field("price", "Price (₹)", { required: true, type: "number" })}
        {field("weight", "Pack size", { required: true, hint: "For example 200 g" })}
        <label className="flex flex-col gap-1 text-xs font-semibold">
          Family
          <select name="family" defaultValue={product?.family ?? FOOD_FAMILIES[0].id} className={input}>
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
      {field("image_url", "Photo link", { type: "url", hint: "Upload to a public bucket in Supabase Storage, then paste its public URL here" })}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="sold_out" defaultChecked={product?.sold_out} /> Sold out
      </label>
      {error && <p role="alert" className="text-sm text-[#B45431]">{error}</p>}
      <div className="flex gap-4 items-center">
        <button disabled={pending} className="bg-[#5F252D] disabled:opacity-60 text-[#F4EFE6] px-8 py-3 rounded-full text-sm font-semibold cursor-pointer">
          {pending ? "Saving…" : "Save"}
        </button>
        <Link href="/admin?tab=products" className="text-sm underline">Back</Link>
      </div>
    </form>
  );
}
