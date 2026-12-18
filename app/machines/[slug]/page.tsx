import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { MACHINES, PART_FAMILIES, TERM_LABEL, machineBySlug } from "@/lib/machines";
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
    description: `Spare parts for the ${machine.full}. Search by part number, see photos and descriptions, and send us your order from ${SITE.name}, Nairobi.`,
    alternates: { canonical: `/machines/${machine.slug}` },
  };
}

export default async function MachinePage({ params }: Props) {
  const { slug } = await params;
  const machine = machineBySlug(slug);
  if (!machine) notFound();

  // Same-format machines first, then the rest.
  const others = [
    ...MACHINES.filter((m) => m.slug !== machine.slug && m.formatClass === machine.formatClass),
    ...MACHINES.filter((m) => m.slug !== machine.slug && m.formatClass !== machine.formatClass),
  ].slice(0, 10);

  const families = machine.searchTerms.map((q) => ({
    q,
    label: TERM_LABEL[q] ?? q,
    note: PART_FAMILIES.find((f) => f.q === q)?.note ?? "Browse the parts we hold for this kind of machine.",
  }));

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Machines", item: `${SITE_URL}/machines` },
      { "@type": "ListItem", position: 3, name: machine.full, item: `${SITE_URL}/machines/${machine.slug}` },
    ],
  };

  const specs: [string, string][] = [
    ["Maker", machine.brand],
    ["Type", machine.kind],
    ...(machine.format ? ([["Format", machine.format]] as [string, string][]) : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />

      <section className="relative overflow-hidden bg-night pb-24 pt-36 text-white">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_70%_30%,#000_15%,transparent_75%)]" />
        <div className="drift pointer-events-none absolute -right-16 -top-16 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
        <span className="pointer-events-none absolute -bottom-8 right-2 select-none text-[11rem] font-black leading-none text-white/[0.06] sm:text-[20rem]" aria-hidden>
          {machine.name.split(" ").pop()}
        </span>
        <div className="relative mx-auto max-w-6xl px-4">
          <nav aria-label="Breadcrumb" className="text-sm text-white/55">
            <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span>{" "}
            <Link href="/machines" className="hover:text-brand">Machines</Link> <span aria-hidden>/</span>{" "}
            <span className="text-white/80">{machine.name}</span>
          </nav>
          <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-brand">{machine.brand}</p>
          <h1 className="mt-2 max-w-4xl text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-8xl">
            {machine.name} <span className="serif ember-text text-[1.05em] font-normal">spare parts.</span>
          </h1>
          <p className="prose-lines mt-5 text-lg text-white/75">
            {machine.blurb} We supply parts from {SITE.address.city}, {SITE.address.country}.
          </p>
          <dl className="mt-7 flex flex-wrap gap-3">
            {specs.map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 backdrop-blur">
                <dt className="text-xs font-bold uppercase tracking-wider text-white/50">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 max-w-xl rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
            <InstantSearch tone="dark" />
          </div>
        </div>
        <div className="heat absolute inset-x-0 bottom-0 h-20" aria-hidden />
      </section>

      <div className="bg-cream pb-24 pt-16">
        <section className="mx-auto max-w-6xl px-4" aria-labelledby="families-heading">
          <Reveal>
            <h2 id="families-heading" className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Parts that wear on the <span className="serif text-[1.1em] font-normal text-brand">{machine.name}</span>
            </h2>
            <p className="prose-lines mt-3 text-lg text-muted">
              These are the part families that wear on this kind of machine. Choose one to see what we hold.
            </p>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {families.map((f, i) => (
              <li key={f.q}>
                <Reveal delay={(i % 3) * 80} className="h-full">
                  <Link
                    href={`/parts?q=${encodeURIComponent(f.q)}`}
                    className="group flex h-full flex-col rounded-3xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-xl hover:shadow-brand/10"
                  >
                    <span className="serif text-4xl text-ink/20 transition group-hover:text-brand">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mt-2 text-xl font-extrabold">{f.label}</span>
                    <span className="mt-1 text-sm text-muted">{f.note}</span>
                    <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-bold text-brand">
                      Browse <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden />
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto mt-16 max-w-6xl px-4">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-night p-8 text-white sm:p-12">
              <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-brand/30 blur-3xl" />
              <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
                Not sure a part fits your <span className="serif text-[1.1em] font-normal text-amber">{machine.name}?</span>
              </h2>
              <p className="prose-lines relative mt-3 text-white/75">
                Send us the part number, or a photo of the old part and the machine it came from. We confirm the fit before you order.
              </p>
              <div className="relative mt-6">
                <EnquiryButtons partName={`a part for the ${machine.full}`} />
              </div>
            </div>
          </Reveal>
          <p className="mt-6 text-xs text-muted">
            Machine names are trademarks of their respective owners and are used only to show which press a part is for.
          </p>
        </section>

        <section className="mx-auto mt-12 max-w-6xl px-4" aria-labelledby="other-heading">
          <h2 id="other-heading" className="text-xl font-extrabold">Other machines</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {others.map((m) => (
              <li key={m.slug}>
                <Link href={`/machines/${m.slug}`} className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-2.5 font-semibold transition hover:border-brand hover:text-brand">
                  {m.full} <ArrowRight size={16} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
