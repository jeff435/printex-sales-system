"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import PressCanvas from "@/components/three/PressCanvas";

const HEADER_PX = 61; // height of the sticky site header (see components/Header.tsx)

// What each part of a sheetfed offset press does — general press knowledge, not a claim about any
// particular machine. Each step links to the matching parts in the catalogue.
const STEPS = [
  {
    kicker: "Step 1",
    title: "The plate cylinder",
    text: "Carries the printing plate with your image on it. Its bearings and gears have to be exact, or the print drifts out of register.",
    q: "bearing",
    cta: "See bearings",
  },
  {
    kicker: "Step 2",
    title: "The blanket cylinder",
    text: "Takes the inked image from the plate and passes it on to the sheet. Springs, screws and rollers set the pressure it works at.",
    q: "spring",
    cta: "See springs & screws",
  },
  {
    kicker: "Step 3",
    title: "The impression cylinder",
    text: "Holds the sheet against the blanket. Its grippers clamp the paper edge and carry it through the press, thousands of times an hour.",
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
      const header = window.innerWidth >= 640 ? HEADER_PX : 0; // the header is sticky from tablet width up
      const travel = rect.height - window.innerHeight + header;
      const p = travel > 0 ? Math.min(1, Math.max(0, -(rect.top - header) / travel)) : 0;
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
    <section ref={section} className="relative h-[260vh] bg-ink text-white" aria-labelledby="story-heading">
      <div className="sticky top-0 h-screen overflow-hidden sm:top-[61px] sm:h-[calc(100vh-61px)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(255,61,0,0.22),transparent_60%)]" />

        <div className="mx-auto grid h-full max-w-6xl grid-rows-[1fr_auto] px-4 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-1">
          <div className="order-2 flex flex-col justify-center pb-8 lg:order-1 lg:pb-0">
            <h2 id="story-heading" className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">
              How a press works
            </h2>
            <div className="mt-4" aria-live="polite">
              <p className="text-sm font-semibold text-white/60">{current.kicker} of 3</p>
              <h3 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{current.title}</h3>
              <p className="mt-3 max-w-md text-lg text-white/75">{current.text}</p>
              <Link
                href={`/parts?q=${current.q}`}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-white transition hover:bg-brand-dark"
              >
                {current.cta} <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <ol className="mt-8 flex gap-2" aria-label="Progress">
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className={`h-1.5 w-12 rounded-full transition-colors ${i <= step ? "bg-brand" : "bg-white/20"}`}
                  aria-current={i === step ? "step" : undefined}
                />
              ))}
            </ol>
            <p className="mt-6 text-xs text-white/45">Keep scrolling: the machine comes apart so you can see each part.</p>
          </div>

          <PressCanvas
            mode="explode"
            progress={progress}
            className="relative order-1 min-h-0 lg:order-2"
            label="A 3D model of a printing unit that comes apart as you scroll"
          />
        </div>
      </div>
    </section>
  );
}
