"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface Banner {
  key: string;
  href: string;
  kicker?: string;
  title: string;
  text?: string;
  cta: string;
  tone: "orange" | "navy" | "teal" | "gold";
}

const TONES: Record<Banner["tone"], string> = {
  orange: "bg-gradient-to-br from-[#ff9d33] to-[#f0610f] text-white",
  navy: "bg-gradient-to-br from-[#25306b] to-[#121a45] text-white",
  teal: "bg-gradient-to-br from-[#26d0b2] to-[#12997f] text-white",
  gold: "bg-gradient-to-br from-[#ffd447] to-[#f7b500] text-[#1b1f5c]",
};

// The big swipeable banners on the home page, with dots underneath. It moves on by itself every
// 5 seconds, pauses while a finger or mouse is on it, and never moves if the visitor prefers less motion.
export default function HomeBanners({ banners }: { banners: Banner[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const paused = useRef(false);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const child = el.children[i] as HTMLElement | undefined;
    if (child) el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const w = el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth + 12 : el.clientWidth;
      setAt(Math.max(0, Math.min(banners.length - 1, Math.round(el.scrollLeft / w))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (paused.current) return;
      setAt((cur) => {
        const next = (cur + 1) % banners.length;
        go(next);
        return next;
      });
    }, 5000);
    return () => window.clearInterval(id);
  }, [banners.length]);

  return (
    <div
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
      onTouchStart={() => (paused.current = true)}
      onTouchEnd={() => window.setTimeout(() => (paused.current = false), 4000)}
    >
      <ul ref={track} className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth" aria-label="Offers and news">
        {banners.map((b) => (
          <li key={b.key} className="w-full shrink-0 snap-center">
            <Link href={b.href} className={`relative flex min-h-48 flex-col justify-center overflow-hidden rounded-[1.75rem] p-6 sm:min-h-60 sm:p-9 ${TONES[b.tone]}`}>
              <span className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" aria-hidden />
              <span className="pointer-events-none absolute -bottom-14 right-16 h-40 w-40 rounded-full bg-white/10" aria-hidden />
              {b.kicker && <span className="relative mb-2 inline-block w-fit rounded-full bg-white/20 px-3 py-1 text-sm font-bold">{b.kicker}</span>}
              <span className="relative max-w-md text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{b.title}</span>
              {b.text && <span className="relative mt-2 max-w-md text-base opacity-90">{b.text}</span>}
              <span className="relative mt-4 inline-flex w-fit items-center rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-ink">{b.cta}</span>
            </Link>
          </li>
        ))}
      </ul>
      {banners.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5" role="tablist" aria-label="Choose a banner">
          {banners.map((b, i) => (
            <button
              key={b.key}
              type="button"
              role="tab"
              aria-selected={i === at}
              aria-label={`Banner ${i + 1}`}
              onClick={() => {
                setAt(i);
                go(i);
              }}
              className={`h-2 rounded-full transition-all ${i === at ? "w-7 bg-brand" : "w-2 bg-ink/20"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
