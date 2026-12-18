import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { MACHINES, PART_FAMILIES, machineBySlug } from "@/lib/machines";
import { SITE, SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/format";
import Reveal from "@/components/Reveal";
import EnquiryButtons from "@/components/EnquiryButtons";
import InstantSearch from "@/components/InstantSearch";

type Props = { params: Promise<{ slug: string }> };

// The machine list is fixed, so these pages are built once, ahead of time.
export function generateStaticParams() {
  return MACHINES.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const machine = machineBySlug(slug);
  if (!machine) return { title: "Machine not found", robots: { index: false } };
  return {
    title: `${machine.full} spare parts in Nairobi, Kenya`,
    description: `Spare parts for the ${machine.full}: grippers, bearings, gears, rollers, springs and more. Search by part number and request a quote from ${SITE.name}, Nairobi.`,
    alternates: { canonical: `/machines/${machine.slug}` },
  };
}

export default async function MachinePage({ params }: Props) {
  const { slug } = await params;
  const machine = machineBySlug(slug);
  if (!machine) notFound();

  const others = MACHINES.filter((m) => m.slug !== machine.slug);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Machines", item: `${SITE_URL}/machines` },
      { "@type": "ListItem", position: 3, name: machine.full, item: `${SITE_URL}/machines/${machine.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />

      <section className="relative overflow-hidden bg-ink text-white">
        <div className="drift pointer-events-none absolute -right-16 -top-16 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
        <span className="pointer-events-none absolute -bottom-10 right-2 select-none text-[11rem] font-black leading-none text-white/[0.05] sm:text-[18rem]" aria-hidden>
          {machine.name.split(" ")[1]}
        </span>
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-white/60">
            <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span>{" "}
            <Link href="/machines" className="hover:text-brand">Machines</Link> <span aria-hidden>/</span> <span>{machine.name}</span>
          </nav>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            {machine.full} <span className="text-brand">spare parts</span>
          </h1>
          <p className="prose-lines mt-4 text-lg text-white/75">
            {machine.blurb} We supply the parts that wear or need replacing, from {SITE.address.city}, {SITE.address.country}.
          </p>
          <div className="mt-7 max-w-xl rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
            <InstantSearch tone="dark" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="families-heading">
        <Reveal>
          <h2 id="families-heading" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Parts for the {machine.name}
          </h2>
          <p className="prose-lines mt-3 text-lg text-muted">
            These are the part families that wear on a sheetfed offset press. Choose one to see what we hold.
          </p>
        </Reveal>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PART_FAMILIES.map((f, i) => (
            <li key={f.q}>
              <Reveal delay={(i % 3) * 80} className="h-full">
                <Link
                  href={`/parts?q=${f.q}`}
                  className="group flex h-full flex-col rounded-2xl border border-line p-5 transition duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-lg hover:shadow-brand/10"
                >
                  <span className="text-lg font-bold">{f.label}</span>
                  <span className="mt-1 text-sm text-muted">{f.note}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-brand">
                    Browse <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-6">
        <Reveal>
          <div className="rounded-[2rem] bg-ink p-8 text-white sm:p-12">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Not sure a part fits your {machine.name}?</h2>
            <p className="prose-lines mt-3 text-white/75">
              Send us the part number, or a photo of the old part, and the machine it came from. We confirm the fit before you
              order.
            </p>
            <div className="mt-6">
              <EnquiryButtons partName={`a part for the ${machine.full}`} />
            </div>
          </div>
        </Reveal>
        <p className="mt-6 text-xs text-muted">
          {machine.format && <>{machine.name}: {machine.format}. </>}
          Heidelberg and Speedmaster are trademarks of their respective owners; the name is used only to show which press a part
          is for.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="other-heading">
        <h2 id="other-heading" className="text-xl font-bold">Other machines</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {others.map((m) => (
            <li key={m.slug}>
              <Link href={`/machines/${m.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-semibold transition hover:border-brand hover:text-brand">
                {m.full} <ArrowRight size={16} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
