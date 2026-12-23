import { YouTubeIcon } from "@/components/BrandIcons";
import type { Metadata } from "next";
import MotionReveal from "@/components/MotionReveal";
import VideoGrid from "@/components/VideoGrid";
import { getSiteData } from "@/lib/data";
import { safeHttpUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Videos",
  description: "Watch the latest YouTube videos, montages, and gameplay breakdowns.",
};

export default async function VideosPage() {
  const { videos, channels } = await getSiteData();
  const youtubeChannel = channels.find((c) => c.platform.toLowerCase().includes("youtube"));

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
      <MotionReveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-[#22D3EE] uppercase">
            YouTube Library
          </p>
          <h1 className="font-display mt-2 text-4xl font-black tracking-wide text-white sm:text-5xl">
            Watch <span className="neon-text">Videos</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#A1A1BD] sm:text-base">
            Click any thumbnail to watch directly on the site in full HD without leaving the page.
          </p>
        </div>

        <a
          href={safeHttpUrl(youtubeChannel?.url || "https://youtube.com")}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-neon-primary text-sm"
        >
          <YouTubeIcon className="h-4 w-4" />
          Subscribe on YouTube
        </a>
      </MotionReveal>

      <VideoGrid videos={videos} showFilters />
    </section>
  );
}
