"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import PressCanvas from "@/components/three/PressCanvas";

const HEADER_PX = 76; // space taken by the floating site header (see components/Header.tsx)

// What each group of parts does on a sheetfed offset press — general press knowledge, not a claim
// about any particular machine. The order matches the order the model comes apart as you scroll.
const STEPS = [
  {
    title: "The drive gears",
    text: "They lock every cylinder to the same turn of the press. A worn tooth or a loose key shows up as print that drifts out of register.",
    q: "gear",
    cta: "See gears",
  },
  {
    title: "Side frames and bearings",
    text: "The cast frames hold the bearings the cylinder journals turn in. When a bearing wears, the cylinder wanders and the print goes soft.",
    q: "bearing",
    cta: "See bearings",
  },
  {
    title: "Bearer rings",
    text: "Hardened rings at each end of a cylinder. They run against each other and keep the cylinders the right distance apart.",
    q: "ring",
    cta: "See rings",
  },
  {
    title: "Cylinders and grippers",
    text: "The plate, blanket and impression cylinders pass the image to the sheet. The grippers clamp the paper edge and carry it through, thousands of times an hour.",
    q: "gripper",
    cta: "See grippers",
  },
] as const;

export default function ExplodeStory() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight + HEADER_PX;
      const p = travel > 0 ? Math.min(1, Math.max(0, -(rect.top - HEADER_PX) / travel)) : 0;
      progress.current = p;
      setStep(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const current = STEPS[step];

  return (
    <section ref={section} className="relative h-[420vh] bg-night text-white" aria-labelledby="story-heading">
      <div className="sticky top-[76px] h-[calc(100vh-76px)] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,rgba(255,61,0,0.2),transparent_62%)]" />
        <div className="blueprint pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_60%_50%,#000_10%,transparent_70%)]" />

        {/* The machine fills the whole stage; the words sit on top in a glass card. */}
        <PressCanvas
          mode="explode"
          progress={progress}
          className="absolute inset-0"
          label="A 3D model of a printing unit that comes apart as you scroll"
        />

        <div className="pointer-events-none relative mx-auto flex h-full max-w-6xl items-end px-4 pb-6 lg:items-center lg:pb-0">
          <div className="pointer-events-auto w-full max-w-md rounded-3xl border border-white/15 bg-black/45 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <h2 id="story-heading" className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
              Inside the press
            </h2>
            <div className="mt-3" aria-live="polite">
              <p className="text-xs font-semibold text-white/55">
                Step {step + 1} of {STEPS.length}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{current.title}</h3>
              <p className="mt-2 text-white/75">{current.text}</p>
              <Link
                href={`/parts?q=${current.q}`}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-white transition hover:bg-brand-dark"
              >
                {current.cta} <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <ol className="mt-5 flex gap-2" aria-label="Progress">
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-brand" : "bg-white/20"}`}
                  aria-current={i === step ? "step" : undefined}
                />
              ))}
            </ol>
            <p className="mt-3 text-xs text-white/45">Keep scrolling: the machine comes apart piece by piece.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
