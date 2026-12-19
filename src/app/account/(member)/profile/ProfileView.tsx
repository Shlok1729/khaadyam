"use client";

import React, { useState } from "react";
import { changePassword, deleteAccount, saveProfile } from "@/app/account/actions";
import { Field, quiet, submit, useWords } from "@/app/account/ui";
import { ActionForm } from "@/components/ActionForm";

/** brief: on phones the line under the title is left out, so the form below fits on the first screen. */
function Part({ id, title, text, brief, children }: { id?: string; title: string; text: string; brief?: boolean; children: React.ReactNode }) {
  const { kn } = useWords();
  return (
    <section id={id} className="py-9 md:py-12 first-of-type:pt-0 max-md:scroll-mt-16! not-last:border-b border-[#D9CFBF] grid lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] gap-x-16 gap-y-5 max-md:gap-y-4">
      <div>
        <h2 className={`text-3xl max-md:text-[1.75rem] leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h2>
        <p className={`mt-1 max-w-sm text-base md:text-lg text-[#5A5048] ${brief ? "max-md:hidden" : ""}`}>{text}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export function ProfileView({ name, phone, email, minPassword }: { name: string; phone: string; email: string; minPassword: number }) {
  const { t, translate } = useWords();
  const [leaving, setLeaving] = useState(false);
  const form = "flex flex-col gap-5 max-md:gap-4 max-md:[@media(max-height:760px)]:gap-3";
  const button = `${submit} mt-0! px-8 self-start`;
  const jump = "h-11 px-4 rounded-full border border-[#D9CFBF] text-[#5F252D] text-base font-medium flex items-center justify-center gap-1.5 text-center leading-tight";
  const arrow = <svg viewBox="0 0 16 16" aria-hidden className="w-4 h-4 shrink-0"><path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <div>
      {/* On phones the details form fills the first screen, so these say what lies further down */}
      <nav aria-label={t("Further down this page", "ಈ ಪುಟದಲ್ಲಿ ಕೆಳಗೆ")} className="md:hidden -mt-1 mb-7 max-md:mb-5 max-md:[@media(max-height:760px)]:mb-3 grid grid-cols-2 gap-2">
        <a href="#password" className={jump}>{t("Password", "ಪಾಸ್‌ವರ್ಡ್")}{arrow}</a>
        <a href="#delete" className={jump}>{t("Delete account", "ಖಾತೆ ಅಳಿಸಿ")}{arrow}</a>
      </nav>
      <Part brief title={t("Your details", "ನಿಮ್ಮ ವಿವರಗಳು")} text={t("Your name and number are filled in for you at checkout.", "ಆರ್ಡರ್ ಮಾಡುವಾಗ ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಸಂಖ್ಯೆ ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ.")}>
        <ActionForm action={saveProfile} translate={translate} className={form}>
          <Field label={t("Full name", "ಪೂರ್ಣ ಹೆಸರು")} name="name" minLength={2} maxLength={100} autoComplete="name" defaultValue={name} />
          <Field label={t("Mobile number", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")} name="phone" type="tel" maxLength={20} autoComplete="tel" defaultValue={phone} />
          {/* On phones after the button, so Save details shows without scrolling */}
          <p className="text-base leading-relaxed break-words max-md:order-last">{t("You log in with", "ಲಾಗಿನ್ ಇಮೇಲ್:")} <strong className="font-medium">{email}</strong></p>
          <button className={button}>{t("Save details", "ವಿವರ ಉಳಿಸಿ")}</button>
        </ActionForm>
      </Part>
      <Part id="password" title={t("Password", "ಪಾಸ್‌ವರ್ಡ್")} text={t("Changing it logs you out on your other devices.", "ಬದಲಿಸಿದರೆ ಬೇರೆ ಸಾಧನಗಳಲ್ಲಿ ಲಾಗ್‌ಔಟ್ ಆಗುತ್ತದೆ.")}>
        <ActionForm action={changePassword} translate={translate} onDone={(element) => element.reset()} className={form}>
          {/* Tells password managers which login this is */}
          <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
          <Field label={t("Current password", "ಈಗಿನ ಪಾಸ್‌ವರ್ಡ್")} name="current" type="password" autoComplete="current-password" maxLength={200} />
          <Field label={t("New password", "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್")} name="password" type="password" minLength={minPassword} maxLength={200} autoComplete="new-password" hint={t(`At least ${minPassword} characters`, `ಕನಿಷ್ಠ ${minPassword} ಅಕ್ಷರಗಳು`)} />
          <button className={button}>{t("Change password", "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ")}</button>
        </ActionForm>
      </Part>
      <Part id="delete" title={t("Delete your account", "ಖಾತೆ ಅಳಿಸಿ")} text={t("This removes your login and saved addresses for good. We keep past orders for our own accounts.", "ನಿಮ್ಮ ಲಾಗಿನ್ ಮತ್ತು ಉಳಿಸಿದ ವಿಳಾಸಗಳು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿಹೋಗುತ್ತವೆ. ಲೆಕ್ಕಕ್ಕಾಗಿ ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳನ್ನು ಇಟ್ಟುಕೊಳ್ಳುತ್ತೇವೆ.")}>
        {leaving ? (
          <ActionForm action={deleteAccount} translate={translate} className={form}>
            <Field id="delete-current" label={t("Enter your password to delete the account", "ಖಾತೆ ಅಳಿಸಲು ಪಾಸ್‌ವರ್ಡ್ ಬರೆಯಿರಿ")} name="current" type="password" autoComplete="current-password" maxLength={200} autoFocus />
            <div className="flex flex-wrap gap-3">
              <button className="h-12 px-6 rounded-full bg-[#9B2C1A] hover:bg-[#7A1F14] disabled:opacity-60 text-white text-base font-semibold transition-smooth cursor-pointer">{t("Delete for good", "ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ")}</button>
              <button type="button" onClick={() => setLeaving(false)} className={quiet}>{t("Keep my account", "ಖಾತೆ ಇರಲಿ")}</button>
            </div>
          </ActionForm>
        ) : (
          <button type="button" onClick={() => setLeaving(true)} className={quiet}>{t("Delete my account", "ನನ್ನ ಖಾತೆ ಅಳಿಸಿ")}</button>
        )}
      </Part>
    </div>
  );
}
