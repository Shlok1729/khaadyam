"use client";

import Image from "next/image";
import React, { useState, useTransition } from "react";
import { removePhoto, savePhoto } from "../../actions";
import { main, quiet } from "@/lib/styles";

const MAX_SIDE = 1400;
const MAX_BYTES = 900_000;

/** Phone photos are several MB. Redrawing makes them small and drops hidden data such as location. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.7, 0.5]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error("Photo is still too large");
}

export function PhotoUpload({ id, image }: { id: string; image: string }) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);

  const upload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    startTransition(async () => {
      let photo: Blob;
      try {
        photo = await shrink(file);
      } catch {
        setMessage("This picture could not be opened. Please use a JPG or PNG photo.");
        return;
      }
      const form = new FormData();
      form.set("id", id);
      form.set("photo", photo, "photo.jpg");
      try {
        setMessage((await savePhoto(form)) || "Photo saved.");
      } catch {
        setMessage("The photo did not upload. Check your connection and try again.");
      }
    });
  };

  return (
    <section className="flex flex-wrap items-center gap-5 mb-10 pb-10 border-b border-[#D9CFBF]">
      <div className="relative size-36 shrink-0 rounded-2xl overflow-hidden bg-[#EFE5D6] flex items-center justify-center text-base text-[#5A5048]">
        {image ? <Image src={image} alt="Current photo" fill sizes="128px" className="object-cover" /> : "No photo yet"}
      </div>
      <div className="flex flex-col items-start gap-2">
        <label className={`${main} focus-within:outline-2 focus-within:outline-offset-2 ${pending ? "opacity-60" : ""}`}>
          {pending ? "Saving…" : image ? "Change photo" : "Add photo"}
          <input type="file" accept="image/*" className="sr-only" disabled={pending} onChange={upload} />
        </label>
        {image && !asking && <button type="button" disabled={pending} onClick={() => setAsking(true)} className={quiet}>Remove photo</button>}
        {image && asking && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#F6E1DA]/60 px-4 py-3">
            <span className="text-base font-medium mr-1">Remove this photo?</span>
            <button type="button" disabled={pending} className={main} onClick={() => startTransition(async () => {
              await removePhoto(id);
              setAsking(false);
              setMessage("Photo removed.");
            })}>Yes, remove</button>
            <button type="button" autoFocus onClick={() => setAsking(false)} className="h-12 px-5 rounded-full hover:bg-[#EFE5D6] text-base font-medium cursor-pointer">Keep it</button>
          </div>
        )}
        <p className="text-base text-[#5A5048]">Square photos look best. The photo saves as soon as you choose it.</p>
        <p role="status" className="text-base font-medium text-[#5F252D] empty:hidden">{message}</p>
      </div>
    </section>
  );
}
