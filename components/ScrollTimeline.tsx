"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

export interface TimelineStep {
  title: string;
  text: string;
  icon: ReactNode;
}

// A vertical timeline whose orange line fills as you scroll down it, lighting each step on the way.
// Without JavaScript every step is shown lit.
export default function ScrollTimeline({ steps }: { steps: TimelineStep[] }) {
  const box = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(1); // 0..1; starts full so no-JS shows everything

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const update = () => {
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const mid = window.innerHeight * 0.6;
      setProgress(Math.min(1, Math.max(0, (mid - r.top) / r.height)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <ol ref={box} className="relative space-y-10 pl-14 sm:pl-20">
      <span className="absolute bottom-2 left-[1.35rem] top-2 w-0.5 bg-white/15 sm:left-[1.85rem]" aria-hidden />
      <span
        className="absolute left-[1.35rem] top-2 w-0.5 bg-gradient-to-b from-amber to-brand sm:left-[1.85rem]"
        style={{ height: `calc((100% - 1rem) * ${progress})` }}
        aria-hidden
      />
      {steps.map((s, i) => {
        const lit = progress >= (i + 0.35) / steps.length;
        return (
          <li key={s.title} className="relative">
            <span
              className={`absolute -left-14 top-0 flex h-11 w-11 items-center justify-center rounded-2xl border transition duration-500 sm:-left-20 sm:h-14 sm:w-14 ${
                lit ? "border-brand bg-brand text-white shadow-lg shadow-brand/40" : "border-white/15 bg-panel text-white/50"
              }`}
              aria-hidden
            >
              {s.icon}
            </span>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Step {i + 1}</p>
            <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">{s.title}</h3>
            <p className="prose-lines mt-1.5 text-white/65">{s.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
