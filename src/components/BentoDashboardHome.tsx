"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Clapperboard,
  Compass,
  ExternalLink,
  Mail,
  Play,
  PlaySquare,
  SkipBack,
  SkipForward,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { InstagramIcon, YouTubeIcon } from "./BrandIcons";
import GlitchText from "./GlitchText";
import ReelsGrid from "./ReelsGrid";
import SplashScreen from "./SplashScreen";
import { trackMediaClick } from "@/lib/analytics";
import type { ChannelItem, ReelItem, SiteProfile, VideoItem } from "@/lib/types";
import { getYouTubeThumbnail, safeHttpUrl } from "@/lib/youtube";

interface BentoDashboardHomeProps {
  profile: SiteProfile;
  videos: VideoItem[];
  reels: ReelItem[];
  channels: ChannelItem[];
}

export default function BentoDashboardHome({
  profile,
  videos,
  reels,
  channels,
}: BentoDashboardHomeProps) {
  const brand = profile.handle.replace(/^@/, "") || "ValkoraGaming";

  const [activeQueueIdx, setActiveQueueIdx] = useState(0);
  const [modalVideo, setModalVideo] = useState<VideoItem | null>(null);

  const youtubeChannel = channels.find((c) => c.platform.toLowerCase().includes("youtube"));
  const instagramChannel = channels.find((c) => c.platform.toLowerCase().includes("instagram"));
  const currentVideo = videos[activeQueueIdx] ?? videos[0] ?? null;

  const handlePlayIndex = (idx: number, openModal = true) => {
    setActiveQueueIdx(idx);
    const chosen = videos[idx];
    if (openModal && chosen) {
      setModalVideo(chosen);
      trackMediaClick(
        "video",
        chosen.id,
        chosen.title,
        chosen.thumbnail_url || getYouTubeThumbnail(chosen.youtube_id, "hqdefault")
      );
    }
  };

  const handlePrev = () => {
    if (videos.length === 0) return;
    setActiveQueueIdx((i) => (i - 1 + videos.length) % videos.length);
  };

  const handleNext = () => {
    if (videos.length === 0) return;
    setActiveQueueIdx((i) => (i + 1) % videos.length);
  };

  // Clean 4-bar visual stats using cohesive single-accent violet & light zinc shades
  const reachBars = [
    { label: "Subscribers", value: profile.subscribers_stat, height: "h-[88%]", bar: "bg-[#8B5CF6]" },
    { label: "Total Views", value: profile.views_stat, height: "h-[74%]", bar: "bg-[#A78BFA]/85" },
    { label: "Reels", value: profile.reels_stat, height: "h-[58%]", bar: "bg-[#F4F4F5]/90" },
    { label: "Collabs", value: profile.collab_stat, height: "h-[44%]", bar: "bg-[#3F3F46]" },
  ];

  return (
    <div className="min-h-screen px-4 pt-6 pb-24 sm:px-6 lg:pb-12">
      <SplashScreen creatorName={brand} />

      {/* ═══════════════ CLEAN BENTO MEDIA HUB (3-COLOR SYSTEM: DARK, LIGHT, VIOLET) ═══════════════ */}
      <div className="mx-auto grid max-w-[1440px] gap-5 xl:grid-cols-12">
        {/* MAIN AREA */}
        <div className="flex flex-col gap-5 xl:col-span-8">
          {/* Minimal Header Bar */}
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#A1A1AA] uppercase">
              {brand} · Creator Hub
            </span>
            <div className="flex items-center gap-4 text-xs font-medium text-[#A1A1AA]">
              <a
                href={safeHttpUrl(youtubeChannel?.url || "https://www.youtube.com/@ValkoraGaming")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-[#F4F4F5]"
              >
                <YouTubeIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">YouTube</span>
              </a>
              <a
                href={safeHttpUrl(instagramChannel?.url || "https://www.instagram.com/valkoragaming/")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-[#F4F4F5]"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Instagram</span>
              </a>
            </div>
          </div>

          {/* 1. HERO SHOWCASE CARD — Moody Obsidian + Soft Violet Duotone */}
          <section className="relative min-h-[280px] overflow-hidden rounded-[26px] border border-white/[0.1] bg-[#121216] p-6 sm:min-h-[320px] sm:p-9">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-city.jpg"
              alt="Dark cinematic skyline"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40 grayscale-[55%]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/70 to-[#8B5CF6]/20" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent" />

            <div className="relative z-10 grid h-full items-end gap-6 sm:grid-cols-12">
              <div className="flex flex-col justify-between gap-5 sm:col-span-8">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#D4D4D8] uppercase backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                    {profile.handle}
                  </span>

                  <div className="mt-4">
                    <GlitchText
                      text={profile.name.toUpperCase()}
                      as="h1"
                      className="font-display text-4xl font-black tracking-[0.06em] text-[#F4F4F5] sm:text-6xl"
                    />
                  </div>

                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
                    YouTube videos, vertical Instagram Reels, and live gaming sessions by{" "}
                    <span className="font-semibold text-[#F4F4F5]">{brand}</span>.
                  </p>
                </div>

                {/* Minimal White Play Pill + Subtle Secondary */}
                <div className="flex flex-wrap items-center gap-3">
                  {currentVideo ? (
                    <button
                      type="button"
                      onClick={() => handlePlayIndex(activeQueueIdx, true)}
                      className="group flex items-center gap-3 rounded-full bg-[#F4F4F5] py-2 pr-2.5 pl-4 text-left text-[#09090B] shadow-lg transition hover:bg-white"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold">Watch Latest Video</p>
                        <p className="text-[10px] font-medium text-[#52525B]">
                          {currentVideo.views_label || "Play directly on site"}
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6] text-white transition group-hover:scale-105">
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                    </button>
                  ) : (
                    <Link href="/videos" className="btn-neon-primary text-xs">
                      Watch Videos
                    </Link>
                  )}

                  <Link href="/contact" className="btn-neon-cyan px-5 py-3 text-xs">
                    Brand Deals
                  </Link>
                </div>
              </div>

              {/* Creator Portrait Card */}
              <div className="hidden justify-end sm:col-span-4 sm:flex">
                <div className="relative h-52 w-44 overflow-hidden rounded-2xl border border-white/15 bg-[#19191F] shadow-2xl">
                  {profile.avatar_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={profile.avatar_url}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1E1B2E] to-[#0E0E12] p-4 text-center">
                      <span className="font-display text-6xl font-black text-[#F4F4F5]">
                        {profile.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="mt-2 text-[10px] font-semibold tracking-[0.22em] text-[#A78BFA] uppercase">
                        {brand}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 2. BOTTOM BENTO ROW: 2x2 Navigation Tiles + Channel Reach Card */}
          <div className="grid gap-5 md:grid-cols-12">
            {/* Left Explore Module — Asymmetric Editorial Bento */}
            <div className="md:col-span-5">
              <p className="mb-2.5 px-1 text-[11px] font-semibold tracking-[0.2em] text-[#A1A1AA] uppercase">
                Explore
              </p>
              <div className="flex flex-col gap-3">
                {/* Row 1: Featured Light Horizontal Bar (Channels) */}
                <Link
                  href="/channels"
                  className="group flex items-center justify-between gap-4 rounded-[20px] bg-[#F4F4F5] px-5 py-4 text-[#09090B] transition duration-200 hover:-translate-y-0.5 hover:bg-white"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#09090B] text-[#F4F4F5]">
                      <Compass className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold leading-tight text-[#09090B]">
                        Official Channels
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#52525B]">
                        {channels.length} {channels.length === 1 ? "platform" : "platforms"} · {profile.handle}
                      </p>
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6] text-white transition duration-200 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>

                {/* Row 2: Two Sleek Index Cards with Oversized Numbers */}
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/videos"
                    className="gamer-card group relative flex min-h-[126px] flex-col justify-between overflow-hidden p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 -right-1 font-display text-6xl font-black text-white/[0.05] transition group-hover:text-[#8B5CF6]/20"
                    >
                      {String(videos.length).padStart(2, "0")}
                    </span>
                    <div className="flex items-center justify-between">
                      <PlaySquare className="h-5 w-5 text-[#A78BFA]" />
                      <ArrowUpRight className="h-4 w-4 text-[#52525B] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F4F4F5]" />
                    </div>
                    <div className="relative">
                      <p className="text-sm font-bold text-[#F4F4F5]">Videos</p>
                      <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                        {videos.length} {videos.length === 1 ? "upload" : "uploads"}
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/reels"
                    className="gamer-card group relative flex min-h-[126px] flex-col justify-between overflow-hidden p-4"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 -right-1 font-display text-6xl font-black text-white/[0.05] transition group-hover:text-[#8B5CF6]/20"
                    >
                      {String(reels.length).padStart(2, "0")}
                    </span>
                    <div className="flex items-center justify-between">
                      <Clapperboard className="h-5 w-5 text-[#A78BFA]" />
                      <ArrowUpRight className="h-4 w-4 text-[#52525B] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F4F4F5]" />
                    </div>
                    <div className="relative">
                      <p className="text-sm font-bold text-[#F4F4F5]">Shorts</p>
                      <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                        {reels.length} {reels.length === 1 ? "clip" : "clips"}
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Row 3: Compact About Strip */}
                <Link
                  href="/about"
                  className="gamer-card group flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#19191F] text-[#A78BFA]">
                      <User className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#F4F4F5]">About {profile.name}</p>
                      <p className="text-[11px] text-[#A1A1AA]">Creator story & profile</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#A1A1AA] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A78BFA]" />
                </Link>
              </div>
            </div>

            {/* Right Card — Minimal Creator Reach Chart (Violet + Light + Dark Shades) */}
            <div className="flex flex-col md:col-span-7">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A1A1AA] uppercase">
                  Channel Reach
                </p>
                <span className="text-[11px] font-medium text-[#A78BFA]">
                  Updated in /admin
                </span>
              </div>

              <div className="relative flex flex-1 flex-col justify-between rounded-[22px] border border-white/[0.08] bg-[#121216] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-[#F4F4F5]">{profile.subscribers_stat}</p>
                    <p className="text-xs text-[#A1A1AA]">Community across platforms</p>
                  </div>
                  <Link
                    href="/channels"
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-semibold text-[#F4F4F5] transition hover:border-[#8B5CF6]/60"
                  >
                    All Links
                  </Link>
                </div>

                {/* Clean 4-Bar Chart */}
                <div className="relative mt-6 flex h-40 items-end gap-4">
                  {reachBars.map((item) => (
                    <div key={item.label} className="flex h-full flex-1 flex-col justify-end">
                      <span className="mb-1.5 text-center text-xs font-bold text-[#F4F4F5]">
                        {item.value}
                      </span>
                      <div className={`w-full rounded-t-xl transition ${item.height} ${item.bar}`} />
                      <span className="mt-2 truncate text-center text-[11px] font-medium text-[#A1A1AA]">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════ RIGHT COLUMN: QUEUE + COLLAB + PLAYER ═══════════════ */}
        <aside className="flex flex-col gap-5 xl:col-span-4">
          {/* 1. Video Queue */}
          <div>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A1A1AA] uppercase">
                Latest Videos
              </p>
              <Link href="/videos" className="text-[11px] font-medium text-[#A78BFA] hover:text-white">
                View all
              </Link>
            </div>

            <div className="space-y-2 rounded-[22px] border border-white/[0.08] bg-[#121216] p-3">
              {videos.slice(0, 4).map((video, idx) => {
                const isSelected = idx === activeQueueIdx;
                const thumb =
                  video.thumbnail_url || getYouTubeThumbnail(video.youtube_id, "hqdefault");
                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => handlePlayIndex(idx, true)}
                    className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition ${
                      isSelected
                        ? "bg-[#8B5CF6]/15 ring-1 ring-[#8B5CF6]/45"
                        : "hover:bg-white/[0.04]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb}
                      alt={video.title}
                      className="h-12 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#F4F4F5]">
                        {video.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                        {video.views_label || video.category || brand}
                      </p>
                    </div>
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                        isSelected
                          ? "bg-[#8B5CF6] text-white"
                          : "bg-white/[0.08] text-[#F4F4F5] hover:bg-[#F4F4F5] hover:text-[#09090B]"
                      }`}
                    >
                      <Play className="ml-0.5 h-3 w-3 fill-current" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Subtle Brand Deals Card */}
          <div className="flex items-center justify-between gap-4 rounded-[22px] border border-white/[0.08] bg-[#121216] p-5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#F4F4F5]">Partner With {brand}</p>
              <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                Sponsorships & brand collaborations
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F4F4F5] px-4 py-2 text-xs font-bold text-[#09090B] transition hover:bg-white"
            >
              <Mail className="h-3.5 w-3.5" />
              Contact
            </Link>
          </div>

          {/* 3. Clean Dark 16:9 Video Spotlight Card */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#121216]">
            {currentVideo ? (
              <button
                type="button"
                onClick={() => handlePlayIndex(activeQueueIdx, true)}
                className="group relative aspect-video w-full overflow-hidden bg-[#09090B] text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    currentVideo.thumbnail_url ||
                    getYouTubeThumbnail(currentVideo.youtube_id, "maxresdefault")
                  }
                  alt={currentVideo.title}
                  onError={(e) => {
                    e.currentTarget.src = getYouTubeThumbnail(currentVideo.youtube_id, "hqdefault");
                  }}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-black/20 to-black/30" />

                <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#F4F4F5] uppercase backdrop-blur-sm">
                  Spotlight · {activeQueueIdx + 1}/{Math.max(1, videos.length)}
                </span>

                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F4F5] text-[#09090B] shadow-2xl transition duration-300 group-hover:scale-110 group-hover:bg-[#8B5CF6] group-hover:text-white">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
              </button>
            ) : (
              <div className="flex aspect-video w-full items-center justify-center bg-[#09090B] text-xs text-[#A1A1AA]">
                Add a video in /admin
              </div>
            )}

            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div>
                <p className="line-clamp-2 text-sm font-semibold leading-snug text-[#F4F4F5]">
                  {currentVideo?.title || brand}
                </p>
                <p className="mt-1.5 text-xs text-[#A1A1AA]">
                  {profile.name} · {profile.handle}
                  {currentVideo?.views_label ? ` · ${currentVideo.views_label}` : ""}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous video"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#F4F4F5] transition hover:border-[#8B5CF6]/60 hover:bg-white/[0.08]"
                  >
                    <SkipBack className="h-3.5 w-3.5 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next video"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#F4F4F5] transition hover:border-[#8B5CF6]/60 hover:bg-white/[0.08]"
                  >
                    <SkipForward className="h-3.5 w-3.5 fill-current" />
                  </button>
                </div>

                {currentVideo && (
                  <button
                    type="button"
                    onClick={() => handlePlayIndex(activeQueueIdx, true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#7C3AED]"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Watch Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ═══════════════ ONE CLEAN ROW BELOW: SHORTS & REELS ═══════════════ */}
      <section className="mx-auto mt-14 max-w-[1440px]">
        <div className="mb-5 flex items-center justify-between px-1">
          <h2 className="text-lg font-bold text-[#F4F4F5]">Shorts & Reels</h2>
          <Link href="/reels" className="text-xs font-semibold text-[#A78BFA] hover:text-white">
            View all →
          </Link>
        </div>
        <ReelsGrid reels={reels.slice(0, 5)} />
      </section>

      {/* Playable Video Modal */}
      <AnimatePresence>
        {modalVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalVideo(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-[22px] border border-white/15 bg-[#121216] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
                <p className="truncate text-sm font-semibold text-[#F4F4F5]">
                  {modalVideo.title}
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={safeHttpUrl(modalVideo.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs text-[#A1A1AA] hover:text-white sm:inline-flex"
                  >
                    YouTube
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setModalVideo(null)}
                    aria-label="Close video player"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${modalVideo.youtube_id}?autoplay=1&rel=0`}
                  title={modalVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
