import { InstagramIcon } from "@/components/BrandIcons";
import type { Metadata } from "next";
import MotionReveal from "@/components/MotionReveal";
import ReelsGrid from "@/components/ReelsGrid";
import { getSiteData } from "@/lib/data";
import { safeHttpUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reels",
  description: "Scroll through viral Instagram Reels and short-form gaming highlights.",
};

export default async function ReelsPage() {
  const { reels, channels } = await getSiteData();
  const instagramChannel = channels.find((c) => c.platform.toLowerCase().includes("instagram"));

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
      <MotionReveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-[#8B5CF6] uppercase">
            Vertical Feed
          </p>
          <h1 className="font-display mt-2 text-4xl font-black tracking-wide text-white sm:text-5xl">
            Instagram <span className="neon-text">Reels</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#A1A1BD] sm:text-base">
            Fast cuts, insane clutches, setup upgrades, and behind-the-scenes clips built for mobile.
          </p>
        </div>

        <a
          href={safeHttpUrl(instagramChannel?.url || "https://instagram.com")}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-neon-cyan text-sm"
        >
          <InstagramIcon className="h-4 w-4" />
          Follow on Instagram
        </a>
      </MotionReveal>

      <ReelsGrid reels={reels} />
    </section>
  );
}
