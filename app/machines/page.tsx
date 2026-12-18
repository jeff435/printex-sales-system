import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MACHINES } from "@/lib/machines";
import { SITE } from "@/lib/site";
import Reveal from "@/components/Reveal";
import EnquiryButtons from "@/components/EnquiryButtons";

export const metadata: Metadata = {
  title: "Spare parts by machine — Speedmaster SM 74, CD 74, SM 52",
  description: `${SITE.name} supplies spare parts for Heidelberg Speedmaster SM 74, CD 74 and SM 52 presses from Nairobi, Kenya. Choose your machine, then find the part.`,
  alternates: { canonical: "/machines" },
};

export default function MachinesPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="drift pointer-events-none absolute -left-16 top-0 h-80 w-80 rounded-full bg-brand/25 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Parts by machine</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Which press do you <span className="text-brand">run?</span>
          </h1>
          <p className="prose-lines mt-4 text-lg text-white/75">
            Pick your machine to see the part families we supply for it, then search the catalogue or ask us for a quote.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <ul className="grid gap-5 md:grid-cols-3">
          {MACHINES.map((m, i) => (
            <li key={m.slug}>
              <Reveal delay={i * 90} className="h-full">
                <Link
                  href={`/machines/${m.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-7 transition duration-300 hover:-translate-y-1.5 hover:border-brand/50 hover:shadow-xl hover:shadow-brand/10"
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Speedmaster</span>
                  <span className="mt-1 text-5xl font-extrabold tracking-tight">{m.name}</span>
                  <span className="mt-3 text-muted">{m.blurb}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold text-brand">
                    See parts for the {m.name} <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal>
          <div className="mt-12 rounded-[2rem] bg-soft p-8 sm:p-10">
            <h2 className="text-2xl font-bold tracking-tight">Run a different machine?</h2>
            <p className="prose-lines mt-2 text-muted">
              Tell us the make and model and the part you need. We supply parts for other presses too.
            </p>
            <div className="mt-5">
              <EnquiryButtons partName="a part for another press" size="small" />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
