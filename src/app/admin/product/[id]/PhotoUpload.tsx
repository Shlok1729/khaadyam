"use client";

import Image from "next/image";
import React, { useState, useTransition } from "react";
import { removePhoto, savePhoto } from "../../actions";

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
    <section className="flex items-center gap-5 mb-8">
      <div className="relative w-32 h-32 shrink-0 rounded-2xl overflow-hidden border border-[#D9CFBF] bg-[#FBF8F2] flex items-center justify-center text-xs text-[#6B6157]">
        {image ? <Image src={image} alt="Current photo" fill sizes="128px" className="object-cover" /> : "No photo yet"}
      </div>
      <div className="flex flex-col items-start gap-2">
        <label className={`bg-[#5F252D] text-[#F4EFE6] px-6 py-3 rounded-full text-sm font-semibold cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 ${pending ? "opacity-60" : ""}`}>
          {pending ? "Saving…" : image ? "Change photo" : "Add photo"}
          <input type="file" accept="image/*" className="sr-only" disabled={pending} onChange={upload} />
        </label>
        {image && (
          <button type="button" disabled={pending} className="text-sm underline cursor-pointer"
            onClick={() => {
              if (window.confirm("Remove this photo?")) startTransition(async () => {
                await removePhoto(id);
                setMessage("Photo removed.");
              });
            }}>
            Remove photo
          </button>
        )}
        <p className="text-xs text-[#6B6157]">Square photos look best. The photo saves as soon as you choose it.</p>
        <p role="status" className="text-sm text-[#B45431]">{message}</p>
      </div>
    </section>
  );
}
