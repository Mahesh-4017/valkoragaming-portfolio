"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Play, X, ExternalLink, Eye } from "lucide-react";
import { useMemo, useState } from "react";
import type { VideoItem } from "@/lib/types";
import { trackMediaClick } from "@/lib/analytics";
import { getYouTubeThumbnail, safeHttpUrl } from "@/lib/youtube";

interface VideoGridProps {
  videos: VideoItem[];
  showFilters?: boolean;
}

export default function VideoGrid({ videos, showFilters = true }: VideoGridProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(videos.map((v) => v.category?.trim()).filter(Boolean))
    );
    return ["All", ...unique];
  }, [videos]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return videos;
    return videos.filter((v) => v.category === selectedCategory);
  }, [videos, selectedCategory]);

  if (videos.length === 0) {
    return (
      <div className="gamer-card p-12 text-center">
        <p className="font-display text-lg font-bold text-white">No videos uploaded yet</p>
        <p className="mt-2 text-sm text-[#A1A1BD]">
          Add YouTube video URLs in the Admin Dashboard and they will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <>
      {showFilters && categories.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#F4F4F5] text-[#09090B]"
                    : "border border-white/10 bg-[#121216] text-[#A1A1AA] hover:border-[#8B5CF6]/50 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((video, idx) => {
          const thumb =
            video.thumbnail_url || getYouTubeThumbnail(video.youtube_id, "maxresdefault");
          const fallback = getYouTubeThumbnail(video.youtube_id, "hqdefault");

          return (
            <motion.article
              key={video.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.42, delay: Math.min(idx * 0.05, 0.25) }}
              className="gamer-card group flex flex-col overflow-hidden"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveVideo(video);
                  trackMediaClick("video", video.id, video.title, thumb);
                }}
                className="relative aspect-video w-full overflow-hidden bg-[#0F0F18] text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumb}
                  alt={video.title}
                  loading="lazy"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== fallback) img.src = fallback;
                  }}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F]/85 via-[#0A0A0F]/15 to-transparent" />

                <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#F4F4F5] uppercase backdrop-blur-sm">
                  {video.category || "Video"}
                </span>

                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-[#8B5CF6]">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
              </button>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="line-clamp-2 text-base font-semibold text-[#F4F4F5] transition group-hover:text-[#A78BFA]">
                  {video.title}
                </h3>
                {video.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-[#A1A1BD]">
                    {video.description}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between pt-4 text-xs text-[#A1A1BD]">
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-[#8B5CF6]" />
                    {video.views_label || "Watch now"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVideo(video);
                      trackMediaClick("video", video.id, video.title, thumb);
                    }}
                    className="font-semibold text-[#A78BFA] transition hover:text-white"
                  >
                    Play →
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Playable Video Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            key="video-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="neon-border-glow w-full max-w-4xl overflow-hidden bg-[#0E0E17] p-1 shadow-[0_24px_80px_rgba(139,92,246,0.4)]"
            >
              <div className="overflow-hidden rounded-[18px] bg-[#0E0E17]">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-white sm:text-base">
                      {activeVideo.title}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={safeHttpUrl(activeVideo.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hidden items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#A1A1BD] transition hover:border-[#22D3EE]/50 hover:text-white sm:inline-flex"
                    >
                      YouTube
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveVideo(null)}
                      aria-label="Close video player"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-white transition hover:border-rose-400/60 hover:bg-rose-500/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="relative aspect-video w-full bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtube_id}?autoplay=1&rel=0`}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
