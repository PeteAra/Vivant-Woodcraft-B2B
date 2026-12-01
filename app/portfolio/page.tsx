import type { Metadata } from "next";
import { Suspense } from "react";
import { publishedProjects } from "@/data/projects";
import { PortfolioIndex } from "@/components/portfolio/PortfolioIndex";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Photography of custom cabinetry by Vivant Custom Woodcraft, for builders reviewing completed residential work.",
};

export default function PortfolioPage() {
  return (
    <>
      <PageHero
        eyebrow="Work"
        title="Completed cabinetry."
        lede="Kitchens, baths, built-ins, and bars from completed residential work."
        image="/images/northgate/210.jpg"
        alt="Bathroom with a freestanding tub, a glass shower, and the edge of a white vanity."
      />
      <div className="pt-10">
        <Suspense fallback={<p className="px-6 py-16 text-ink-muted">Loading work…</p>}>
          <PortfolioIndex projects={publishedProjects} />
        </Suspense>
      </div>
    </>
  );
}
