import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, PackageCheck, Search } from "lucide-react";
import { SITE } from "@/lib/site";
import { MACHINES } from "@/lib/machines";
import EnquiryButtons from "@/components/EnquiryButtons";
import Reveal from "@/components/Reveal";
import ExplodeStory from "@/components/three/ExplodeStory";

export const metadata: Metadata = {
  title: "About us — what we do",
  description: `${SITE.legalName} supplies printing press spare parts from Nairobi, Kenya — grippers, bearings, gears, rollers, valves and more — and helps you identify the right part.`,
  alternates: { canonical: "/about" },
};

const WHAT_WE_DO = [
  {
    icon: PackageCheck,
    title: "We supply press spare parts",
    text: "Grippers, bearings, gears, rollers, springs, valves and many more parts that keep a sheetfed offset press running, held in stock in Nairobi.",
  },
  {
    icon: Search,
    title: "We find the part you need",
    text: "Not on the shelf? Tell us the machine and the part number and we will check, and source it for you where we can.",
  },
  {
    icon: Camera,
    title: "We help you identify it",
    text: "Do not know the part number? Send a photo of the old part and any numbers printed on it, and we will help you match it.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="drift pointer-events-none absolute -left-20 top-0 h-80 w-80 rounded-full bg-brand/25 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">About {SITE.name}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            We keep printing presses <span className="text-brand">turning.</span>
          </h1>
          <p className="prose-lines mt-5 text-lg text-white/75">
            {SITE.legalName} supplies spare parts for printing presses from {SITE.address.city}, {SITE.address.country}. When a
            press stops, every hour costs the print shop money, so the right part, quickly, is the whole job.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="what-heading">
        <Reveal>
          <h2 id="what-heading" className="text-3xl font-extrabold tracking-tight sm:text-4xl">What we actually do</h2>
        </Reveal>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {WHAT_WE_DO.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 100} className="h-full">
                <div className="h-full rounded-3xl border border-line p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-lg hover:shadow-brand/10">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
                    <Icon size={24} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-1.5 text-muted">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <Reveal>
          <p className="prose-lines mt-8 text-lg text-muted">
            Every part on this website comes straight from our own stock records, so the part numbers and availability you see are
            the ones we work with.
          </p>
        </Reveal>
      </section>

      {/* The machine comes apart as you scroll. */}
      <ExplodeStory />

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="machines-heading">
        <Reveal>
          <h2 id="machines-heading" className="text-3xl font-extrabold tracking-tight sm:text-4xl">Presses we supply parts for</h2>
        </Reveal>
        <ul className="mt-6 flex flex-wrap gap-3">
          {MACHINES.map((m) => (
            <li key={m.slug}>
              <Link
                href={`/machines/${m.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-semibold transition hover:border-brand hover:text-brand"
              >
                {m.full} <ArrowRight size={16} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <Reveal>
          <div className="rounded-[2rem] bg-soft p-8 sm:p-10">
            <h2 className="text-2xl font-bold tracking-tight">Need a part?</h2>
            <p className="prose-lines mt-2 text-muted">Send us the machine and the part number, or a photo.</p>
            <div className="mt-5">
              <EnquiryButtons />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
