import { SITE } from "@/lib/site";

export interface Policy {
  slug: string;
  title: string;
  titleKn: string;
  /** One line at the top of the page, the whole policy in short */
  summary: string;
  summaryKn: string;
  points: { heading: string; text: string }[];
  pointsKn: { heading: string; text: string }[];
}

const phone = SITE.whatsapp ? `+${SITE.whatsapp}` : "";

export const POLICIES: Policy[] = [
  {
    slug: "shipping",
    title: "Shipping & Delivery",
    titleKn: "ವಿತರಣಾ ನೀತಿ",
    summary: "We pack in Davangere within two days and deliver anywhere in India. Delivery is free from ₹500.",
    summaryKn: "ಎರಡು ದಿನಗಳಲ್ಲಿ ದಾವಣಗೆರೆಯಲ್ಲಿ ಪ್ಯಾಕ್ ಮಾಡಿ ಭಾರತದ ಎಲ್ಲೆಡೆ ತಲುಪಿಸುತ್ತೇವೆ. ₹500 ರಿಂದ ವಿತರಣೆ ಉಚಿತ.",
    points: [
      { heading: "Where we deliver", text: "We deliver to addresses within India only." },
      { heading: "Delivery charge", text: "Free on orders of ₹500 or more. ₹49 on smaller orders. The same rule applies to each monthly box." },
      { heading: "Dispatch", text: "Orders are packed at our Davangere kitchen within 24–48 hours of your order being confirmed." },
      { heading: "Time in transit", text: "Usually 1–2 business days within Karnataka and 3–4 business days to other major cities." },
    ],
    pointsKn: [
      { heading: "ಎಲ್ಲಿಗೆ ಕಳಿಸುತ್ತೇವೆ", text: "ಭಾರತದೊಳಗಿನ ವಿಳಾಸಗಳಿಗೆ ಮಾತ್ರ." },
      { heading: "ವಿತರಣಾ ಶುಲ್ಕ", text: "₹500 ಅಥವಾ ಹೆಚ್ಚಿನ ಆರ್ಡರ್‌ಗಳಿಗೆ ಉಚಿತ. ಕಡಿಮೆಯ ಆರ್ಡರ್‌ಗಳಿಗೆ ₹49. ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೂ ಇದೇ ನಿಯಮ." },
      { heading: "ರವಾನೆ", text: "ಆರ್ಡರ್ ದೃಢವಾದ 24–48 ಗಂಟೆಗಳಲ್ಲಿ ದಾವಣಗೆರೆಯಿಂದ ಕಳಿಸುತ್ತೇವೆ." },
      { heading: "ತಲುಪುವ ಸಮಯ", text: "ಕರ್ನಾಟಕದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ 1–2 ದಿನ; ಇತರ ಪ್ರಮುಖ ನಗರಗಳಿಗೆ 3–4 ದಿನ." },
    ],
  },
  {
    slug: "refunds",
    title: "Returns, Refunds & Cancellation",
    titleKn: "ಹಿಂತಿರುಗಿಸುವಿಕೆ ಮತ್ತು ಮರುಪಾವತಿ",
    summary: "If something arrives broken, we send another. Cancel before we pack and you get all your money back.",
    summaryKn: "ಒಡೆದು ಬಂದರೆ ಇನ್ನೊಂದು ಕಳಿಸುತ್ತೇವೆ. ಪ್ಯಾಕ್ ಮಾಡುವ ಮೊದಲು ರದ್ದುಮಾಡಿದರೆ ಪೂರ್ಣ ಹಣ ಮರಳುತ್ತದೆ.",
    points: [
      { heading: "Damaged parcels", text: "If anything arrives broken or unsealed, send us a photo within 48 hours of delivery. We will send a replacement at no cost." },
      { heading: "Opened food", text: "We cannot take back opened food. If you are unhappy with something, tell us and we will make it right." },
      { heading: "Cancelling an order", text: "Open your order and choose Cancel any time before we start packing. After that, contact us before dispatch. Either way we refund you in full." },
      { heading: "Monthly boxes", text: "Pause or cancel at any time from your account, or by contacting us. No further payments are taken after that." },
      { heading: "Refund time", text: "We send approved refunds to your original payment method within 48 business hours. Your bank may take a few more days to show it." },
    ],
    pointsKn: [
      { heading: "ಹಾನಿಯಾದ ಪಾರ್ಸೆಲ್", text: "ಒಡೆದಿದ್ದರೆ ಅಥವಾ ಸೀಲ್ ತೆರೆದಿದ್ದರೆ, 48 ಗಂಟೆಗಳ ಒಳಗೆ ಫೋಟೋ ಕಳಿಸಿ. ಉಚಿತವಾಗಿ ಬದಲಿ ಕಳಿಸುತ್ತೇವೆ." },
      { heading: "ತೆರೆದ ಆಹಾರ", text: "ತೆರೆದ ಆಹಾರವನ್ನು ಹಿಂಪಡೆಯುವುದಿಲ್ಲ. ತೃಪ್ತಿಯಾಗದಿದ್ದರೆ ತಿಳಿಸಿ, ಸರಿಪಡಿಸುತ್ತೇವೆ." },
      { heading: "ಆರ್ಡರ್ ರದ್ದು", text: "ಪ್ಯಾಕ್ ಮಾಡುವ ಮೊದಲು ನಿಮ್ಮ ಆರ್ಡರ್ ಪುಟದಲ್ಲೇ ರದ್ದುಮಾಡಬಹುದು. ನಂತರ, ರವಾನೆಗೆ ಮೊದಲು ತಿಳಿಸಿ. ಪೂರ್ಣ ಹಣ ಮರಳಿಸುತ್ತೇವೆ." },
      { heading: "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ", text: "ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಅಥವಾ ನಮಗೆ ತಿಳಿಸಿ ಯಾವಾಗ ಬೇಕಾದರೂ ವಿರಾಮ ಅಥವಾ ರದ್ದುಮಾಡಿ. ನಂತರ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ." },
      { heading: "ಮರುಪಾವತಿ ಸಮಯ", text: "48 ವ್ಯವಹಾರ ಗಂಟೆಗಳಲ್ಲಿ ಮೂಲ ಪಾವತಿ ವಿಧಾನಕ್ಕೆ ಕಳಿಸುತ್ತೇವೆ. ಬ್ಯಾಂಕ್‌ಗೆ ಇನ್ನೂ ಕೆಲವು ದಿನ ಬೇಕಾಗಬಹುದು." },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Sale",
    titleKn: "ಮಾರಾಟದ ನಿಯಮಗಳು",
    summary: "The price you see at checkout is the price you pay, and anything we cannot send is refunded.",
    summaryKn: "ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಕಾಣುವ ಬೆಲೆಯನ್ನೇ ಪಾವತಿಸುತ್ತೀರಿ. ಕಳಿಸಲಾಗದ್ದಕ್ಕೆ ಹಣ ಮರಳಿಸುತ್ತೇವೆ.",
    points: [
      { heading: "Prices", text: "Prices are in Indian rupees. The total shown at checkout is what you pay." },
      { heading: "Payments", text: "Online payments are processed by Razorpay. An order is confirmed once payment is received. If cash on delivery is offered at checkout, you pay the courier when the parcel arrives." },
      { heading: "Monthly boxes", text: "You approve an automatic payment for the same amount each month, for 6, 9 or 12 months. The price stays fixed for that period." },
      { heading: "Availability", text: "We cook in small batches. If we cannot fulfil something you paid for, we will refund it." },
      { heading: "Allergies", text: "Our kitchen handles groundnuts and almonds, and may handle gluten, sesame and dairy. Check the label on the pack, and ask us before ordering if you have an allergy." },
    ],
    pointsKn: [
      { heading: "ಬೆಲೆ", text: "ಬೆಲೆಗಳು ಭಾರತೀಯ ರೂಪಾಯಿಗಳಲ್ಲಿವೆ. ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಕಾಣುವ ಮೊತ್ತವನ್ನೇ ಪಾವತಿಸುತ್ತೀರಿ." },
      { heading: "ಪಾವತಿ", text: "ಆನ್‌ಲೈನ್ ಪಾವತಿಯನ್ನು Razorpay ನಿರ್ವಹಿಸುತ್ತದೆ. ಹಣ ಬಂದ ನಂತರ ಆರ್ಡರ್ ದೃಢವಾಗುತ್ತದೆ. ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಕ್ಯಾಶ್ ಆನ್ ಡೆಲಿವರಿ ಇದ್ದರೆ, ಪಾರ್ಸೆಲ್ ಬಂದಾಗ ಕೊರಿಯರ್‌ಗೆ ಹಣ ಕೊಡಿ." },
      { heading: "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ", text: "6, 9 ಅಥವಾ 12 ತಿಂಗಳು ಪ್ರತಿ ತಿಂಗಳೂ ಒಂದೇ ಮೊತ್ತದ ಸ್ವಯಂ ಪಾವತಿಗೆ ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೀರಿ. ಆ ಅವಧಿಯಲ್ಲಿ ಬೆಲೆ ಬದಲಾಗುವುದಿಲ್ಲ." },
      { heading: "ಲಭ್ಯತೆ", text: "ಸಣ್ಣ ಪ್ರಮಾಣದಲ್ಲಿ ತಯಾರಿಸುತ್ತೇವೆ. ನೀವು ಹಣ ಕೊಟ್ಟದ್ದನ್ನು ಕಳಿಸಲಾಗದಿದ್ದರೆ ಹಣ ಮರಳಿಸುತ್ತೇವೆ." },
      { heading: "ಅಲರ್ಜಿ", text: "ನಮ್ಮ ಅಡುಗೆಮನೆಯಲ್ಲಿ ಶೇಂಗಾ ಮತ್ತು ಬಾದಾಮಿ ಬಳಸುತ್ತೇವೆ; ಗೋಧಿ, ಎಳ್ಳು, ಹಾಲಿನ ಪದಾರ್ಥವೂ ಇರಬಹುದು. ಪ್ಯಾಕ್ ಲೇಬಲ್ ನೋಡಿ; ಅಲರ್ಜಿ ಇದ್ದರೆ ಮೊದಲು ಕೇಳಿ." },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy",
    titleKn: "ಗೌಪ್ಯತೆ",
    summary: "We keep only what we need to cook, pack and deliver your order, and we never sell it.",
    summaryKn: "ಅಡುಗೆ, ಪ್ಯಾಕ್ ಮತ್ತು ವಿತರಣೆಗೆ ಬೇಕಾದಷ್ಟು ಮಾತ್ರ ಉಳಿಸುತ್ತೇವೆ. ಯಾರಿಗೂ ಮಾರುವುದಿಲ್ಲ.",
    points: [
      { heading: "What we keep", text: "Your name, phone number, address, email if you give it, and what you ordered. If you create an account, we also keep your saved addresses and a scrambled form of your password that we cannot read." },
      { heading: "Why", text: "To pack, deliver and support your order. We do not sell your details." },
      { heading: "Who else sees it", text: "Razorpay processes your payment, our hosting and email providers store and send order information, and the courier receives your name, phone number and address." },
      { heading: "Card and UPI details", text: "You enter these with Razorpay. We never see or store them." },
      { heading: "On your device", text: "Your plate, language and, if you choose, your address are saved in this browser. A cookie keeps you logged in to your account." },
      { heading: "Your choice", text: "You can edit your details or delete your account from your profile, or write to us. We may need to keep invoices for tax law." },
    ],
    pointsKn: [
      { heading: "ಏನು ಉಳಿಸುತ್ತೇವೆ", text: "ಹೆಸರು, ಫೋನ್, ವಿಳಾಸ, ಇಮೇಲ್ (ಕೊಟ್ಟರೆ) ಮತ್ತು ಆರ್ಡರ್ ವಿವರ. ಖಾತೆ ತೆರೆದರೆ, ಉಳಿಸಿದ ವಿಳಾಸಗಳು ಮತ್ತು ನಮಗೂ ಓದಲಾಗದ ರೂಪದಲ್ಲಿ ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್." },
      { heading: "ಏಕೆ", text: "ಆರ್ಡರ್ ಪ್ಯಾಕ್ ಮಾಡಲು, ತಲುಪಿಸಲು ಮತ್ತು ಸಹಾಯ ಮಾಡಲು ಮಾತ್ರ. ಮಾಹಿತಿಯನ್ನು ಮಾರುವುದಿಲ್ಲ." },
      { heading: "ಯಾರೊಂದಿಗೆ", text: "Razorpay ಪಾವತಿಯನ್ನು ನಿರ್ವಹಿಸುತ್ತದೆ. ನಮ್ಮ ಹೋಸ್ಟಿಂಗ್ ಮತ್ತು ಇಮೇಲ್ ಸೇವೆಗಳು ಆರ್ಡರ್ ಮಾಹಿತಿಯನ್ನು ಉಳಿಸುತ್ತವೆ ಮತ್ತು ಕಳಿಸುತ್ತವೆ. ಕೊರಿಯರ್‌ಗೆ ನಿಮ್ಮ ಹೆಸರು, ಫೋನ್ ಮತ್ತು ವಿಳಾಸ ಸಿಗುತ್ತದೆ." },
      { heading: "ಕಾರ್ಡ್ ಮತ್ತು ಯುಪಿಐ", text: "ಇವನ್ನು Razorpay ನಲ್ಲಿ ನಮೂದಿಸುತ್ತೀರಿ. ನಾವು ನೋಡುವುದಿಲ್ಲ, ಉಳಿಸುವುದಿಲ್ಲ." },
      { heading: "ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ", text: "ತಟ್ಟೆ, ಭಾಷೆ ಮತ್ತು ನೀವು ಒಪ್ಪಿದರೆ ವಿಳಾಸ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ. ಖಾತೆಗೆ ಲಾಗಿನ್ ಆಗಿರಲು ಒಂದು ಕುಕಿ ಬಳಸುತ್ತೇವೆ." },
      { heading: "ನಿಮ್ಮ ಆಯ್ಕೆ", text: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ವಿವರ ತಿದ್ದಬಹುದು ಅಥವಾ ಖಾತೆ ಅಳಿಸಬಹುದು, ಇಲ್ಲವೇ ನಮಗೆ ಬರೆಯಿರಿ. ತೆರಿಗೆ ಕಾನೂನಿಗಾಗಿ ಬಿಲ್‌ಗಳನ್ನು ಉಳಿಸಬೇಕಾಗಬಹುದು." },
    ],
  },
  {
    slug: "contact",
    title: "Contact Us",
    titleKn: "ಸಂಪರ್ಕ",
    summary: "Write to us about an order, a broken jar, an allergy or a wedding.",
    summaryKn: "ಆರ್ಡರ್, ಒಡೆದ ಡಬ್ಬಿ, ಅಲರ್ಜಿ ಅಥವಾ ಮದುವೆ – ಯಾವುದಕ್ಕೂ ನಮಗೆ ಬರೆಯಿರಿ.",
    points: [
      { heading: "Kitchen", text: "Khaadyam Foods, Hadadi Road, Davangere, Karnataka 577002." },
      ...(phone ? [{ heading: "WhatsApp", text: `${phone}, every day, 8 AM to 8 PM.` }] : []),
      { heading: "Email", text: SITE.email },
      { heading: "Weddings and bulk orders", text: "Write to us with the date and quantity and we will plan it with you." },
    ],
    pointsKn: [
      { heading: "ಅಡುಗೆಮನೆ", text: "ಖಾದ್ಯಂ ಫುಡ್ಸ್, ಹದಡಿ ರಸ್ತೆ, ದಾವಣಗೆರೆ, ಕರ್ನಾಟಕ 577002." },
      ...(phone ? [{ heading: "ವಾಟ್ಸಾಪ್", text: `${phone}, ಪ್ರತಿದಿನ ಬೆಳಗ್ಗೆ 8 ರಿಂದ ರಾತ್ರಿ 8.` }] : []),
      { heading: "ಇಮೇಲ್", text: SITE.email },
      { heading: "ಮದುವೆ ಮತ್ತು ಬಲ್ಕ್ ಆರ್ಡರ್", text: "ದಿನಾಂಕ ಮತ್ತು ಪ್ರಮಾಣ ತಿಳಿಸಿ, ಜೊತೆಗೆ ಯೋಜಿಸೋಣ." },
    ],
  },
];
