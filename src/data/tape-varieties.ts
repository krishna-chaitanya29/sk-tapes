/**
 * 20 Tape Varieties supplied by SK Tapezu (Tapes World).
 */
export interface TapeVariety {
  num: string;
  name: string;
  group: "Packaging" | "Industrial" | "Safety & Floor" | "Specialty";
  note: string;
  image: string;
}

export const TAPE_VARIETIES: TapeVariety[] = [
  { num: "01", name: "Packing Tape", group: "Packaging", note: "45-micron BOPP plain & custom logo printed", image: "/images/varieties/01-packing.jpg" },
  { num: "02", name: "Masking Tape", group: "Industrial", note: "Clean-peel crepe paper for painting & bundling", image: "/images/varieties/02-masking.jpg" },
  { num: "03", name: "Double Sided Tape", group: "Specialty", note: "Strong two-side mounting & bonding", image: "/images/varieties/03-double-sided.jpg" },
  { num: "04", name: "Duct Tape", group: "Industrial", note: "Heavy-duty cloth-backed repair & sealing", image: "/images/varieties/04-duct.jpg" },
  { num: "05", name: "Cello Tape", group: "Packaging", note: "Clear everyday stationery & light parcel tape", image: "/images/varieties/05-cello.jpg" },
  { num: "06", name: "Filament Tape", group: "Packaging", note: "Fibreglass-reinforced high-tensile strapping", image: "/images/varieties/06-filament.jpg" },
  { num: "07", name: "Electrical Tape", group: "Industrial", note: "PVC insulation tape for wiring & panels", image: "/images/varieties/07-electrical.jpg" },
  { num: "08", name: "Aluminum Tape", group: "Industrial", note: "Heat-resistant foil for HVAC & ducting", image: "/images/varieties/08-aluminum.jpg" },
  { num: "09", name: "Kraft Tape", group: "Packaging", note: "Natural brown paper tape — plain or printed", image: "/images/varieties/09-kraft.jpg" },
  { num: "10", name: "Anti Slip Tape", group: "Safety & Floor", note: "High-grip traction for stairs, ramps & floors", image: "/images/varieties/10-anti-slip.jpg" },
  { num: "11", name: "Foam Tape", group: "Specialty", note: "Cushioning, gap-filling & vibration damping", image: "/images/varieties/11-foam.jpg" },
  { num: "12", name: "Copper Tape", group: "Industrial", note: "Conductive foil for EMI shielding & electronics", image: "/images/varieties/12-copper.jpg" },
  { num: "13", name: "PTFE Tape", group: "Industrial", note: "Thread-seal plumbing & pipe-fitting tape", image: "/images/varieties/13-ptfe.jpg" },
  { num: "14", name: "Gaffer Tape", group: "Specialty", note: "Matte cloth tape for stage, cables & studios", image: "/images/varieties/14-gaffer.jpg" },
  { num: "15", name: "Nano Tape", group: "Specialty", note: "Reusable transparent gel mounting tape", image: "/images/varieties/15-nano.jpg" },
  { num: "16", name: "Reflective Tape", group: "Safety & Floor", note: "High-visibility night safety & vehicle marking", image: "/images/varieties/16-reflective.jpg" },
  { num: "17", name: "Washi Tape", group: "Specialty", note: "Decorative paper tape for crafts & gifting", image: "/images/varieties/17-washi.jpg" },
  { num: "18", name: "Velcro Tape", group: "Specialty", note: "Hook-and-loop reusable fastening strips", image: "/images/varieties/18-velcro.jpg" },
  { num: "19", name: "Painter's Tape", group: "Industrial", note: "Sharp paint-line masking with zero residue", image: "/images/varieties/19-painters.jpg" },
  { num: "20", name: "Hazard Tape", group: "Safety & Floor", note: "Black-and-yellow floor & zone safety marking", image: "/images/varieties/20-hazard.jpg" },
];
