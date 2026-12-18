"use client";

import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";
import { useKhaadyam } from "@/context/KhaadyamContext";

// Shared by the sign-in pages and the pages behind the login.

const REPLIES_KN: Record<string, string> = {
  "Too many attempts. Please try again in 15 minutes.": "ತುಂಬಾ ಸಲ ಪ್ರಯತ್ನಿಸಿದ್ದೀರಿ. 15 ನಿಮಿಷಗಳ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Enter your name.": "ನಿಮ್ಮ ಹೆಸರು ಬರೆಯಿರಿ.",
  "Enter a valid email address.": "ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ಬರೆಯಿರಿ.",
  "Enter a valid 10-digit Indian mobile number.": "ಸರಿಯಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬರೆಯಿರಿ.",
  "Use at least 8 characters for the password.": "ಪಾಸ್‌ವರ್ಡ್‌ನಲ್ಲಿ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಲಿ.",
  "This password is too long.": "ಈ ಪಾಸ್‌ವರ್ಡ್ ತುಂಬಾ ಉದ್ದವಾಗಿದೆ.",
  "There is already an account with this email. Log in instead.": "ಈ ಇಮೇಲ್‌ನಲ್ಲಿ ಈಗಾಗಲೇ ಖಾತೆ ಇದೆ. ಲಾಗಿನ್ ಮಾಡಿ.",
  "That email or password is not right.": "ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಿಲ್ಲ.",
  "If there is an account with this email, a link is on its way. It works for one hour.": "ಈ ಇಮೇಲ್‌ನಲ್ಲಿ ಖಾತೆ ಇದ್ದರೆ, ಒಂದು ಲಿಂಕ್ ಬರುತ್ತಿದೆ. ಅದು ಒಂದು ಗಂಟೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
  "This link has expired or was already used. Ask for a new one.": "ಈ ಲಿಂಕ್‌ನ ಸಮಯ ಮುಗಿದಿದೆ ಅಥವಾ ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ. ಹೊಸದನ್ನು ಕೇಳಿ.",
  "Your current password is not right.": "ಈಗಿನ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಿಲ್ಲ.",
  "Saved.": "ಉಳಿಸಲಾಗಿದೆ.",
  "Password changed. Other devices have been signed out.": "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಗಿದೆ. ಬೇರೆ ಸಾಧನಗಳಲ್ಲಿ ಲಾಗ್‌ಔಟ್ ಆಗಿದೆ.",
  "Cancel your monthly box first, so that no more payments are taken.": "ಮೊದಲು ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ರದ್ದು ಮಾಡಿ. ಆಗ ಮುಂದೆ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ.",
  "Address saved.": "ವಿಳಾಸ ಉಳಿಸಲಾಗಿದೆ.",
  "Address deleted.": "ವಿಳಾಸ ಅಳಿಸಲಾಗಿದೆ.",
  "Enter the full name for delivery.": "ಪಡೆಯುವವರ ಪೂರ್ಣ ಹೆಸರು ಬರೆಯಿರಿ.",
  "Enter the house number and street.": "ಮನೆ ಸಂಖ್ಯೆ ಮತ್ತು ಬೀದಿ ಬರೆಯಿರಿ.",
  "Enter the city or town.": "ಊರಿನ ಹೆಸರು ಬರೆಯಿರಿ.",
  "Choose a state.": "ರಾಜ್ಯ ಆರಿಸಿ.",
  "Enter a valid 6-digit PIN code.": "ಸರಿಯಾದ 6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ಬರೆಯಿರಿ.",
  "Too many attempts. Please wait a few minutes and try again.": "ತುಂಬಾ ಸಲ ಪ್ರಯತ್ನಿಸಿದ್ದೀರಿ. ಕೆಲವು ನಿಮಿಷ ಬಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Enter a valid email address, or leave it empty.": "ಸರಿಯಾದ ಇಮೇಲ್ ಬರೆಯಿರಿ, ಅಥವಾ ಖಾಲಿ ಬಿಡಿ.",
  "This way of ordering is not available right now.": "ಈ ರೀತಿ ಆರ್ಡರ್ ಮಾಡುವುದು ಈಗ ಸಾಧ್ಯವಿಲ್ಲ.",
  "An item in your plate is no longer sold. Refresh the page and try again.": "ನಿಮ್ಮ ತಟ್ಟೆಯ ಒಂದು ಪದಾರ್ಥ ಈಗ ಮಾರಾಟದಲ್ಲಿಲ್ಲ. ಪುಟವನ್ನು ಮತ್ತೆ ತೆರೆದು ಪ್ರಯತ್ನಿಸಿ.",
  "Our prices have changed since you opened this page. Refresh to see the new total.": "ಈ ಪುಟ ತೆರೆದ ನಂತರ ಬೆಲೆ ಬದಲಾಗಿದೆ. ಹೊಸ ಮೊತ್ತ ನೋಡಲು ಪುಟವನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ.",
  "We could not start your order. You have not been charged. Please try again.": "ಆರ್ಡರ್ ಶುರುಮಾಡಲು ಆಗಲಿಲ್ಲ. ಹಣ ಕಡಿತವಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "The payment window could not load. Check your connection and try again.": "ಪಾವತಿ ಪುಟ ತೆರೆಯಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "The payment was not completed. You can try again when you are ready.": "ಪಾವತಿ ಪೂರ್ಣವಾಗಿಲ್ಲ. ಸಿದ್ಧರಾದಾಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು.",
  "Something went wrong. Please try again.": "ಏನೋ ತೊಂದರೆಯಾಯಿತು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "We could not find an order with that number and phone.": "ಈ ಸಂಖ್ಯೆ ಮತ್ತು ಫೋನ್‌ಗೆ ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ.",
  "This monthly box could not be found.": "ಈ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ಸಿಗಲಿಲ್ಲ.",
  "That did not go through. Please try again, or contact us.": "ಅದು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ.",
  "Please add your memory and your name.": "ನಿಮ್ಮ ನೆನಪು ಮತ್ತು ಹೆಸರು ಬರೆಯಿರಿ.",
  "Thank you! Please try again in an hour.": "ಧನ್ಯವಾದ! ಒಂದು ಗಂಟೆಯ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "We could not save your memory. Please try again.": "ನಿಮ್ಮ ನೆನಪು ಉಳಿಸಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "This order could not be found.": "ಈ ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ.",
  "That is not the mobile number on this order.": "ಈ ಆರ್ಡರ್‌ನಲ್ಲಿರುವ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಇದಲ್ಲ.",
  "This order is already being packed. Please contact us.": "ಈ ಆರ್ಡರ್ ಈಗಾಗಲೇ ಪ್ಯಾಕ್ ಆಗುತ್ತಿದೆ. ದಯವಿಟ್ಟು ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ.",
  "Your order is cancelled.": "ನಿಮ್ಮ ಆರ್ಡರ್ ರದ್ದಾಗಿದೆ.",
  "Log in first.": "ಮೊದಲು ಲಾಗಿನ್ ಮಾಡಿ.",
  "This order already belongs to an account.": "ಈ ಆರ್ಡರ್ ಈಗಾಗಲೇ ಒಂದು ಖಾತೆಯಲ್ಲಿದೆ.",
  "Saved to your account.": "ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
  "You can save up to 10 addresses. Delete one first.": "10 ವಿಳಾಸಗಳನ್ನು ಮಾತ್ರ ಉಳಿಸಬಹುದು. ಮೊದಲು ಒಂದನ್ನು ಅಳಿಸಿ.",
};

export const box = "w-full h-14 px-4 rounded-xl bg-white border border-[#B9AB97] text-base focus:outline-2 outline-[#5F252D]";
export const submit = "mt-1 h-14 rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 disabled:cursor-wait text-[#FFF6E4] text-base font-semibold transition-smooth cursor-pointer";
/** A second choice beside a main button. */
export const quiet = "h-12 px-5 rounded-full border border-[#5F252D] text-[#5F252D] hover:bg-[#5F252D] hover:text-[#FFF6E4] disabled:opacity-60 text-base font-semibold transition-smooth inline-flex items-center justify-center cursor-pointer";
export const link = "text-[#5F252D] font-medium underline underline-offset-4 decoration-[#5F252D]/35 hover:decoration-[#5F252D]";

/** Its id is the name, so give an id where two forms on a page share a name. */
export function Field({ label, hint, aside, ...props }: { label: string; hint?: string; aside?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  const kn = useKhaadyam().lang === "kn";
  const [shown, setShown] = useState(false);
  const secret = props.type === "password";
  const id = props.id ?? props.name;
  const hintId = hint && `${id}-hint`;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-base">
        <label htmlFor={id} className="font-medium">{label}</label>
        {aside}
      </div>
      <div className="relative">
        <input required {...props} id={id} aria-describedby={hintId} type={secret && shown ? "text" : props.type} className={`${box} ${secret ? "pr-14" : ""}`} />
        {secret && (
          <button type="button" aria-pressed={shown} aria-label={kn ? "ಪಾಸ್‌ವರ್ಡ್ ತೋರಿಸಿ" : "Show password"} onClick={() => setShown(!shown)} className="absolute right-1.5 top-1.5 w-11 h-11 flex items-center justify-center text-[#5A5048] hover:text-[#5F252D] cursor-pointer">
            {shown ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {hint && <p id={hintId} className="mt-1.5 text-sm text-[#5A5048]">{hint}</p>}
    </div>
  );
}

/** The words for these pages, and a way to show the server's replies in the chosen language. */
export function useWords() {
  const kn = useKhaadyam().lang === "kn";
  return { kn, t: (english: string, kannada: string) => (kn ? kannada : english), translate: (reply: string) => (kn && REPLIES_KN[reply]) || reply };
}
