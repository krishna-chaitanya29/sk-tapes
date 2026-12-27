import type { Metadata } from "next";
import { getBusiness } from "@/lib/cms";
import { TapeDesignerStudio } from "@/components/designer/TapeDesignerStudio";

export const metadata: Metadata = {
  title: "Design Your Tape — Interactive 3D Preview",
  description:
    "Upload your company logo or type your brand name to preview custom printed packaging tape on a flat strip, a 3D tape roll, and a 3D shipping box.",
};

export default async function DesignPage() {
  const business = await getBusiness();
  return <TapeDesignerStudio business={business} />;
}
