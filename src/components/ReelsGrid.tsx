"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clapperboard, ExternalLink, Eye, Play, X } from "lucide-react";
import { useState } from "react";
import { InstagramIcon, YouTubeIcon } from "./BrandIcons";
import { trackMediaClick } from "@/lib/analytics";
import type { ReelItem } from "@/lib/types";
import {
  extractYouTubeId,
  getInstagramEmbedUrl,
  getYouTubeThumbnail,
  safeHttpUrl,
} from "@/lib/youtube";

interface ReelsGridProps {
  reels: ReelItem[];
}

export default function ReelsGrid({ reels }: ReelsGridProps) {
  const [activeReel, setActiveReel] = useState<ReelItem | null>(null);

  if (reels.length === 0) {
    return (
      <div className="gamer-card p-10 text-center">
        <p className="text-sm font-semibold text-[#F4F4F5]">No reels added yet</p>
        <p className="mt-1.5 text-xs text-[#A1A1AA]">
          Paste YouTube Shorts or Instagram Reel URLs in /admin → Reels to show them here.
        </p>
      </div>
    );
  }

  const activeYtId = activeReel ? extractYouTubeId(activeReel.url) : null;
  const activeIgEmbed = activeReel ? getInstagramEmbedUrl(activeReel.url) : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {reels.map((reel, idx) => {
          const ytId = extractYouTubeId(reel.url);
          const igEmbed = getInstagramEmbedUrl(reel.url);
          const isYouTube = Boolean(ytId);
          const isInstagram = Boolean(igEmbed) || reel.url.toLowerCase().includes("instagram.com");
          const canPlayInline = Boolean(ytId || igEmbed);
          const href = safeHttpUrl(reel.url);

          const resolvedThumb =
            reel.thumbnail_url ||
            (ytId ? getYouTubeThumbnail(ytId, "maxresdefault") : "");
          const fallbackThumb = ytId ? getYouTubeThumbnail(ytId, "hqdefault") : "";

          const platformLabel = isYouTube ? "YouTube" : isInstagram ? "Instagram" : "Watch";

          const handleOpen = () => {
            trackMediaClick("reel", reel.id, reel.title, resolvedThumb);
            if (canPlayInline) {
              setActiveReel(reel);
            }
          };

          return (
            <motion.article
              key={reel.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
              className="group relative flex aspect-[9/16] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121216] transition duration-300 hover:-translate-y-1 hover:border-[#8B5CF6]/55 hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.95)]"
            >
              {/* Thumbnail or subtle dark placeholder */}
              {resolvedThumb ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={resolvedThumb}
                  alt={reel.title}
                  loading="lazy"
                  onError={(e) => {
                    if (fallbackThumb && e.currentTarget.src !== fallbackThumb) {
                      e.currentTarget.src = fallbackThumb;
                    }
                  }}
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#1B1B24] to-[#0D0D11]">
                  <Clapperboard className="h-12 w-12 text-white/15" />
                </div>
              )}

              {/* Smooth bottom & top dark scrim */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/25 to-[#09090B]/40" />

              {/* Top pill */}
              <div className="relative z-10 flex items-center justify-between gap-2 p-3">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold text-[#F4F4F5] backdrop-blur-md">
                  {isYouTube ? (
                    <YouTubeIcon className="h-3 w-3 text-[#F4F4F5]" />
                  ) : isInstagram ? (
                    <InstagramIcon className="h-3 w-3 text-[#F4F4F5]" />
                  ) : (
                    <Clapperboard className="h-3 w-3 text-[#A78BFA]" />
                  )}
                  {isYouTube ? "Short" : "Reel"}
                </span>

                {reel.views_label && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-[#D4D4D8] backdrop-blur-md">
                    <Eye className="h-2.5 w-2.5 text-[#A78BFA]" />
                    {reel.views_label}
                  </span>
                )}
              </div>

              {/* Clickable full-card play overlay */}
              {canPlayInline ? (
                <button
                  type="button"
                  onClick={handleOpen}
                  aria-label={`Play ${reel.title}`}
                  className="relative z-10 flex flex-1 items-center justify-center"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white opacity-90 backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-[#8B5CF6] group-hover:bg-[#8B5CF6] group-hover:opacity-100">
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  </span>
                </button>
              ) : (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleOpen}
                  aria-label={`Open ${reel.title}`}
                  className="relative z-10 flex flex-1 items-center justify-center"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white opacity-90 backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-[#8B5CF6] group-hover:bg-[#8B5CF6] group-hover:opacity-100">
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  </span>
                </a>
              )}

              {/* Bottom title & subtle platform link */}
              <div className="relative z-10 p-3.5">
                <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#F4F4F5]">
                  {reel.title}
                </h3>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#A1A1AA]">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackMediaClick("reel", reel.id, reel.title, resolvedThumb)}
                    className="inline-flex items-center gap-1 font-medium transition hover:text-[#A78BFA]"
                  >
                    {platformLabel}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Inline Vertical Player Modal (supports both YouTube Shorts & Instagram Reels!) */}
      <AnimatePresence>
        {activeReel && (
          <motion.div
            key="reel-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveReel(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] overflow-hidden rounded-[22px] border border-white/15 bg-[#121216] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
                <p className="truncate text-xs font-semibold text-[#F4F4F5]">
                  {activeReel.title}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveReel(null)}
                  aria-label="Close player"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="aspect-[9/16] w-full bg-black">
                {activeYtId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeYtId}?autoplay=1&rel=0`}
                    title={activeReel.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                ) : activeIgEmbed ? (
                  <iframe
                    src={activeIgEmbed}
                    title={activeReel.title}
                    allowFullScreen
                    className="h-full w-full"
                  />
                ) : null}
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 text-[11px] text-[#A1A1AA]">
                <span>{activeYtId ? "YouTube Short" : "Instagram Reel"}</span>
                <a
                  href={safeHttpUrl(activeReel.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#A78BFA] hover:text-white"
                >
                  Open Original
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
