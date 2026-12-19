# Khaadyam (ಖಾದ್ಯಂ) — *The Taste Your Home Kept*

> *"Every home has an Amma. Khaadyam is the taste she kept."*

**Khaadyam** is an artisanal regional Karnataka food storefront bringing traditional Davangere home-kitchen recipes directly to your table. Every batch is stone-ground, slow-roasted in heavy cast-iron kadhais, sun-dried, or matured in glazed earthen *bharanis* with zero artificial preservatives or industrial shortcuts.

---

## What Khaadyam Offers

### The 8 Food Families
1. **Chutney (ಚಟ್ನಿ)** — Lime, red, ginger, karindi, masala khara, tamarind, methi, garlic
2. **Chatnipudi (ಚಟ್ನಿ ಪುಡಿ)** — Groundnut, Bengal gram, niger seed, flax seeds
3. **Powder (ಮಸಾಲೆ ಪುಡಿ)** — Red chilli, rasam, sambar
4. **Rice Mixtures (ಅನ್ನದ ಮಿಶ್ರಣಗಳು)** — Puliogare, bisi bele bath, vangi bath
5. **Nutrition Mixes (ಪೋಷಣೆ)** — Badam powder, ragi malt, multigrain malt
6. **Papad (ಹಪ್ಪಳ)** — Rice, urad dal, green gram, multigrain, sandige
7. **Pickle (ಉಪ್ಪಿನಕಾಯಿ)** — Lime, mango
8. **Snacks (ಕುರುಕಲು)** — Chakkuli, nipattu, kodbale, palak strips, karad kaddi

---

## Storefront Experience & Features

- **English and ಕನ್ನಡ** across the storefront and checkout. Order, tracking and admin pages are in English.
- **Shop by meal or by family**, a searchable `/pantry`, and a page for every product. A meal costs the sum of its packs.
- **Checkout** with Razorpay (UPI, cards, netbanking) or WhatsApp. The plate survives a refresh.
- **Monthly boxes** for 6, 9 (5% off) or 12 months (10% off), charged automatically through Razorpay Subscriptions.
- **Order tracking** at `/track` with order number and phone number.
- **Gift a basket** with a note for the handwritten card.
- **Memory Wall** where customer memories appear after approval.
- **Kitchen admin** at `/admin`: orders, courier tracking, monthly boxes, products and memories.

---

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- **UI & Styling:** React 19, TypeScript, Tailwind CSS v4, `lucide-react`
- **Typography:** `next/font/google` — *Tenor Sans*, *Plus Jakarta Sans*, *Noto Sans Kannada*, and *Caveat*

---

## Adding Product Photos

Open `/admin` > Products > Edit and choose **Add photo**. It is shrunk in the browser, saved in the `product_photos` table and shown straight away.

You can also put photos in `public/products/`, named after the product's `id` in the `products` table, for example `lime-pickle.jpg`. JPG, PNG, WebP and AVIF work. Restart `npm run dev`, or deploy, and it appears everywhere. Products without a photo show a brass bowl in the family colour.

Products live in the `products` table and are edited at `/admin` under Products. `src/data/catalog.ts` only fills an empty database, and defines the families, meals and boxes. Delivery and discount rules are in `src/lib/pricing.ts`.

---

## Going Live

1. **Database:** create a Postgres database (Neon or Supabase) and set `DATABASE_URL`. Tables are created on first use. For Supabase use the transaction pooler address. `vercel.json` runs the site in Sydney, next to the current database; change it if the database moves.
2. **Razorpay:** set the API keys, and enable Subscriptions on the account. Try everything with test keys first.
3. **Webhook:** in Razorpay add `https://YOUR-SITE/api/webhooks/razorpay`, set the same secret in `RAZORPAY_WEBHOOK_SECRET`, and select `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid` and every `subscription.*` event. Monthly boxes depend on this.
4. Set the other values from `.env.example` in Vercel, then deploy.

---

## Getting Started

Install dependencies and start the development server:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. With no `DATABASE_URL`, development uses a built-in database in `.data/`.

### Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint
- `npm test` — Test ordering and payments against a fake Razorpay (stop the dev server first)
