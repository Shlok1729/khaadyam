import React, { useId } from "react";
import { FOOD_FAMILIES, Product } from "@/data/catalog";

// Drawn food, shown until a product has its own photo.
type Kind = "chutney" | "powder" | "grain" | "malt" | "papad" | "puffs" | "pickle" | "spiral" | "rounds" | "rings" | "sticks";
type Art = [kind: Kind, colour: string];

const FAMILY_ART: Record<string, Art> = {
  chutney: ["chutney", "#6F8F3F"],
  chatnipudi: ["powder", "#A4502C"],
  powder: ["powder", "#B8321C"],
  "rice-mixtures": ["grain", "#C98B2B"],
  nutrition: ["malt", "#B98A5E"],
  papad: ["papad", "#EBCF94"],
  pickle: ["pickle", "#A93A17"],
  snacks: ["spiral", "#D9983F"],
};

const PRODUCT_ART: Record<string, Art> = {
  "lime-chutney": ["chutney", "#A9A536"],
  "red-chutney": ["chutney", "#B5331F"],
  "ginger-chutney": ["chutney", "#B9823A"],
  "karindi-chutney": ["chutney", "#C2562A"],
  "masala-khara": ["chutney", "#8E2A1C"],
  "tamarind-chutney": ["chutney", "#6B3520"],
  "methi-chutney": ["chutney", "#5C7A35"],
  "garlic-chutney": ["chutney", "#C4462B"],
  "groundnut-chatnipudi": ["powder", "#B0713A"],
  "bengal-gram-chatnipudi": ["powder", "#CF9A3C"],
  "niger-seed-chatnipudi": ["powder", "#4A4038"],
  "flax-seed-chatnipudi": ["powder", "#7A4A2C"],
  "rasam-powder": ["powder", "#A8552A"],
  "sambar-powder": ["powder", "#C9772B"],
  "puliogare-mixture": ["grain", "#B5652B"],
  "bisi-bele-bath-mixture": ["grain", "#C1441F"],
  "vangi-bath-mixture": ["grain", "#8C5A2E"],
  "badam-powder": ["powder", "#E2C48C"],
  "ragi-malt": ["malt", "#8A5A4A"],
  sandige: ["puffs", "#F3E6C8"],
  "lime-pickle": ["pickle", "#B8862B"],
  nipattu: ["rounds", "#CF8438"],
  kodbale: ["rings", "#C9702C"],
  "palak-strips": ["sticks", "#7C8F3C"],
  "karad-kaddi": ["sticks", "#D88A2E"],
};

export const artFor = (product: Pick<Product, "id" | "familyId">): Art => PRODUCT_ART[product.id] ?? FAMILY_ART[product.familyId] ?? FAMILY_ART.powder;

const n = (value: number) => value.toFixed(1); // the same text on the server and in the browser
const noise = (i: number) => Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5) % 1;

/** Evenly scattered points that still look hand-placed. */
const scatter = (count: number, radius: number) =>
  Array.from({ length: count }, (_, i) => {
    const r = radius * Math.sqrt((i + 0.5) / count) * (0.85 + noise(i) * 0.3);
    const angle = i * 2.4 + noise(i + 50) * 1.2;
    return { x: 50 + r * Math.cos(angle), y: 50 + r * Math.sin(angle), turn: noise(i + 90) * 180, size: 0.7 + noise(i + 20) * 0.6 };
  });

const spiral = (turns: number, gap: number) =>
  Array.from({ length: turns * 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const r = 2 + (angle / (Math.PI * 2)) * gap;
    return `${i ? "L" : "M"}${n(50 + r * Math.cos(angle))} ${n(50 + r * Math.sin(angle))}`;
  }).join("");
const CHAKKULI = spiral(4, 7.6);
const SWIRL = spiral(3, 10);

const WARM = "#7A4A22"; // the inside of a bowl holding dry snacks

function Food({ kind, colour }: { kind: Kind; colour: string }) {
  switch (kind) {
    case "chutney":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={colour} />
          <path d={SWIRL} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="5" strokeLinecap="round" />
          <path d={SWIRL} fill="none" stroke="#000" strokeOpacity=".14" strokeWidth="2" transform="translate(1.5 2.5)" />
          {scatter(13, 32).map((p, i) => <circle key={i} cx={n(p.x)} cy={n(p.y)} r={n(1.6 * p.size)} fill="#2A1A12" />)}
          <ellipse cx="60" cy="38" rx="9" ry="3.6" fill="#3F5E2A" transform="rotate(-28 60 38)" />
          <ellipse cx="43" cy="61" rx="8" ry="3.2" fill="#4C6E33" transform="rotate(34 43 61)" />
        </>
      );
    case "powder":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={colour} />
          <circle cx="45" cy="43" r="25" fill="#fff" opacity=".13" />
          <circle cx="43" cy="40" r="13" fill="#fff" opacity=".14" />
          {scatter(34, 38).map((p, i) => <circle key={i} cx={n(p.x)} cy={n(p.y)} r={n(1.3 * p.size)} fill={i % 3 ? "#fff" : "#000"} opacity={i % 3 ? 0.28 : 0.3} />)}
        </>
      );
    case "grain":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={colour} />
          {scatter(38, 37).map((p, i) => (
            <ellipse key={i} cx={n(p.x)} cy={n(p.y)} rx="4.6" ry="1.7" fill={["#FFF1CF", "#F0C46B", "#7B2E16"][i % 3]} opacity=".85" transform={`rotate(${n(p.turn)} ${n(p.x)} ${n(p.y)})`} />
          ))}
        </>
      );
    case "malt":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={colour} />
          <circle cx="50" cy="50" r="33" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="2" />
          <path d="M26 42c10-12 30-16 44-6" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
          {[[44, 54, 20], [58, 50, -35], [52, 66, 80]].map(([x, y, turn]) => (
            <g key={x} transform={`rotate(${turn} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx="8" ry="4.6" fill="#F6E3BD" />
              <path d={`M${x - 6} ${y}h12`} stroke="#A9773F" strokeWidth=".9" />
            </g>
          ))}
        </>
      );
    case "papad":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={WARM} />
          {[[40, 55, 25], [60, 52, 24], [50, 41, 25]].map(([x, y, r], layer) => (
            <g key={x}>
              <circle cx={x} cy={y} r={r} fill={colour} stroke="#A9773F" strokeOpacity=".5" />
              {scatter(12, r - 5).map((p, i) => <circle key={i} cx={n(p.x - 50 + x)} cy={n(p.y - 50 + y)} r={n(1 + p.size)} fill={(i + layer) % 3 ? "#C99A55" : "#7B4A22"} opacity=".7" />)}
            </g>
          ))}
        </>
      );
    case "puffs":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={WARM} />
          {scatter(12, 31).map((p, i) => (
            <g key={i} transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.turn)})`}>
              {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-5" r="4.4" fill={colour} stroke="#CDB27C" strokeWidth=".5" transform={`rotate(${a})`} />)}
              <circle r="2.4" fill="#DDBF83" />
            </g>
          ))}
        </>
      );
    case "pickle":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill="#8E2413" />
          <circle cx="50" cy="50" r="41" fill="#E8791E" opacity=".35" />
          {scatter(11, 31).map((p, i) => (
            <path key={i} d="M-8 3Q0-10 8 3Q0 8-8 3Z" fill={colour} stroke="#FFD27A" strokeOpacity=".55" strokeWidth="1.1" transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.turn * 2)}) scale(${n(p.size + 0.3)})`} />
          ))}
          {scatter(16, 36).map((p, i) => <circle key={i} cx={n(p.y)} cy={n(p.x)} r="1.1" fill="#FFCF6B" opacity=".8" />)}
        </>
      );
    case "spiral":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={WARM} />
          <path d={CHAKKULI} fill="none" stroke="#8A5420" strokeWidth="7.4" strokeLinecap="round" />
          <path d={CHAKKULI} fill="none" stroke={colour} strokeWidth="5.6" strokeLinecap="round" />
          <path d={CHAKKULI} fill="none" stroke="#FFE0A0" strokeWidth="2" strokeDasharray="1.2 2.6" />
        </>
      );
    case "rounds":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={WARM} />
          {[[36, 40], [63, 38], [50, 63]].map(([x, y]) => (
            <g key={x}>
              <circle cx={x} cy={y} r="17" fill={colour} stroke="#8A5420" />
              {scatter(9, 13).map((p, i) => <circle key={i} cx={n(p.x - 50 + x)} cy={n(p.y - 50 + y)} r="1.3" fill={i % 2 ? "#7B2E16" : "#FFE0A0"} />)}
            </g>
          ))}
        </>
      );
    case "rings":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={WARM} />
          {[[37, 38], [64, 40], [38, 65], [63, 66], [51, 51]].map(([x, y]) => (
            <g key={`${x}${y}`} fill="none">
              <circle cx={x} cy={y} r="10" stroke="#7B3E16" strokeWidth="7.5" />
              <circle cx={x} cy={y} r="10" stroke={colour} strokeWidth="5.8" />
              <circle cx={x} cy={y} r="10.5" stroke="#FFD99A" strokeWidth="1.4" strokeDasharray="5 4" />
            </g>
          ))}
        </>
      );
    case "sticks":
      return (
        <>
          <circle cx="50" cy="50" r="41" fill={WARM} />
          {scatter(22, 26).map((p, i) => (
            <rect key={i} x="-15" y="-1.9" width="30" height="3.8" rx="1.9" fill={colour} stroke="#00000033" strokeWidth=".6" opacity={n(0.82 + noise(i) * 0.18)} transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.turn * 2)})`} />
          ))}
        </>
      );
  }
}

/** A brass katori seen from above. */
export function FoodBowl({ art: [kind, colour], className = "" }: { art: Art; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3DDA4" />
          <stop offset=".45" stopColor="#C2964D" />
          <stop offset="1" stopColor="#7E5A22" />
        </linearGradient>
        <clipPath id={`${id}clip`}><circle cx="50" cy="50" r="41" /></clipPath>
      </defs>
      <circle cx="50" cy="50" r="49" fill={`url(#${id}rim)`} />
      <circle cx="50" cy="50" r="43.5" fill="#6B4A1C" />
      <g clipPath={`url(#${id}clip)`}>
        <Food kind={kind} colour={colour} />
        <circle cx="50" cy="50" r="41" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="5" />
      </g>
    </svg>
  );
}

/** Cooked rice, heaped in the middle of the plate. */
export const Rice = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" aria-hidden className={className}>
    <circle cx="50" cy="50" r="46" fill="#E9DAB8" />
    {scatter(190, 46).map((p, i) => (
      <ellipse key={i} cx={n(p.x)} cy={n(p.y)} rx="4.4" ry="1.5" fill={["#FFFDF6", "#FBF3E0", "#F3E7CB"][i % 3]} stroke="#CDB98C" strokeWidth=".35" transform={`rotate(${n(p.turn * 2)} ${n(p.x)} ${n(p.y)})`} />
    ))}
  </svg>
);

/** A brass plate. Children are placed on top of it. */
export function Plate({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative aspect-square rounded-full shadow-[0_18px_40px_-12px_rgba(40,15,10,0.55)] ${className}`}
      style={{ background: "linear-gradient(135deg,#F6E3B0,#C89C52 45%,#8A6427)" }}>
      <div className="absolute inset-[3.5%] rounded-full" style={{ background: "radial-gradient(circle at 35% 30%,#F0D596,#CFA45A 55%,#A97C38)", boxShadow: "inset 0 0 0 2px rgba(110,75,25,.35), inset 0 6px 22px rgba(80,50,10,.35)" }} />
      <div className="absolute inset-[9%] rounded-full border border-[#8A6427]/40" />
      {children}
    </div>
  );
}

/** Where bowl `index` of `count` sits around the plate, as a CSS position of its centre. */
export function seat(index: number, count: number, radius: number): React.CSSProperties {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  return { left: `${n(50 + radius * Math.cos(angle))}%`, top: `${n(50 + radius * Math.sin(angle))}%` };
}

/** The plate for one meal, with a bowl for each item. */
export function MealPlateArt({ products, className }: { products: Pick<Product, "id" | "familyId">[]; className?: string }) {
  const size = products.length > 3 ? 35 : 38;
  return (
    <Plate className={className}>
      {products.map((product, index) => (
        <div key={product.id} className="absolute" style={{ ...seat(index, products.length, 24), width: `${size}%`, translate: "-50% -50%" }}>
          <div data-pop><FoodBowl art={artFor(product)} className="w-full drop-shadow-md" /></div>
        </div>
      ))}
    </Plate>
  );
}

export const FAMILY_BOWLS = FOOD_FAMILIES.map((family) => ({ family, art: FAMILY_ART[family.id] }));
