"use client";

import React, { useEffect, useRef } from "react";
import { onScroll } from "@/components/ScrollEffects";

// Figures in the style of village wall painting: white rice paste on red earth,
// with bodies made of two triangles. Feet stand on y = 0 and people are about 100 tall.

export const line = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const n = (value: number) => value.toFixed(1); // the same text on the server and in the browser

export function Standing({ x, flip, bun = true, walking, children }: { x: number; flip?: boolean; bun?: boolean; walking?: boolean; children?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} 0)${flip ? " scale(-1 1)" : ""}`} fill="currentColor">
      <circle cy="-88" r="7" />
      {bun && <circle cx="-9" cy="-91" r="4" />}
      <path d="M0-82V-76" {...line} />
      <path d="M-14-76H14L0-52Z" />
      <path d="M0-54L-15-28H15Z" />
      <path d={walking ? "M-5-28L-13-2H-7M6-28L13-14 12-2H18" : "M-5-28V-2H1M6-28V-2H12"} {...line} />
      {children}
    </g>
  );
}

export function Pounding({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 40} 0) scale(${-side} 1)`}>
          <Standing x={0} />
          <g className={side === 1 ? "wall-pound" : "wall-pound [animation-delay:-0.6s]"}>
            <path d="M12-75L24-84 32-78M-11-75L6-62 32-60" {...line} />
            <path d="M33-112V-22" {...line} strokeWidth={5} />
          </g>
        </g>
      ))}
      <path d="M-17-26H17L9-10 13 0H-13L-9-10Z" fill="currentColor" />
    </g>
  );
}

export function Grinding({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} fill="currentColor">
      <circle cx="-20" cy="-66" r="7" /><circle cx="-29" cy="-69" r="4" />
      <path d="M-19-60L-18-55" {...line} />
      <path d="M-32-54L-5-52 -24-28Z" />
      <path d="M-24-30L-40-6H-8Z" />
      <path d="M-34-4H14" {...line} />
      <path d="M-7-51L8-42 24-30M-30-53L-8-38 24-28" {...line} />
      <path d="M26-38V-20" {...line} />
      <ellipse cx="40" cy="-16" rx="26" ry="6" /><ellipse cx="40" cy="-6" rx="30" ry="6" />
      {[[66, -4], [73, -1], [8, -2], [79, -5], [70, -9]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="1.6" />)}
    </g>
  );
}

export function Carrying({ x }: { x: number }) {
  return (
    <Standing x={x} walking bun={false}>
      <path d="M-11-98H11L7-95H-7Z" />
      <path d="M-10-108A10 9 0 0 0 10-108L6-114H-6Z" />
      <path d="M-7-122A7 6 0 0 0 7-122L4-127H-4Z" />
      <path d="M12-75L21-92 11-105M-12-75L-20-60 -14-48" {...line} />
    </Standing>
  );
}

export function Bull({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} fill="currentColor">
      <path d="M-38-58L4-36 -38-26Z" /><path d="M38-62L-4-38 36-26Z" />
      <path d="M20-58Q28-76 36-60Z" />
      <path d="M36-60L60-62 54-46 38-48Z" />
      <path d="M50-62Q46-82 60-86M56-62Q62-76 74-76" {...line} />
      <path d="M-34-28L-38 0M-22-32L-20 0M22-32L18 0M34-28L38 0M-38-56Q-52-46-46-22" {...line} />
    </g>
  );
}

export function Palm({ x, height = 120 }: { x: number; height?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M0 0Q8-${height / 2} 0-${height}`} {...line} strokeWidth={4} />
      {[-1, 1].flatMap((side) => [-62, -34, -6, 22].map((angle) => (
        <g key={`${side}${angle}`} transform={`translate(0 -${height}) scale(${side} 1) rotate(${angle})`}>
          <path d="M0 0Q22-12 44 10Q22 2 0 0Z" fill="currentColor" />
          <path d="M10-3L9 6M17-4L17 7M24-2L25 9M31 1L33 12M38 5L41 15" {...line} strokeWidth={1.8} />
        </g>
      )))}
      {[[-5, 5], [5, 5], [0, 9]].map(([a, b]) => <circle key={a} cx={a} cy={b - height} r="4" fill="currentColor" />)}
    </g>
  );
}

export function House({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-46-52L0-92 46-52ZM-36-52V0H36V-52M-10 0V-32H10V0" {...line} />
      <path d="M-30-56L0-82M-16-56L8-77M-2-56L19-70M12-56L29-65" {...line} strokeWidth={1.8} />
      {[-28, -20, 20, 28].map((a) => <path key={a} d={`M${a}-44V-8`} {...line} strokeWidth={1.8} strokeDasharray="1 5" />)}
    </g>
  );
}

export function Jars({ x, count = 3 }: { x: number; count?: number }) {
  return (
    <g transform={`translate(${x} 0)`} fill="currentColor">
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${i * 34} 0)`}>
          <path d="M-10 0Q-18-20-7-34H7Q18-20 10 0ZM-7-37H7V-41H-7Z" />
          <circle cy="-44" r="3" />
          <path d="M-12-22L-6-16 0-22 6-16 12-22" stroke="var(--wall)" strokeWidth="2" fill="none" />
        </g>
      ))}
    </g>
  );
}

/** Rows of triangles and dots, the usual edge of a painted wall. */
export function Border({ y, width, flip }: { y: number; width: number; flip?: boolean }) {
  const steps = Array.from({ length: Math.ceil(width / 16) }, (_, i) => i * 16);
  return (
    <g transform={`translate(0 ${y})${flip ? " scale(1 -1)" : ""}`} fill="currentColor">
      <path d={`M0 0H${width}`} {...line} strokeWidth={2.5} />
      <path d={steps.map((a) => `M${a} 4H${a + 16}L${a + 8} 15Z`).join("")} />
      {steps.map((a) => <circle key={a} cx={a} cy="17" r="1.7" />)}
    </g>
  );
}

const FRIEZE = 1248; // a whole number of border triangles, so the copies join cleanly

/** A painted procession along the foot of the wall. It walks as the page scrolls. */
export function Frieze({ className = "" }: { className?: string }) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return onScroll(() => {
      if (strip.current && window.scrollY < window.innerHeight * 2) strip.current.style.transform = `translateX(${(-window.scrollY * 0.45).toFixed(1)}px)`;
    });
  }, []);
  return (
    <div aria-hidden className={`overflow-hidden ${className}`}>
      <div ref={strip} className="flex w-max will-change-transform">
        {[0, 1, 2, 3].map((copy) => (
          <svg key={copy} viewBox={`0 -150 ${FRIEZE} 172`} className="h-28 lg:h-[clamp(6.5rem,15.5svh,9.5rem)] w-auto shrink-0">
            <Palm x={50} height={104} /><House x={150} /><Pounding x={300} />
            <Carrying x={420} /><Carrying x={470} /><Carrying x={520} />
            <Palm x={610} height={100} /><Grinding x={700} /><Jars x={815} />
            <Bull x={990} /><Standing x={1085} walking bun={false}><path d="M12-75L24-64 34-70M-12-75L-22-60M34-104V-30" {...line} /></Standing>
            <Palm x={1168} height={94} />
            <Border y={3} width={FRIEZE} />
          </svg>
        ))}
      </div>
    </div>
  );
}

const ARCH = (inset: number) => {
  const r = 300 - inset;
  return `M${300 - r} 560V${300}A${r} ${r} 0 0 1 ${300 + r} 300V560`;
};

/** A painted doorway. It draws itself once when the page opens. Children sit inside it. */
export function Doorway({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const leaves = Array.from({ length: 23 }, (_, i) => Math.PI + (i / 22) * Math.PI);
  return (
    <div className={`relative aspect-[600/580] ${className}`}>
      <svg viewBox="-12 -12 624 592" aria-hidden className="absolute inset-0 w-full h-full overflow-visible">
        <path d={`${ARCH(34)}Z`} fill="#000" opacity=".16" />
        {[2, 30, 38].map((inset, i) => (
          <path key={inset} d={ARCH(inset)} pathLength={1} className="wall-draw" style={{ animationDelay: `${i * 180}ms` }} {...line} strokeWidth={i === 1 ? 2 : 4} />
        ))}
        {/* Triangles between the lines, then a string of mango leaves */}
        <g fill="currentColor" className="wall-fade">
          {Array.from({ length: 42 }, (_, i) => {
            const a = Math.PI + ((i + 0.5) / 42) * Math.PI;
            return <path key={i} d="M-8-9H8L0 9Z" transform={`translate(${n(300 + 284 * Math.cos(a))} ${n(300 + 284 * Math.sin(a))}) rotate(${n((a * 180) / Math.PI + 90)})`} />;
          })}
          {Array.from({ length: 11 }, (_, i) => 316 + i * 23).flatMap((y) => [16, 584].map((x) => <path key={`${x}${y}`} d="M-9-8H9L0 9Z" transform={`translate(${x} ${y})`} />))}
          {leaves.map((a, i) => (
            <path key={i} d="M0 0Q-8 14 0 30Q8 14 0 0Z" transform={`translate(${n(300 + 258 * Math.cos(a))} ${n(300 + 258 * Math.sin(a))})`} opacity={i % 2 ? 1 : 0.75} />
          ))}
          {[-6, 6, 18, 582, 594, 606].map((x) => <circle key={x} cx={x} cy="572" r="3" />)}
        </g>
        {/* A hanging oil lamp */}
        <g className="wall-fade" fill="currentColor">
          <path d="M300 74V164" {...line} strokeWidth={3} strokeDasharray="1 7" />
          <path d="M300 160L288 176H312ZM291 176H309L305 190H295Z" />
          <path d="M262 190H338Q330 214 300 216Q270 214 262 190ZM294 216H306L300 232Z" />
          {[268, 332].map((x) => (
            <g key={x} transform={`translate(${x} 188)`}><path className="wall-flame" d="M0 0Q-8-9 0-24Q8-9 0 0Z" fill="#F9C661" /></g>
          ))}
        </g>
      </svg>
      {children}
    </div>
  );
}

/** Where the plaster has crumbled away at the foot of the wall. */
export function BrokenEdge() {
  const points = Array.from({ length: 97 }, (_, i) => `${i * 15} ${n(9 + 4 * Math.sin(i * 1.3) + 3 * Math.sin(i * 2.9 + 1) + 2 * Math.sin(i * 0.31))}`);
  return (
    <svg viewBox="0 0 1440 20" preserveAspectRatio="none" aria-hidden className="absolute z-10 inset-x-0 -bottom-px w-full h-4 text-[#FAF9F5]">
      <path d={`M0 21L${points.join("L")}V21Z`} fill="currentColor" />
    </svg>
  );
}

/** The sun over the fields: rings, rays and dots. */
export const Sun = ({ className = "" }: { className?: string }) => (
  <svg viewBox="-100 -100 200 200" aria-hidden className={className}>
    {[20, 28, 52].map((r) => <circle key={r} r={r} {...line} strokeWidth={2.4} />)}
    <circle r="11" fill="currentColor" />
    {Array.from({ length: 28 }, (_, i) => (
      <g key={i} transform={`rotate(${n((i * 360) / 28)})`}>
        <path d="M0-32V-48" {...line} strokeWidth={2} />
        <path d="M-5-57H5L0-76Z" fill="currentColor" />
        <circle cy={i % 2 ? -84 : -90} r="2.2" fill="currentColor" />
      </g>
    ))}
  </svg>
);

const SCENES = {
  meal: (
    <>
      <Standing x={92}><path d="M12-75L30-62 46-52M-12-75L4-60 40-46" {...line} /><path d="M40-52A10 9 0 0 0 60-52Z" /></Standing>
      {[176, 232].map((x) => (
        <g key={x} transform={`translate(${x} 0)`} fill="currentColor">
          <circle cy="-60" r="7" /><path d="M0-54V-49M-11-48L-22-34 -12-18M11-48L20-34 8-20" {...line} /><path d="M-12-49H12L0-28Z" /><path d="M0-30L-14-12H14Z" />
          <path d="M-22-6Q0-16 22-6" {...line} /><ellipse cx="-24" cy="1" rx="13" ry="3.6" /><circle cx="-24" cy="-4" r="4" />
        </g>
      ))}
      <Palm x={34} height={104} />
    </>
  ),
  sun: (
    <>
      <g transform="translate(226 -98) scale(.42)">
        <circle r="26" {...line} strokeWidth={5} /><circle r="13" fill="currentColor" />
        {Array.from({ length: 18 }, (_, i) => <path key={i} d="M-8-36H8L0-62Z" fill="currentColor" transform={`rotate(${i * 20})`} />)}
      </g>
      <Grinding x={72} />
      {/* Chillies drying on a mat */}
      <path d="M168-6H286L270-34H184Z" {...line} strokeWidth={2} />
      {Array.from({ length: 21 }, (_, i) => (
        <path key={i} d="M-5 0Q0-5 6 1Q0 1-5 0Z" fill="currentColor" transform={`translate(${n(188 + (i % 7) * 13 + Math.floor(i / 7) * 2)} ${n(-28 + Math.floor(i / 7) * 8)}) rotate(${(i * 47) % 180})`} />
      ))}
    </>
  ),
  jars: (
    <>
      <path d="M78-62H222M78-62V0M222-62V0" {...line} />
      <g transform="translate(0 -64)"><Jars x={102} count={4} /></g>
      <Jars x={116} count={3} />
      <Carrying x={40} />
      <Standing x={258} flip><path d="M12-75L26-70 38-74M-12-75L-20-58 -8-46" {...line} /></Standing>
    </>
  ),
};

/** A small painted wall for a card. */
export const WallScene = ({ scene, wall, className = "" }: { scene: keyof typeof SCENES; wall: string; className?: string }) => (
  <div className={`wall h-52 ${className} rounded-xl overflow-hidden text-[#F8EBD2] flex items-end justify-center`} style={{ "--wall": wall } as React.CSSProperties}>
    <svg viewBox="0 -150 300 178" aria-hidden className="h-full w-full" preserveAspectRatio="xMidYMax meet">
      {SCENES[scene]}
      <g transform="translate(-160 0)"><Border y={6} width={624} /></g>
      <g transform="translate(0 -144)"><path d="M-160 0H460" {...line} strokeWidth={2} /><path d="M-160 6H460" {...line} strokeWidth={2.5} strokeDasharray="0.1 8" /></g>
    </svg>
  </div>
);
