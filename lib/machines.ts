// The presses and finishing machines Printex supplies parts for.
//
// Accuracy rule: a sheet size or format class is written ONLY where a manufacturer's own data
// sheet or a trade publication states it. Where it was not confirmed the entry just says what kind
// of machine it is. The pages also never promise that a specific part fits a specific machine —
// they ask for the part number so Printex can confirm the fit.
//
// To add or correct a machine, edit this list: the machine pages, the menu, the sitemap and the
// home page all read from it.

export type FormatClass = "46" | "52" | "74" | "102" | "other";

export interface Machine {
  slug: string;
  brand: string;
  name: string; // as customers write it
  full: string; // for headings and search engines
  kind: string; // what sort of machine it is
  blurb: string;
  format: string; // confirmed format / sheet size, or "" when not confirmed
  formatClass: FormatClass;
  searchTerms: string[];
}

const PRESS_TERMS = ["gripper", "bearing", "gear", "roller", "spring"];

export const FORMAT_LANES: { id: FormatClass; label: string; note: string }[] = [
  { id: "46", label: "Compact · 46 class", note: "Small-format presses for short runs." },
  { id: "52", label: "Small · 35 × 50 cm class", note: "The 52 family: GTO, Printmaster and Speedmaster 52." },
  { id: "74", label: "Medium · 50 × 70 cm class", note: "The 74 family and the XL 75." },
  { id: "102", label: "Large · 70 × 100 cm class", note: "The 102 family: full-size sheetfed presses." },
  { id: "other", label: "Finishing & other makers", note: "Cutters, folders, platens and other brands." },
];

export const MACHINES: Machine[] = [
  // ── Heidelberg · 46 class ────────────────────────────────────────────────
  {
    slug: "qm-46",
    brand: "Heidelberg",
    name: "QM 46",
    full: "Heidelberg Printmaster QM 46",
    kind: "Sheetfed offset press",
    blurb: "A compact Printmaster for small sheets and short runs, built on the GTO 46 design.",
    format: "",
    formatClass: "46",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "gto-46",
    brand: "Heidelberg",
    name: "GTO 46",
    full: "Heidelberg GTO 46",
    kind: "Sheetfed offset press",
    blurb: "The small GTO: a long-running workhorse for forms, stationery and short-run colour.",
    format: "",
    formatClass: "46",
    searchTerms: PRESS_TERMS,
  },
  // ── Heidelberg · 52 class ────────────────────────────────────────────────
  {
    slug: "gto-52",
    brand: "Heidelberg",
    name: "GTO 52",
    full: "Heidelberg GTO 52",
    kind: "Sheetfed offset press",
    blurb: "The 52 cm GTO. Dealers list its largest sheet as 52 × 36 cm.",
    format: "Largest sheet about 52 × 36 cm",
    formatClass: "52",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "pm-52",
    brand: "Heidelberg",
    name: "PM 52",
    full: "Heidelberg Printmaster PM 52",
    kind: "Sheetfed offset press",
    blurb: "The Printmaster 52, in Heidelberg's 35 × 50 cm format class.",
    format: "35 × 50 cm format class",
    formatClass: "52",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "sm-52",
    brand: "Heidelberg",
    name: "SM 52",
    full: "Heidelberg Speedmaster SM 52",
    kind: "Sheetfed offset press",
    blurb: "A compact Speedmaster with a largest sheet of 370 × 520 mm.",
    format: "Largest sheet 370 × 520 mm",
    formatClass: "52",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "sx-52",
    brand: "Heidelberg",
    name: "SX 52",
    full: "Heidelberg Speedmaster SX 52",
    kind: "Sheetfed offset press",
    blurb: "The newer successor to the SM 52, same 370 × 520 mm largest sheet.",
    format: "Largest sheet 370 × 520 mm",
    formatClass: "52",
    searchTerms: PRESS_TERMS,
  },
  // ── Heidelberg · 74 class ────────────────────────────────────────────────
  {
    slug: "pm-74",
    brand: "Heidelberg",
    name: "PM 74",
    full: "Heidelberg Printmaster PM 74",
    kind: "Sheetfed offset press",
    blurb: "The Printmaster 74, in the 50 × 70 cm format class alongside the SM 74.",
    format: "50 × 70 cm format class",
    formatClass: "74",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "sm-74",
    brand: "Heidelberg",
    name: "SM 74",
    full: "Heidelberg Speedmaster SM 74",
    kind: "Sheetfed offset press",
    blurb: "A sheetfed offset press in the 50 × 70 cm format class.",
    format: "50 × 70 cm format class",
    formatClass: "74",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "cd-74",
    brand: "Heidelberg",
    name: "CD 74",
    full: "Heidelberg Speedmaster CD 74",
    kind: "Sheetfed offset press",
    blurb: "A sheetfed offset press in the 74 format family.",
    format: "74 format family",
    formatClass: "74",
    searchTerms: [...PRESS_TERMS, "valve"],
  },
  {
    slug: "sx-74",
    brand: "Heidelberg",
    name: "SX 74",
    full: "Heidelberg Speedmaster SX 74",
    kind: "Sheetfed offset press",
    blurb: "The current 74 Speedmaster, with a largest sheet of 530 × 740 mm.",
    format: "Largest sheet 530 × 740 mm",
    formatClass: "74",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "xl-75",
    brand: "Heidelberg",
    name: "XL 75",
    full: "Heidelberg Speedmaster XL 75",
    kind: "Sheetfed offset press",
    blurb: "A high-performance 50 × 70 cm class press with a largest sheet of 530 × 750 mm.",
    format: "Largest sheet 530 × 750 mm",
    formatClass: "74",
    searchTerms: PRESS_TERMS,
  },
  // ── Heidelberg · 102 class ───────────────────────────────────────────────
  {
    slug: "sm-102",
    brand: "Heidelberg",
    name: "SM 102",
    full: "Heidelberg Speedmaster SM 102",
    kind: "Sheetfed offset press",
    blurb: "The full-size Speedmaster, in the 70 × 100 cm format class.",
    format: "70 × 100 cm format class",
    formatClass: "102",
    searchTerms: [...PRESS_TERMS, "valve"],
  },
  {
    slug: "cd-102",
    brand: "Heidelberg",
    name: "CD 102",
    full: "Heidelberg Speedmaster CD 102",
    kind: "Sheetfed offset press",
    blurb: "A 70 × 100 cm class press with a largest sheet of 720 × 1,020 mm.",
    format: "Largest sheet 720 × 1,020 mm",
    formatClass: "102",
    searchTerms: [...PRESS_TERMS, "valve"],
  },
  {
    slug: "sx-102",
    brand: "Heidelberg",
    name: "SX 102",
    full: "Heidelberg Speedmaster SX 102",
    kind: "Sheetfed offset press",
    blurb: "A 70 × 100 cm class press; the standard largest sheet is 650 × 940 mm, with a 720 × 1,020 mm option.",
    format: "650 × 940 mm, or 720 × 1,020 mm with the option",
    formatClass: "102",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "cx-102",
    brand: "Heidelberg",
    name: "CX 102",
    full: "Heidelberg Speedmaster CX 102",
    kind: "Sheetfed offset press",
    blurb: "A 70 × 100 cm class press with a largest sheet of 720 × 1,020 mm.",
    format: "Largest sheet 720 × 1,020 mm",
    formatClass: "102",
    searchTerms: PRESS_TERMS,
  },
  // ── Finishing & other makers ─────────────────────────────────────────────
  {
    slug: "polar-cutter",
    brand: "Polar",
    name: "Polar cutters",
    full: "Polar paper cutters",
    kind: "Guillotine paper cutter",
    blurb: "Programmable guillotine cutters used to trim and size printed sheets.",
    format: "",
    formatClass: "other",
    searchTerms: ["knife", "clamp", "bearing", "belt", "spring"],
  },
  {
    slug: "stahlfolder",
    brand: "Stahl",
    name: "Stahlfolder",
    full: "Stahlfolder paper folders",
    kind: "Paper folding machine",
    blurb: "Buckle and knife folders that fold printed sheets for brochures, books and leaflets.",
    format: "",
    formatClass: "other",
    searchTerms: ["roller", "belt", "bearing", "gear", "spring"],
  },
  {
    slug: "heidelberg-platen",
    brand: "Heidelberg",
    name: "Platen (Windmill)",
    full: "Heidelberg platen presses",
    kind: "Platen press",
    blurb: "The classic Heidelberg platen, used for printing, die-cutting, creasing and numbering.",
    format: "",
    formatClass: "other",
    searchTerms: ["gripper", "roller", "spring", "bearing", "gear"],
  },
  {
    slug: "komori-lithrone",
    brand: "Komori",
    name: "Lithrone",
    full: "Komori Lithrone",
    kind: "Sheetfed offset press",
    blurb: "Komori's Lithrone range of sheetfed offset presses.",
    format: "",
    formatClass: "other",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "mitsubishi-diamond",
    brand: "Mitsubishi",
    name: "Diamond",
    full: "Mitsubishi Diamond",
    kind: "Sheetfed offset press",
    blurb: "Mitsubishi's Diamond range of sheetfed offset presses.",
    format: "",
    formatClass: "other",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "ryobi",
    brand: "Ryobi",
    name: "Ryobi presses",
    full: "Ryobi offset presses",
    kind: "Sheetfed offset press",
    blurb: "Ryobi's compact and mid-size sheetfed offset presses.",
    format: "",
    formatClass: "other",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "man-roland",
    brand: "manroland",
    name: "Roland",
    full: "manroland Roland presses",
    kind: "Sheetfed offset press",
    blurb: "manroland's Roland range of sheetfed offset presses.",
    format: "",
    formatClass: "other",
    searchTerms: PRESS_TERMS,
  },
  {
    slug: "adast-dominant",
    brand: "Adast",
    name: "Dominant",
    full: "Adast Dominant",
    kind: "Sheetfed offset press",
    blurb: "Adast's Dominant range of small and mid-size offset presses.",
    format: "",
    formatClass: "other",
    searchTerms: PRESS_TERMS,
  },
];

export const machineBySlug = (slug: string) => MACHINES.find((m) => m.slug === slug);

/** The brands, in the order they first appear in the list. */
export const BRANDS = Array.from(new Set(MACHINES.map((m) => m.brand)));

/** Part families that wear or need replacing on a press, with a catalogue search for each. */
export const PART_FAMILIES = [
  { label: "Grippers & gripper pads", q: "gripper", note: "Hold the sheet as it travels through the press." },
  { label: "Bearings", q: "bearing", note: "Carry the cylinders and rollers." },
  { label: "Gears & drive parts", q: "gear", note: "Keep every cylinder turning in time." },
  { label: "Rollers", q: "roller", note: "Carry ink and dampening water to the plate." },
  { label: "Springs & screws", q: "spring", note: "Set pressure and hold components in position." },
  { label: "Valves & air parts", q: "valve", note: "Control the vacuum and air on the feeder and delivery." },
  { label: "Belts & knives", q: "belt", note: "Drive, fold and cut on finishing machines." },
] as const;

/** One search term -> a readable label for the machine pages. */
export const TERM_LABEL: Record<string, string> = Object.fromEntries(PART_FAMILIES.map((f) => [f.q, f.label] as const)) as Record<string, string>;
TERM_LABEL.knife = "Knives & blades";
TERM_LABEL.clamp = "Clamps";
