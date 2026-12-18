// The presses Printex supplies parts for. Only facts that are confirmed by Heidelberg's own
// published material are stated as facts; everything else on the machine pages is general
// knowledge about sheetfed offset presses (what the parts do), never a promise that a specific
// part fits a specific machine — the pages tell visitors to send the part number so Printex can
// confirm the fit.
//
// To add or correct a machine, edit this list: the machine pages, the menu, the sitemap and the
// home page all read from it.

export interface Machine {
  slug: string;
  name: string; // as customers write it
  full: string; // for headings and search engines
  blurb: string;
  format: string; // confirmed format class, or "" when not confirmed
  searchTerms: string[];
}

export const MACHINES: Machine[] = [
  {
    slug: "sm-74",
    name: "SM 74",
    full: "Heidelberg Speedmaster SM 74",
    blurb: "A sheetfed offset press in the 50 × 70 cm format class.",
    format: "50 × 70 cm format class",
    searchTerms: ["gripper", "bearing", "gear", "roller", "spring"],
  },
  {
    slug: "cd-74",
    name: "CD 74",
    full: "Heidelberg Speedmaster CD 74",
    blurb: "A sheetfed offset press in the 74 format family.",
    format: "74 format family",
    searchTerms: ["gripper", "bearing", "gear", "roller", "valve"],
  },
  {
    slug: "sm-52",
    name: "SM 52",
    full: "Heidelberg Speedmaster SM 52",
    blurb: "A compact sheetfed offset press in the 35 × 50 cm format class.",
    format: "35 × 50 cm format class",
    searchTerms: ["gripper", "bearing", "gear", "roller", "spring"],
  },
];

export const machineBySlug = (slug: string) => MACHINES.find((m) => m.slug === slug);

/** Part families that wear or need replacing on a sheetfed offset press, with a catalogue search for each. */
export const PART_FAMILIES = [
  { label: "Grippers & gripper pads", q: "gripper", note: "Hold the sheet as it travels through the press." },
  { label: "Bearings", q: "bearing", note: "Carry the cylinders and rollers." },
  { label: "Gears & drive parts", q: "gear", note: "Keep every cylinder turning in time." },
  { label: "Rollers", q: "roller", note: "Carry ink and dampening water to the plate." },
  { label: "Springs & screws", q: "spring", note: "Set pressure and hold components in position." },
  { label: "Valves & air parts", q: "valve", note: "Control the vacuum and air on the feeder and delivery." },
] as const;
