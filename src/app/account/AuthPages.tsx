"use client";

import Link from "next/link";
import React from "react";
import { choosePassword, forgotPassword, logIn, signUp } from "@/app/account/actions";
import { Field, link, submit, useWords } from "@/app/account/ui";
import { findOrder } from "@/app/track/actions";
import { ActionForm } from "@/components/ActionForm";
import { Sitting } from "@/components/StoryWheel";
import { Border, Carrying, Doorway, House, Jars, line, Standing } from "@/components/WallArt";
import { useKhaadyam } from "@/context/KhaadyamContext";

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
  // The parcel on its way to the door
  road: (
    <g transform="scale(0.88)">
      <Carrying x={-72} />
      <House x={62} />
      <path d="M-40-4H8" {...line} stroke="#FFCF70" strokeDasharray="0.1 9" strokeWidth={4} />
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
        <svg viewBox="-160 -118 320 138" className="lg:hidden relative z-10 w-full h-36 max-md:h-20 max-md:[@media(max-height:760px)]:h-12 sm:h-52">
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
      <div className="px-4 sm:px-8 py-8 max-md:pt-5 lg:py-14 flex lg:items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className={`text-4xl md:text-5xl leading-tight text-balance ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h1>
          {/* Short phones skip the intro, so both ways in fit on the first screen */}
          {text && <p className="mt-2 text-base md:text-lg text-[#5A5048] leading-relaxed max-md:[@media(max-height:760px)]:hidden">{text}</p>}
          <div className="mt-6 max-md:mt-5 md:mt-8 flex flex-col gap-6 max-md:gap-4">{children}</div>
        </div>
      </div>
    </main>
  );
}

/** On phones a text link gets a taller tap area, without looking any different. */
const tap = "max-md:relative max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-2.5";
/** On phones the way to the other page (log in or sign up) is an outlined button beside its question. */
const switchRow = "max-md:w-full max-md:flex-nowrap max-md:gap-x-3";
const switchButton = "max-md:flex-1 max-md:h-12 max-md:rounded-full max-md:border-2 max-md:border-[#5F252D] max-md:no-underline max-md:font-semibold max-md:flex max-md:items-center max-md:justify-center max-md:hover:bg-[#5F252D] max-md:hover:text-[#FFF6E4]";

const withNext = (path: string, next: string) => (next === "/account" ? path : `${path}?next=${encodeURIComponent(next)}`);

/** Lets a guest who came here from the checkout go on without an account. */
function AsGuest({ next }: { next: string }) {
  const { t } = useWords();
  // A monthly box also works without an account, so any checkout link is fine here.
  return next.startsWith("/checkout") && <Link href={next} className={`${link} min-h-11 inline-flex items-center max-md:self-start`}>{t("Go on without an account", "ಖಾತೆ ಇಲ್ಲದೆ ಮುಂದುವರಿಯಿರಿ")}</Link>;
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
        <Field label={t("Password", "ಪಾಸ್‌ವರ್ಡ್")} name="password" type="password" autoComplete="current-password" maxLength={200} aside={<Link href="/account/forgot" className={`${link} ${tap}`}>{t("Forgot it?", "ಮರೆತಿರಾ?")}</Link>} />
        <button className={submit}>{t("Log in", "ಲಾಗಿನ್ ಮಾಡಿ")}</button>
      </ActionForm>
      <div className="flex flex-col items-start text-base">
        <AsGuest next={next} />
        <p className={`min-h-11 flex flex-wrap items-center gap-x-1.5 ${switchRow}`}>{t("New here?", "ಹೊಸಬರೇ?")} <Link href={withNext("/account/signup", next)} className={`${link} ${switchButton}`}>{t("Create an account", "ಖಾತೆ ತೆರೆಯಿರಿ")}</Link></p>
        <p className="min-h-11 flex flex-wrap items-center gap-x-1.5">{t("Ordered as a guest?", "ಖಾತೆ ಇಲ್ಲದೆ ಆರ್ಡರ್ ಮಾಡಿದ್ದೀರಾ?")} <Link href="/track" className={`${link} ${tap}`}>{t("Track your order", "ಆರ್ಡರ್ ಎಲ್ಲಿದೆ ನೋಡಿ")}</Link></p>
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
      {/* On phones the parts below join the column, so "Have an account?" can move to the top */}
      <div className="flex flex-col items-start text-base max-md:contents">
        <p className="max-md:text-base">{t("See how we use your details in our", "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಹೇಗೆ ಬಳಸುತ್ತೇವೆ:")} <Link href="/policies/privacy" className={`${link} ${tap}`}>{t("privacy policy", "ಗೌಪ್ಯತಾ ನೀತಿ")}</Link>{t(".", "")}</p>
        <AsGuest next={next} />
        <p className="min-h-11 flex flex-wrap items-center gap-x-1.5 text-base max-md:order-first max-md:-mt-2">{t("Have an account?", "ಖಾತೆ ಇದೆಯೇ?")} <Link href={withNext("/account/login", next)} className={`${link} ${tap}`}>{t("Log in", "ಲಾಗಿನ್ ಮಾಡಿ")}</Link></p>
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

/** Not behind a login: anyone with an order's number and its mobile number can find it. */
export function TrackPage({ signedIn }: { signedIn: boolean }) {
  const { t, translate } = useWords();
  return (
    <AuthPage scene="road" title={t("Where is my order?", "ನನ್ನ ಆರ್ಡರ್ ಎಲ್ಲಿದೆ?")} text={t("Tell us the order number and the mobile number you gave, and we will take you to it.", "ಆರ್ಡರ್ ಸಂಖ್ಯೆ ಮತ್ತು ನೀವು ಕೊಟ್ಟ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ತಿಳಿಸಿ. ಅಲ್ಲಿಗೆ ಕರೆದುಕೊಂಡು ಹೋಗುತ್ತೇವೆ.")}>
      <ActionForm action={findOrder} translate={translate} className="flex flex-col gap-5">
        <Field label={t("Order number", "ಆರ್ಡರ್ ಸಂಖ್ಯೆ")} name="number" maxLength={30} autoComplete="off" autoCapitalize="characters" spellCheck={false} hint={t("It looks like KDY-1A2B3C4D, or KDS-1A2B3C4D for a monthly box", "ಇದು KDY-1A2B3C4D ರೀತಿ ಇರುತ್ತದೆ. ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ KDS-1A2B3C4D")} />
        <Field label={t("Mobile number on the order", "ಆರ್ಡರ್‌ನಲ್ಲಿರುವ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")} name="phone" type="tel" maxLength={20} autoComplete="tel" />
        <button className={submit}>{t("Find my order", "ಆರ್ಡರ್ ಹುಡುಕಿ")}</button>
      </ActionForm>
      <div className="flex flex-col items-start text-base">
        {signedIn ? (
          <Link href="/account" className={`${link} min-h-11 inline-flex items-center`}>{t("See all the orders in your account", "ನಿಮ್ಮ ಖಾತೆಯ ಎಲ್ಲಾ ಆರ್ಡರ್ ನೋಡಿ")}</Link>
        ) : (
          <p className="min-h-11 flex flex-wrap items-center gap-x-1.5">{t("Have an account?", "ಖಾತೆ ಇದೆಯೇ?")} <Link href="/account/login" className={`${link} ${tap}`}>{t("Log in to see all your orders", "ಎಲ್ಲಾ ಆರ್ಡರ್ ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ")}</Link></p>
        )}
        <p className="min-h-11 flex flex-wrap items-center gap-x-1.5">{t("Lost the number?", "ಸಂಖ್ಯೆ ಕಳೆದುಹೋಯಿತೇ?")} <Link href="/policies/contact" className={`${link} ${tap}`}>{t("Write to us", "ನಮಗೆ ಬರೆಯಿರಿ")}</Link></p>
      </div>
    </AuthPage>
  );
}
