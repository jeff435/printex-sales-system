"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";

// Gives the hero depth: the stage tilts a few degrees toward the pointer while its layers
// (background, subject, foreground) slide by different amounts. It only reacts to a mouse or pen,
// and stands still for visitors who asked for less motion.
export default function ParallaxStage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--px", px.toFixed(3));
    el.style.setProperty("--py", py.toFixed(3));
  };
  const leave = () => {
    ref.current?.style.setProperty("--px", "0");
    ref.current?.style.setProperty("--py", "0");
  };

  return (
    <div onPointerMove={move} onPointerLeave={leave} className={`[perspective:1200px] ${className}`}>
      <div
        ref={ref}
        style={{ "--px": "0", "--py": "0" } as CSSProperties}
        className="relative transition-transform duration-300 ease-out [transform-style:preserve-3d] [transform:rotateY(calc(var(--px)*8deg))_rotateX(calc(var(--py)*-6deg))] motion-reduce:transform-none"
      >
        {/* back layer: drifts the opposite way, so the subject seems to float in front of it */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-6 [transform:translate3d(calc(var(--px)*-26px),calc(var(--py)*-20px),-60px)] [background:radial-gradient(60%_60%_at_50%_45%,rgba(255,77,26,0.26),rgba(255,77,26,0.12)_45%,rgba(255,77,26,0.03)_75%,transparent)]"
        />
        <div className="relative [transform:translateZ(30px)]">{children}</div>
      </div>
    </div>
  );
}
