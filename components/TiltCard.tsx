"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";

// A card that tilts toward the pointer in 3D, with a soft light that follows it and the content
// floating a little above the surface. Touch screens and visitors who asked for less motion get a
// plain card (the tilt only reacts to a mouse or pen).
export default function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((px - 0.5) * 14).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 12).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--glow", "1");
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--glow", "0");
  };

  const style = { "--rx": "0deg", "--ry": "0deg", "--mx": "50%", "--my": "50%", "--glow": "0" } as CSSProperties;

  return (
    <div className="[perspective:1000px]">
      <div
        ref={ref}
        onPointerMove={move}
        onPointerLeave={leave}
        style={style}
        className={`group relative h-full overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-b from-white/[0.09] to-white/[0.03] p-7 shadow-xl shadow-black/30 backdrop-blur-md transition-[transform,border-color] duration-200 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx))_rotateY(var(--ry))] hover:border-brand/60 motion-reduce:transform-none ${className}`}
      >
        {/* light that follows the pointer */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[var(--glow)] transition-opacity duration-300 [background:radial-gradient(260px_circle_at_var(--mx)_var(--my),rgba(255,90,40,0.22),transparent_70%)]"
        />
        <div className="relative [transform:translateZ(36px)]">{children}</div>
      </div>
    </div>
  );
}
