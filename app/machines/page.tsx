import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BRANDS, FORMAT_LANES, MACHINES } from "@/lib/machines";
import { SITE } from "@/lib/site";
import Reveal from "@/components/Reveal";
import EnquiryButtons from "@/components/EnquiryButtons";

export const metadata: Metadata = {
  title: "Machines we supply parts for — Heidelberg, Polar, Komori and more",
  description: `Spare parts for Heidelberg Speedmaster SM 52, SM 74, CD 74, XL 75, SM 102, GTO and Printmaster presses, Polar cutters, Stahlfolder folders and other makers, from ${SITE.name} in Nairobi.`,
  alternates: { canonical: "/machines" },
};

export default function MachinesPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-night pb-24 pt-36 text-white">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_50%_20%,#000_20%,transparent_80%)]" />
        <div className="drift pointer-events-none absolute -left-20 top-20 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Machines</p>
          <h1 className="mt-3 max-w-4xl text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-8xl">
            Every press we <span className="serif ember-text text-[1.1em] font-normal">keep running.</span>
          </h1>
          <p className="prose-lines mt-6 text-lg text-white/70">
            {MACHINES.length} machines and counting, from compact GTOs to full-size 102 Speedmasters, plus cutters and folders.
            Pick yours to see the parts that wear on it.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Jump to a format">
            {FORMAT_LANES.map((lane) => (
              <li key={lane.id}>
                <a href={`#lane-${lane.id}`} className="inline-block rounded-full border border-white/20 px-4 py-2 text-sm font-semibold transition hover:border-brand hover:bg-brand">
                  {lane.label.split(" · ")[0]}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="heat absolute inset-x-0 bottom-0 h-24" aria-hidden />
      </section>

      <div className="bg-night pb-24 text-white">
        {FORMAT_LANES.map((lane) => {
          const machines = MACHINES.filter((m) => m.formatClass === lane.id);
          if (machines.length === 0) return null;
          return (
            <section key={lane.id} id={`lane-${lane.id}`} className="scroll-mt-24 border-t border-white/10 py-14" aria-labelledby={`h-${lane.id}`}>
              <div className="mx-auto max-w-6xl px-4">
                <Reveal className="flex flex-wrap items-end justify-between gap-3">
                  <h2 id={`h-${lane.id}`} className="text-3xl font-extrabold tracking-tight sm:text-4xl">{lane.label}</h2>
                  <p className="text-white/55">{lane.note}</p>
                </Reveal>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {machines.map((m, i) => (
                    <li key={m.slug}>
                      <Reveal delay={(i % 3) * 70} className="h-full">
                        <Link
                          href={`/machines/${m.slug}`}
                          className="group relative flex h-full min-h-56 flex-col overflow-hidden rounded-3xl border border-white/10 bg-panel p-6 transition duration-300 hover:-translate-y-1.5 hover:border-brand/70"
                        >
                          <span className="pointer-events-none absolute -right-3 -top-6 text-[8rem] font-black leading-none text-white/[0.05] transition group-hover:text-brand/25">
                            {m.name.split(" ").pop()}
                          </span>
                          <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{m.brand}</span>
                          <span className="mt-1 text-3xl font-extrabold tracking-tight">{m.name}</span>
                          <span className="mt-1 text-sm font-semibold text-amber">{m.kind}</span>
                          <span className="mt-3 text-sm text-white/65">{m.blurb}</span>
                          <span className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm font-bold">
                            <span className="text-white/45">{m.format}</span>
                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 transition group-hover:rotate-45 group-hover:border-brand group-hover:bg-brand">
                              <ArrowUpRight size={18} aria-hidden />
                            </span>
                          </span>
                        </Link>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}

        <section className="border-t border-white/10 pt-14">
          <div className="mx-auto max-w-6xl px-4">
            <div className="relative overflow-hidden rounded-3xl bg-panel p-8 sm:p-12">
              <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-brand/30 blur-3xl" />
              <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
                Your machine is not <span className="serif text-[1.1em] font-normal text-amber">listed?</span>
              </h2>
              <p className="prose-lines relative mt-3 text-white/70">
                The list covers {BRANDS.length} makers and grows as we supply more. Tell us the make, model and part number and we
                will check whether we can source it.
              </p>
              <div className="relative mt-6"><EnquiryButtons /></div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
