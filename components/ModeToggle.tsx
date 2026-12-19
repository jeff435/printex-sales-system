"use client";

import { useEffect, useState } from "react";
import { Bike, Check, Store } from "lucide-react";

export const MODE_KEY = "printex-mode-v1";
export type Mode = "bike" | "pickup";

/** The way this visitor last chose to receive parts (used to pre-select it in the basket). */
export function savedMode(): Mode {
  try {
    return window.localStorage.getItem(MODE_KEY) === "bike" ? "bike" : "pickup";
  } catch {
    return "pickup";
  }
}

// The two big tiles at the top of the home page: "Sent by bike" or "Pick up". The choice is remembered
// and the basket starts with it selected.
export default function ModeToggle() {
  const [mode, setMode] = useState<Mode>("pickup");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MODE_KEY);
      if (saved === "bike" || saved === "pickup") setMode(saved);
    } catch {
      // storage blocked: keep the default
    }
  }, []);

  const choose = (m: Mode) => {
    setMode(m);
    try {
      window.localStorage.setItem(MODE_KEY, m);
    } catch {
      // not remembered, still works for this visit
    }
  };

  const tiles = [
    { value: "bike" as const, label: "Sent by bike", hint: "We bring it to you", icon: Bike },
    { value: "pickup" as const, label: "Pick up", hint: "You collect it", icon: Store },
  ];

  return (
    <div role="radiogroup" aria-label="How do you want your parts?" className="grid grid-cols-2 gap-3">
      {tiles.map(({ value, label, hint, icon: Icon }) => {
        const on = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => choose(value)}
            className={`relative flex flex-col items-center justify-center gap-1.5 rounded-3xl px-3 py-5 text-center transition ${
              on ? "bg-brand text-white shadow-lg shadow-brand/30" : "bg-soft text-ink hover:bg-line"
            }`}
          >
            {on && (
              <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white text-brand">
                <Check size={14} aria-hidden />
              </span>
            )}
            <Icon size={34} aria-hidden />
            <span className="text-base font-bold">{label}</span>
            <span className={`text-sm ${on ? "text-white/90" : "text-muted"}`}>{hint}</span>
          </button>
        );
      })}
    </div>
  );
}
