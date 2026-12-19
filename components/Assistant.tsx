"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, MessageCircle, Plus, Send, Sparkles, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { SITE } from "@/lib/site";
import type { AssistPart, AssistReply } from "@/lib/assistant";
import type { OrderReceiptData } from "@/lib/inventory";

interface Msg {
  from: "me" | "bot";
  text: string;
  parts?: AssistPart[];
  contact?: boolean;
}

const STOCK: Record<AssistPart["availability"], string> = {
  in_stock: "In stock",
  limited: "In stock, limited",
  on_request: "Not in stock, we can source it",
};

const HELLO: Msg = {
  from: "bot",
  text: "Hi, I am the Printex parts assistant. Ask me to find a part, what it does, whether it is in stock, or where your order is.",
};

const SUGGESTIONS = ["Is a gripper in stock?", "What does a bearing do?", "Track my order"];

/** The most recent order placed from this browser, so “track my order” needs no typing. */
function lastOrder(): { reference: string; phone: string } | null {
  try {
    let best: OrderReceiptData | null = null;
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith("printex-order-")) continue;
      const data = JSON.parse(window.localStorage.getItem(key) ?? "null") as OrderReceiptData | null;
      if (data?.reference && data.phone && (!best || data.created_at > best.created_at)) best = data;
    }
    return best ? { reference: best.reference, phone: best.phone } : null;
  } catch {
    return null;
  }
}

function PartRow({ part }: { part: AssistPart }) {
  const { add, has, ready } = useCart();
  const inBasket = ready && has(part.slug);
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-2.5">
      {part.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={part.thumbnail} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1" loading="lazy" />
      ) : (
        <span className="h-12 w-12 shrink-0 rounded-xl bg-white/10" aria-hidden />
      )}
      <span className="min-w-0 flex-1">
        <Link href={`/parts/${part.slug}`} className="line-clamp-2 text-sm font-bold leading-snug hover:text-brand">
          {part.name}
        </Link>
        <span className="mt-0.5 block text-xs text-white/55">
          {part.part_number ? `${part.part_number} · ` : ""}
          {STOCK[part.availability]}
        </span>
      </span>
      <button
        type="button"
        onClick={() => add({ slug: part.slug, name: part.name, part_number: part.part_number, thumbnail: part.thumbnail })}
        aria-label={inBasket ? `Add another ${part.name} to basket` : `Add ${part.name} to basket`}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition hover:bg-brand-dark"
      >
        {inBasket ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
      </button>
    </li>
  );
}

// The parts assistant: a chat window for finding parts, what they do, stock, and order tracking.
export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Msg[]>([HELLO]);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = async (raw: string) => {
    const message = raw.trim();
    if (!message || busy) return;
    setDraft("");
    setMessages((m) => [...m, { from: "me", text: message }]);
    setBusy(true);
    try {
      const res = await fetch("/api/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, last: lastOrder() }),
      });
      const data = (await res.json()) as AssistReply;
      setMessages((m) => [...m, { from: "bot", text: data.reply, parts: data.parts, contact: data.contact }]);
    } catch {
      setMessages((m) => [...m, { from: "bot", text: "I could not reach the parts system just now. Please try again in a moment.", contact: true }]);
    } finally {
      setBusy(false);
    }
  };

  const contactHref = SITE.whatsapp
    ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello Printex, I need help finding a part.")}`
    : "/contact";

  return (
    <div className="print:hidden">
      {open && (
        <section
          aria-label="Printex parts assistant"
          className="fixed inset-x-3 bottom-[9.5rem] md:bottom-[5.5rem] z-50 flex max-h-[min(34rem,calc(100svh-11.5rem))] md:max-h-[min(34rem,calc(100svh-7.5rem))] flex-col overflow-hidden rounded-3xl bg-night/95 text-white shadow-2xl shadow-black/50 backdrop-blur-2xl sm:inset-x-auto sm:right-4 sm:w-[24rem]"
        >
          <header className="flex items-center justify-between gap-3 px-5 py-4">
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand" aria-hidden>
                <Sparkles size={18} />
              </span>
              <span>
                <span className="block text-sm font-bold leading-tight">Printex assistant</span>
                <span className="block text-xs text-white/55">Parts, stock and order tracking</span>
              </span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-xl p-2 text-white/70 transition hover:bg-white/10 hover:text-white">
              <X size={18} aria-hidden />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-3" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "me" ? "flex justify-end" : ""}>
                <div className={m.from === "me" ? "max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-sm" : "max-w-full"}>
                  {m.from === "me" ? (
                    m.text
                  ) : (
                    <>
                      <p className="rounded-2xl rounded-bl-md bg-white/[0.08] px-4 py-3 text-sm leading-relaxed">{m.text}</p>
                      {m.parts && m.parts.length > 0 && (
                        <ul className="mt-2 space-y-2">
                          {m.parts.map((p) => (
                            <PartRow key={p.slug} part={p} />
                          ))}
                        </ul>
                      )}
                      {m.contact && (
                        <a
                          href={contactHref}
                          {...(SITE.whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="mt-2 inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold transition hover:bg-brand"
                        >
                          <MessageCircle size={16} aria-hidden /> {SITE.whatsapp ? "Message our team" : "Contact our team"}
                        </a>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <p className="inline-flex gap-1 rounded-2xl rounded-bl-md bg-white/[0.08] px-4 py-3" aria-label="Looking that up">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </p>
            )}
            <div ref={end} />
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => ask(s)} className="whitespace-nowrap rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold transition hover:bg-brand">
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(draft);
            }}
            className="flex items-center gap-2 bg-white/[0.04] p-3"
          >
            <label htmlFor="assistant-input" className="sr-only">Ask about a part or an order</label>
            <input
              id="assistant-input"
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={300}
              placeholder="A part name, part number or order reference"
              className="min-w-0 flex-1 rounded-xl bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/40"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="Send"
              title={!draft.trim() ? "Type a question first" : undefined}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition hover:bg-brand-dark disabled:opacity-40"
            >
              <Send size={18} aria-hidden />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close the parts assistant" : "Open the parts assistant"}
        className="fixed bottom-24 right-4 z-50 md:bottom-4 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-brand px-5 py-3.5 text-base font-bold text-white shadow-xl shadow-brand/40 transition hover:bg-brand-dark"
      >
        {open ? <X size={20} aria-hidden /> : <Sparkles size={20} aria-hidden />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask us"}</span>
      </button>
    </div>
  );
}
