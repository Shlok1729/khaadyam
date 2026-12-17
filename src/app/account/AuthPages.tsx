"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { choosePassword, forgotPassword, logIn, signUp } from "@/app/account/actions";
import { ActionForm } from "@/components/ActionForm";
import { Sitting } from "@/components/StoryWheel";
import { Border, Doorway, Jars, line, Standing } from "@/components/WallArt";
import { useKhaadyam } from "@/context/KhaadyamContext";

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
};

const Plate = ({ x, full }: { x: number; full?: boolean }) => (
  <g transform={`translate(${x} -3)`} fill={full ? "currentColor" : "#FFCF70"}><ellipse rx="19" ry="4.5" />{full && <path d="M-9-4A9 8 0 0 1 9-4Z" />}</g>
);

/** Painted scenes, 300 wide, with the ground at y = 0. */
const SCENES = {
  // Amma greets someone at the door
  welcome: (
    <>
      <Standing x={48} flip><path d="M12-75L24-62 14-70M-12-75L4-60 15-70" {...line} /></Standing>
      <Standing x={-44} walking bun={false}><path d="M12-75L24-62 16-70M-12-75L-22-58-20-42" {...line} /><path d="M-30-42H-10V-22H-30Z" /></Standing>
      <g fill="currentColor">{[-104, 104].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M-14-12H14Q10 0 0 0Q-10 0-14-12Z" /><path className="wall-flame" d="M0-13Q-7-21 0-34Q7-21 0-13Z" fill="#FFCF70" /></g>)}</g>
    </>
  ),
  // A row of people eating, with one plate still free
  join: (
    <g transform="translate(-10 0) scale(0.86)">
      <Standing x={-112}><path d="M12-75L28-64 40-56M-12-75L4-62 36-52" {...line} /><path d="M32-56A10 9 0 0 0 52-56Z" fill="currentColor" /></Standing>
      <g transform="translate(-22 0)"><Sitting reach="M-7-51L10-34 22-14" /></g><Plate x={24} full />
      <Plate x={72} />
      <g transform="translate(120 0) scale(-1 1)"><Sitting reach="M-7-51L2-36-2-24" /></g>
    </g>
  ),
  // Amma keeps the spare key
  key: (
    <>
      <Standing x={-40}><path d="M12-75L28-66 46-70M-12-75L-22-60-12-48" {...line} /></Standing>
      <g transform="translate(22 -72)" stroke="#FFCF70" fill="none" strokeWidth="5" strokeLinecap="round"><circle cx="-6" r="10" /><path d="M4 0H44M34 0V11M43 0V13" /></g>
      <g transform="translate(60 0)"><Jars x={0} count={2} /></g>
    </>
  ),
};

function AuthPage({ scene, title, text, children }: { scene: keyof typeof SCENES; title: string; text?: React.ReactNode; children: React.ReactNode }) {
  const kn = useKhaadyam().lang === "kn";
  return (
    <main className="w-full flex-1 grid lg:grid-cols-2 max-lg:grid-rows-[auto_1fr]">
      {/* On wide screens a panel of its own, so that its maroon does not run into the footer's */}
      <div aria-hidden className="wall overflow-clip text-[#FFF6E4] lg:m-8 lg:rounded-3xl" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
        <svg viewBox="-160 -118 320 138" className="lg:hidden relative z-10 w-full h-36 sm:h-52">
          {SCENES[scene]}
          <g transform="translate(-800 0)"><Border y={2} width={1600} /></g>
        </svg>
        {/* Stays in view beside a form that is taller than the screen */}
        <div className="hidden lg:flex sticky z-10 top-20 h-[calc(100svh-11.25rem)] min-h-[32rem] items-center justify-center">
          <Doorway className="w-[min(78%,66svh)]">
            <svg viewBox="-138 -150 276 150" className="absolute left-[8%] w-[84%] bottom-[3.5%]">{SCENES[scene]}</svg>
          </Doorway>
        </div>
      </div>
      <div className="px-4 sm:px-8 py-8 lg:py-14 flex lg:items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className={`text-4xl md:text-5xl leading-tight text-balance ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h1>
          {text && <p className="mt-2 text-base md:text-lg text-[#5A5048] leading-relaxed">{text}</p>}
          <div className="mt-6 md:mt-8 flex flex-col gap-6">{children}</div>
        </div>
      </div>
    </main>
  );
}

const box = "w-full h-14 px-4 rounded-xl bg-white border border-[#B9AB97] text-base focus:outline-2 outline-[#5F252D]";
const submit = "mt-1 h-14 rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 disabled:cursor-wait text-[#FFF6E4] text-base font-semibold transition-smooth cursor-pointer";
const link = "text-[#5F252D] font-medium underline underline-offset-4 decoration-[#5F252D]/35 hover:decoration-[#5F252D]";

function Field({ label, hint, aside, ...props }: { label: string; hint?: string; aside?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  const kn = useKhaadyam().lang === "kn";
  const [shown, setShown] = useState(false);
  const secret = props.type === "password";
  const hintId = hint && `${props.name}-hint`;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-base">
        <label htmlFor={props.name} className="font-medium">{label}</label>
        {aside}
      </div>
      <div className="relative">
        <input {...props} id={props.name} required aria-describedby={hintId} type={secret && shown ? "text" : props.type} className={`${box} ${secret ? "pr-14" : ""}`} />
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
function useWords() {
  const kn = useKhaadyam().lang === "kn";
  return { kn, t: (english: string, kannada: string) => (kn ? kannada : english), translate: (reply: string) => (kn && REPLIES_KN[reply]) || reply };
}

const withNext = (path: string, next: string) => (next === "/account" ? path : `${path}?next=${encodeURIComponent(next)}`);

/** Lets a guest who came here from the checkout go on without an account. */
function AsGuest({ next }: { next: string }) {
  const { t } = useWords();
  // A monthly box also works without an account, so any checkout link is fine here.
  return next.startsWith("/checkout") && <Link href={next} className={`${link} min-h-11 inline-flex items-center`}>{t("Go on without an account", "ಖಾತೆ ಇಲ್ಲದೆ ಮುಂದುವರಿಯಿರಿ")}</Link>;
}

export function LoginPage({ next }: { next: string }) {
  const { t, translate } = useWords();
  return (
    <AuthPage
      scene="welcome"
      title={t("Welcome back", "ಮತ್ತೆ ಸ್ವಾಗತ")}
      text={next.startsWith("/checkout")
        ? t("Your plate is waiting. Log in to use your saved addresses.", "ನಿಮ್ಮ ತಟ್ಟೆ ಕಾಯುತ್ತಿದೆ. ಉಳಿಸಿದ ವಿಳಾಸ ಬಳಸಲು ಲಾಗಿನ್ ಮಾಡಿ.")
        : t("Log in to see your orders, addresses and monthly box.", "ನಿಮ್ಮ ಆರ್ಡರ್, ವಿಳಾಸ ಮತ್ತು ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ.")}
    >
      <ActionForm action={logIn} translate={translate} className="flex flex-col gap-5">
        <input type="hidden" name="next" value={next} />
        <Field label={t("Email", "ಇಮೇಲ್")} name="email" type="email" autoComplete="email" maxLength={200} />
        <Field label={t("Password", "ಪಾಸ್‌ವರ್ಡ್")} name="password" type="password" autoComplete="current-password" maxLength={200} aside={<Link href="/account/forgot" className={link}>{t("Forgot it?", "ಮರೆತಿರಾ?")}</Link>} />
        <button className={submit}>{t("Log in", "ಲಾಗಿನ್ ಮಾಡಿ")}</button>
      </ActionForm>
      <div className="flex flex-col items-start text-base">
        <AsGuest next={next} />
        <p className="min-h-11 flex flex-wrap items-center gap-x-1.5">{t("New here?", "ಹೊಸಬರೇ?")} <Link href={withNext("/account/signup", next)} className={link}>{t("Create an account", "ಖಾತೆ ತೆರೆಯಿರಿ")}</Link></p>
        <p className="min-h-11 flex flex-wrap items-center gap-x-1.5">{t("Ordered as a guest?", "ಖಾತೆ ಇಲ್ಲದೆ ಆರ್ಡರ್ ಮಾಡಿದ್ದೀರಾ?")} <Link href="/track" className={link}>{t("Track your order", "ಆರ್ಡರ್ ಎಲ್ಲಿದೆ ನೋಡಿ")}</Link></p>
      </div>
    </AuthPage>
  );
}

export function SignUpPage({ next, minPassword }: { next: string; minPassword: number }) {
  const { t, translate } = useWords();
  return (
    <AuthPage scene="join" title={t("Create an account", "ಖಾತೆ ತೆರೆಯಿರಿ")} text={t("There is always room for one more plate. Your orders and addresses stay in one place.", "ಇನ್ನೊಂದು ತಟ್ಟೆಗೆ ಯಾವಾಗಲೂ ಜಾಗ ಇದೆ. ನಿಮ್ಮ ಆರ್ಡರ್ ಮತ್ತು ವಿಳಾಸಗಳು ಒಂದೇ ಕಡೆ ಇರುತ್ತವೆ.")}>
      <ActionForm action={signUp} translate={translate} className="flex flex-col gap-5">
        <input type="hidden" name="next" value={next} />
        <Field label={t("Full name", "ಪೂರ್ಣ ಹೆಸರು")} name="name" minLength={2} maxLength={100} autoComplete="name" />
        <Field label={t("Mobile number", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")} name="phone" type="tel" maxLength={20} autoComplete="tel" />
        <Field label={t("Email", "ಇಮೇಲ್")} name="email" type="email" maxLength={200} autoComplete="email" />
        <Field label={t("Password", "ಪಾಸ್‌ವರ್ಡ್")} name="password" type="password" minLength={minPassword} maxLength={200} autoComplete="new-password" hint={t(`At least ${minPassword} characters`, `ಕನಿಷ್ಠ ${minPassword} ಅಕ್ಷರಗಳು`)} />
        <button className={submit}>{t("Create account", "ಖಾತೆ ತೆರೆಯಿರಿ")}</button>
      </ActionForm>
      <div className="flex flex-col items-start text-base">
        <p>{t("See how we use your details in our", "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಹೇಗೆ ಬಳಸುತ್ತೇವೆ:")} <Link href="/policies/privacy" className={link}>{t("privacy policy", "ಗೌಪ್ಯತಾ ನೀತಿ")}</Link>{t(".", "")}</p>
        <AsGuest next={next} />
        <p className="min-h-11 flex flex-wrap items-center gap-x-1.5">{t("Have an account?", "ಖಾತೆ ಇದೆಯೇ?")} <Link href={withNext("/account/login", next)} className={link}>{t("Log in", "ಲಾಗಿನ್ ಮಾಡಿ")}</Link></p>
      </div>
    </AuthPage>
  );
}

export function ForgotPage({ canEmail }: { canEmail: boolean }) {
  const { kn, t, translate } = useWords();
  return (
    <AuthPage
      scene="key"
      title={t("Forgot your password?", "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?")}
      text={canEmail
        ? t("It happens. Tell us your email and we will send a link to choose a new one.", "ಪರವಾಗಿಲ್ಲ. ನಿಮ್ಮ ಇಮೇಲ್ ತಿಳಿಸಿ, ಹೊಸದನ್ನು ಆರಿಸಲು ಲಿಂಕ್ ಕಳಿಸುತ್ತೇವೆ.")
        : t("It happens. Write to us from the email or phone number on your account, and we will send you a link to choose a new one.", "ಪರವಾಗಿಲ್ಲ. ನಿಮ್ಮ ಖಾತೆಯ ಇಮೇಲ್ ಅಥವಾ ಫೋನ್‌ನಿಂದ ನಮಗೆ ತಿಳಿಸಿ. ಹೊಸದನ್ನು ಆರಿಸಲು ಲಿಂಕ್ ಕಳಿಸುತ್ತೇವೆ.")}
    >
      {canEmail ? (
        <ActionForm action={forgotPassword} translate={translate} once className="flex flex-col gap-5">
          <Field label={t("Email", "ಇಮೇಲ್")} name="email" type="email" autoComplete="email" maxLength={200} />
          <button className={submit}>{t("Send me a link", "ಲಿಂಕ್ ಕಳಿಸಿ")}</button>
        </ActionForm>
      ) : (
        <Link href="/policies/contact" className={`${submit} flex items-center justify-center`}>{t("Contact us", "ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ")}</Link>
      )}
      <Link href="/account/login" className={`${link} self-start min-h-11 inline-flex items-center text-base`}>{kn ? "ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ" : "Back to log in"}</Link>
    </AuthPage>
  );
}

export function ResetPage({ token, works, minPassword }: { token: string; works: boolean; minPassword: number }) {
  const { t, translate } = useWords();
  if (!works) {
    return (
      <AuthPage scene="key" title={t("This link no longer works", "ಈ ಲಿಂಕ್ ಈಗ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ")} text={t("Links last one hour and can be used once. Ask for a new one and use the latest.", "ಲಿಂಕ್ ಒಂದು ಗಂಟೆ ಮಾತ್ರ ಇರುತ್ತದೆ, ಒಮ್ಮೆ ಮಾತ್ರ ಬಳಸಬಹುದು. ಹೊಸದನ್ನು ಕೇಳಿ.")}>
        <Link href="/account/forgot" className={`${submit} flex items-center justify-center`}>{t("Get a new link", "ಹೊಸ ಲಿಂಕ್ ಪಡೆಯಿರಿ")}</Link>
      </AuthPage>
    );
  }
  return (
    <AuthPage scene="key" title={t("Choose a new password", "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಆರಿಸಿ")} text={t("You will be logged in here, and logged out on your other devices.", "ಇಲ್ಲಿ ಲಾಗಿನ್ ಆಗುತ್ತೀರಿ, ಬೇರೆ ಸಾಧನಗಳಲ್ಲಿ ಲಾಗ್‌ಔಟ್ ಆಗುತ್ತದೆ.")}>
      <ActionForm action={choosePassword} translate={translate} className="flex flex-col gap-5">
        <input type="hidden" name="token" value={token} />
        <Field label={t("New password", "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್")} name="password" type="password" minLength={minPassword} maxLength={200} autoComplete="new-password" hint={t(`At least ${minPassword} characters`, `ಕನಿಷ್ಠ ${minPassword} ಅಕ್ಷರಗಳು`)} />
        <button className={submit}>{t("Save and log in", "ಉಳಿಸಿ ಲಾಗಿನ್ ಮಾಡಿ")}</button>
      </ActionForm>
    </AuthPage>
  );
}
