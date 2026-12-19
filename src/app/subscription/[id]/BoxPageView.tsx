"use client";

import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { link, quiet, useWords } from "@/app/account/ui";
import { ActionForm } from "@/components/ActionForm";
import { ORDER_LABELS, OrderSummary, usePlanName } from "@/components/OrderParts";
import { PayButton } from "@/components/PayButton";
import { CheckAgain, DeliveringTo, gold, Part, StatusWall } from "@/components/StatusWall";
import { Crate } from "@/components/SubscriptionSection";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { giftInBox } from "@/data/gifts";
import { changeMyBox } from "./actions";
import type { BoxPageData } from "./page";

type Words = [english: string, kannada: string];

const STATUS: Record<string, [title: Words, message: Words]> = {
  created: [["Payment not set up yet", "ಪಾವತಿ ಇನ್ನೂ ಸಿದ್ಧವಾಗಿಲ್ಲ"], ["If you have just paid, wait a minute and check again. Otherwise you can set it up now.", "ಈಗಷ್ಟೇ ಪಾವತಿಸಿದ್ದರೆ, ಒಂದು ನಿಮಿಷ ಬಿಟ್ಟು ಮತ್ತೆ ನೋಡಿ. ಇಲ್ಲದಿದ್ದರೆ ಈಗ ಸಿದ್ಧಪಡಿಸಬಹುದು."]],
  authenticated: [["Your monthly box is set up", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ಸಿದ್ಧವಾಗಿದೆ"], ["We start packing as soon as the first payment arrives.", "ಮೊದಲ ಪಾವತಿ ಬಂದ ಕೂಡಲೇ ಪ್ಯಾಕ್ ಮಾಡಲು ಶುರುಮಾಡುತ್ತೇವೆ."]],
  active: [["Your monthly box is active", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ಶುರುವಾಗಿದೆ"], ["We pack a new box after each monthly payment.", "ಪ್ರತಿ ತಿಂಗಳ ಪಾವತಿಯ ನಂತರ ಹೊಸ ಪೆಟ್ಟಿಗೆ ಪ್ಯಾಕ್ ಮಾಡುತ್ತೇವೆ."]],
  pending: [["A payment did not go through", "ಒಂದು ಪಾವತಿ ಆಗಲಿಲ್ಲ"], ["It will be tried again. Please check the message from your bank.", "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಬ್ಯಾಂಕ್‌ನ ಸಂದೇಶ ನೋಡಿ."]],
  halted: [["Your monthly box is on hold", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ನಿಂತಿದೆ"], ["Several payments failed. Write to us and we will help you start again.", "ಹಲವು ಪಾವತಿಗಳು ಆಗಲಿಲ್ಲ. ನಮಗೆ ತಿಳಿಸಿ, ಮತ್ತೆ ಶುರುಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ."]],
  paused: [["Your monthly box is paused", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ ವಿರಾಮ ಕೊಟ್ಟಿದ್ದೀರಿ"], ["No payments are taken until you start it again.", "ಮತ್ತೆ ಶುರುಮಾಡುವವರೆಗೆ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ."]],
  cancelled: [["Your monthly box was cancelled", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ರದ್ದಾಗಿದೆ"], ["No more payments will be taken.", "ಇನ್ನು ಮುಂದೆ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ."]],
  completed: [["Your monthly box is complete", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ಪೂರ್ಣವಾಗಿದೆ"], ["Thank you for eating with us.", "ನಮ್ಮ ಜೊತೆ ಊಟ ಮಾಡಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದ."]],
  expired: [["This was not set up in time", "ಇದು ಸಮಯಕ್ಕೆ ಸಿದ್ಧವಾಗಲಿಲ್ಲ"], ["You have not been charged. You can start a new one.", "ನಿಮ್ಮಿಂದ ಹಣ ಪಡೆದಿಲ್ಲ. ಹೊಸದನ್ನು ಶುರುಮಾಡಬಹುದು."]],
};
const CANNOT_PAY: Words = ["If you have paid, write to us and we will look into it.", "ನೀವು ಪಾವತಿಸಿದ್ದರೆ ನಮಗೆ ತಿಳಿಸಿ, ನೋಡುತ್ತೇವೆ."];

/** One square for each month of the plan. Packed boxes open their order. */
function Months({ boxes, tenure, over }: { boxes: BoxPageData["boxes"]; tenure: number; over: boolean }) {
  const { kn, t } = useWords();
  const count = over ? boxes.length : Math.max(tenure, boxes.length);
  return (
    <ol className={`mt-4 grid grid-cols-2 min-[360px]:grid-cols-3 sm:grid-cols-4 ${count === 9 ? "lg:grid-cols-9" : "lg:grid-cols-6"} gap-2.5 md:gap-3`}>
      {Array.from({ length: count }, (_, index) => {
        const box = boxes[index];
        const gift = giftInBox(index + 1);
        const inside = (
          <>
            <span className={`text-3xl leading-none ${kn ? "font-kannada" : "font-serif-brand"}`}><span className="sr-only">{t("Box", "ಪೆಟ್ಟಿಗೆ")} </span>{index + 1}</span>
            {gift && <Image src={`/thali/gift-${gift.picture}.webp`} alt="" width={160} height={160} className={`absolute right-1 top-1 w-14 h-14 object-contain ${box ? "" : "opacity-80"}`} />}
            <span className="mt-auto text-base leading-tight">
              {box ? <><span className="block font-semibold">{t(...ORDER_LABELS[box.label])}</span><span className="text-[#5A5048]">{kn ? box.date.kn : box.date.en}</span></>
                : gift ? <span className="font-medium text-[#5F252D]">{t("With a gift", "ಉಡುಗೊರೆ")}</span> : <span className="sr-only">{t("Still to come", "ಇನ್ನೂ ಬರಬೇಕು")}</span>}
            </span>
          </>
        );
        const tile = "relative h-32 w-full rounded-2xl p-3.5 flex flex-col";
        return (
          <li key={index}>
            {box ? <Link href={`/order/${box.id}`} className={`${tile} bg-[#EFE5D6] hover:bg-[#E5D6BD] transition-smooth`}>{inside}</Link> : <div className={`${tile} border-2 border-dashed border-[#CDBFA8]`}>{inside}</div>}
          </li>
        );
      })}
    </ol>
  );
}

function ChangeBox({ box }: { box: BoxPageData }) {
  const { t, translate } = useWords();
  const [cancelling, setCancelling] = useState(false);
  const id = <input type="hidden" name="id" value={box.id} />;
  const canPause = box.status === "active";
  if (cancelling) {
    return (
      <ActionForm action={changeMyBox} translate={translate} className="mt-4 flex flex-col gap-4">
        {id}
        <p className="font-medium">{t("Cancel this monthly box for good? No more payments will be taken.", "ಈ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಯನ್ನು ಪೂರ್ತಿ ರದ್ದು ಮಾಡಬೇಕೇ? ಇನ್ನು ಮುಂದೆ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ.")}</p>
        <div className="flex flex-wrap gap-3">
          <button name="action" value="cancel" className={quiet}>{t("Yes, cancel it", "ಹೌದು, ರದ್ದು ಮಾಡಿ")}</button>
          <button type="button" autoFocus onClick={() => setCancelling(false)} className={`${link} min-h-12 px-2 cursor-pointer`}>{t("Keep my box", "ಪೆಟ್ಟಿಗೆ ಇರಲಿ")}</button>
        </div>
      </ActionForm>
    );
  }
  return (
    <div className="mt-4 flex flex-wrap items-start gap-3">
      {(canPause || box.status === "paused") && (
        <ActionForm action={changeMyBox} translate={translate} className="flex flex-col gap-3">
          {id}
          <button name="action" value={canPause ? "pause" : "resume"} className={quiet}>{canPause ? t("Pause my box", "ವಿರಾಮ ಕೊಡಿ") : t("Start it again", "ಮತ್ತೆ ಶುರುಮಾಡಿ")}</button>
        </ActionForm>
      )}
      <button type="button" onClick={() => setCancelling(true)} className={quiet}>{t("Cancel my box", "ಪೆಟ್ಟಿಗೆ ರದ್ದು ಮಾಡಿ")}</button>
    </div>
  );
}

export function BoxPageView({ box }: { box: BoxPageData }) {
  const { kn, t } = useWords();
  const { catalog } = useKhaadyam();
  const planName = usePlanName();
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const [title, message] = STATUS[box.status] ?? [["Your monthly box", "ನಿಮ್ಮ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ"], ["", ""]];
  const thanks = box.status === "active" && box.boxes.length < 2 ? t("Thank you! ", "ಧನ್ಯವಾದ! ") : "";
  const over = ["cancelled", "completed", "expired"].includes(box.status);
  const running = !over && box.status !== "created";

  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-20">
      {box.mine && (
        <Link href="/account" className={`${link} min-h-11 mb-2 md:mb-4 md:-mt-3 inline-flex items-center gap-2 text-base`}><ArrowLeft aria-hidden className="w-4 h-4" />{t("All your orders", "ನಿಮ್ಮ ಎಲ್ಲಾ ಆರ್ಡರ್‌ಗಳು")}</Link>
      )}
      <StatusWall
        title={thanks + t(...title)}
        message={box.status === "created" && !box.pay ? t(...CANNOT_PAY) : t(...message)}
        detail={`${planName(box.plan)}, ${box.number}`}
        art={<div className="w-full max-w-sm lg:max-w-md mx-auto"><Crate lines={catalog.resolve(box.items)} empty="" /></div>}
      >
        {box.pay && (
          <>
            <PayButton mode="subscription" id={box.id} {...box.pay} label={t(`Pay ₹${box.total} a month`, `ತಿಂಗಳಿಗೆ ₹${box.total} ಪಾವತಿಸಿ`)} className={gold} />
            <CheckAgain />
          </>
        )}
        {over && <Link href="/#subscribe" className={gold}>{t("Start a new box", "ಹೊಸ ಪೆಟ್ಟಿಗೆ ಶುರುಮಾಡಿ")}</Link>}
      </StatusWall>

      {(!over || box.boxes.length > 0) && (
        <section className="mt-10 md:mt-14">
          <h2 className={`text-3xl leading-tight ${serif}`}>{t(`Boxes (${box.boxes.length} of ${box.tenure})`, `ಪೆಟ್ಟಿಗೆಗಳು (${box.tenure} ರಲ್ಲಿ ${box.boxes.length})`)}</h2>
          <Months boxes={box.boxes} tenure={box.tenure} over={over} />
        </section>
      )}

      <div className="mt-12 md:mt-16 grid lg:grid-cols-[minmax(0,1fr)_24rem] gap-x-16 gap-y-10 items-start">
        <section>
          <h2 className={`mb-2 text-3xl leading-tight ${serif}`}>{t("What comes each month", "ಪ್ರತಿ ತಿಂಗಳು ಬರುವುದು")}</h2>
          <OrderSummary {...box} monthly />
        </section>
        <div className="flex flex-col gap-8">
          <DeliveringTo {...box.address} />
          <Part title={t("Need to change something?", "ಏನಾದರೂ ಬದಲಿಸಬೇಕೇ?")}>
            <p>
              <Link href="/policies/contact" className={`${link} max-md:py-3`}>{t("Write to us", "ನಮಗೆ ಬರೆಯಿರಿ")}</Link> {t(`and mention ${box.number}.`, `ಮತ್ತು ${box.number} ಎಂದು ತಿಳಿಸಿ.`)}
              {running && !box.mine && ` ${t("We can pause or cancel it for you.", "ನಾವು ವಿರಾಮ ಕೊಡುತ್ತೇವೆ ಅಥವಾ ರದ್ದು ಮಾಡುತ್ತೇವೆ.")}`}
            </p>
            {running && box.mine && <ChangeBox key={box.status} box={box} />}
          </Part>
        </div>
      </div>
    </main>
  );
}
