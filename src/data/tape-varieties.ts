/**
 * 20 Tape Varieties supplied by SK Tapezu (Tapes World).
 */
export interface TapeVariety {
  num: string;
  name: string;
  group: "Packaging" | "Industrial" | "Safety & Floor" | "Specialty";
  note: string;
}

export const TAPE_VARIETIES: TapeVariety[] = [
  { num: "01", name: "Packing Tape", group: "Packaging", note: "45-micron BOPP plain & custom logo printed" },
  { num: "02", name: "Masking Tape", group: "Industrial", note: "Clean-peel crepe paper for painting & bundling" },
  { num: "03", name: "Double Sided Tape", group: "Specialty", note: "Strong two-side mounting & bonding" },
  { num: "04", name: "Duct Tape", group: "Industrial", note: "Heavy-duty cloth-backed repair & sealing" },
  { num: "05", name: "Cello Tape", group: "Packaging", note: "Clear everyday stationery & light parcel tape" },
  { num: "06", name: "Filament Tape", group: "Packaging", note: "Fibreglass-reinforced high-tensile strapping" },
  { num: "07", name: "Electrical Tape", group: "Industrial", note: "PVC insulation tape for wiring & panels" },
  { num: "08", name: "Aluminum Tape", group: "Industrial", note: "Heat-resistant foil for HVAC & ducting" },
  { num: "09", name: "Kraft Tape", group: "Packaging", note: "Natural brown paper tape — plain or printed" },
  { num: "10", name: "Anti Slip Tape", group: "Safety & Floor", note: "High-grip traction for stairs, ramps & floors" },
  { num: "11", name: "Foam Tape", group: "Specialty", note: "Cushioning, gap-filling & vibration damping" },
  { num: "12", name: "Copper Tape", group: "Industrial", note: "Conductive foil for EMI shielding & electronics" },
  { num: "13", name: "PTFE Tape", group: "Industrial", note: "Thread-seal plumbing & pipe-fitting tape" },
  { num: "14", name: "Gaffer Tape", group: "Specialty", note: "Matte cloth tape for stage, cables & studios" },
  { num: "15", name: "Nano Tape", group: "Specialty", note: "Reusable transparent gel mounting tape" },
  { num: "16", name: "Reflective Tape", group: "Safety & Floor", note: "High-visibility night safety & vehicle marking" },
  { num: "17", name: "Washi Tape", group: "Specialty", note: "Decorative paper tape for crafts & gifting" },
  { num: "18", name: "Velcro Tape", group: "Specialty", note: "Hook-and-loop reusable fastening strips" },
  { num: "19", name: "Painter's Tape", group: "Industrial", note: "Sharp paint-line masking with zero residue" },
  { num: "20", name: "Hazard Tape", group: "Safety & Floor", note: "Black-and-yellow floor & zone safety marking" },
];
