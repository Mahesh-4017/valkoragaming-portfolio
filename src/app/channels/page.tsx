import {
  ArrowUpRight,
  Globe,
  Mail,
  MessageSquare,
  Radio,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InstagramIcon, XIcon, YouTubeIcon } from "@/components/BrandIcons";
import MotionReveal from "@/components/MotionReveal";
import { getSiteData } from "@/lib/data";
import type { ChannelItem } from "@/lib/types";
import { safeHttpUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Channels",
  description: "Connect with Bhavya (ValkoraGaming) across YouTube, Instagram, and all official platforms.",
};

function PlatformIcon({
  platform,
  className = "h-5 w-5",
}: {
  platform: string;
  className?: string;
}) {
  const p = platform.toLowerCase();
  if (p.includes("youtube")) return <YouTubeIcon className={className} />;
  if (p.includes("instagram")) return <InstagramIcon className={className} />;
  if (p.includes("discord")) return <MessageSquare className={className} />;
  if (p.includes("twitch") || p.includes("kick") || p.includes("live")) {
    return <Radio className={className} />;
  }
  if (p.includes("twitter") || p === "x" || p.startsWith("x ")) {
    return <XIcon className={className} />;
  }
  return <Globe className={className} />;
}

function getPlatformSubtext(platform: string): string {
  const p = platform.toLowerCase();
  if (p.includes("youtube")) return "Long-form videos, live streams & Shorts";
  if (p.includes("instagram")) return "Reels, highlights & behind-the-scenes";
  if (p.includes("twitch")) return "Live gameplay & interactive chat";
  if (p.includes("discord")) return "Community squad, customs & voice";
  if (p.includes("twitter") || p === "x" || p.startsWith("x ")) {
    return "Clips, announcements & updates";
  }
  return "Official verified creator link";
}

function renderSpotlightCard(ch: ChannelItem, variant: "light" | "dark", indexLabel: string) {
  const isLight = variant === "light";

  return (
    <a
      key={ch.id}
      href={safeHttpUrl(ch.url)}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[24px] p-7 transition duration-300 hover:-translate-y-1 ${
        isLight
          ? "bg-[#F4F4F5] text-[#09090B] hover:bg-white hover:shadow-[0_24px_60px_-20px_rgba(255,255,255,0.22)]"
          : "border border-[#8B5CF6]/35 bg-[#121216] text-[#F4F4F5] hover:border-[#A78BFA]/70 hover:shadow-[0_24px_60px_-20px_rgba(139,92,246,0.35)]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-4 -right-2 font-display text-[120px] font-black leading-none select-none transition ${
          isLight
            ? "text-[#09090B]/[0.05] group-hover:text-[#8B5CF6]/15"
            : "text-white/[0.04] group-hover:text-[#8B5CF6]/20"
        }`}
      >
        {indexLabel}
      </span>

      <div className="relative flex items-start justify-between gap-4">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
            isLight
              ? "bg-[#09090B] text-[#F4F4F5]"
              : "border border-white/15 bg-[#19191F] text-[#A78BFA]"
          }`}
        >
          <PlatformIcon platform={ch.platform} className="h-6 w-6" />
        </span>

        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full transition duration-300 group-hover:rotate-45 ${
            isLight
              ? "bg-[#8B5CF6] text-white"
              : "bg-[#F4F4F5] text-[#09090B]"
          }`}
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="relative mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold ${isLight ? "text-[#52525B]" : "text-[#A78BFA]"}`}>
            {ch.handle}
          </p>
          <h2 className="mt-1 font-display text-2xl font-black tracking-wide sm:text-3xl">
            {ch.platform}
          </h2>
          <p className={`mt-1 text-xs ${isLight ? "text-[#52525B]" : "text-[#A1A1AA]"}`}>
            {getPlatformSubtext(ch.platform)}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            isLight
              ? "bg-[#09090B]/[0.08] text-[#09090B]"
              : "border border-white/10 bg-white/[0.05] text-[#F4F4F5]"
          }`}
        >
          <Users className={`h-3.5 w-3.5 ${isLight ? "text-[#8B5CF6]" : "text-[#A78BFA]"}`} />
          {ch.followers || "Community"}
        </span>
      </div>
    </a>
  );
}

export default async function ChannelsPage() {
  const { profile, channels } = await getSiteData();
  const brand = profile.handle.replace(/^@/, "") || "ValkoraGaming";

  const ytChannel = channels.find((c) => c.platform.toLowerCase().includes("youtube"));
  const igChannel = channels.find((c) => c.platform.toLowerCase().includes("instagram"));

  const primary = channels.slice(0, 2);
  const secondary = channels.slice(2);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-24 sm:px-6 lg:py-10 lg:pb-16">
      {/* ── Editorial Hero Banner ── */}
      <MotionReveal>
        <section className="relative overflow-hidden rounded-[26px] border border-white/[0.1] bg-[#121216] p-7 sm:p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-city.jpg"
            alt="Atmospheric dark skyline"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 grayscale-[65%]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/75 to-[#8B5CF6]/20" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#19191F] sm:h-20 sm:w-20">
                {profile.avatar_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-3xl font-black text-[#F4F4F5]">
                    {profile.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>

              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#D4D4D8] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                  Official Social Hub · {channels.length}{" "}
                  {channels.length === 1 ? "Platform" : "Platforms"}
                </span>
                <h1 className="mt-3 font-display text-3xl font-black tracking-wide text-[#F4F4F5] sm:text-5xl">
                  Connect With <span className="neon-text">{brand}</span>
                </h1>
                <p className="mt-2 max-w-xl text-sm text-[#A1A1AA]">
                  Every verified profile where {profile.name} uploads videos, streams live, and connects with the community.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {ytChannel && (
                <a
                  href={safeHttpUrl(ytChannel.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-neon-primary px-5 py-2.5 text-xs"
                >
                  <YouTubeIcon className="h-4 w-4" />
                  Subscribe
                </a>
              )}
              {igChannel && (
                <a
                  href={safeHttpUrl(igChannel.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-neon-cyan px-5 py-2.5 text-xs"
                >
                  <InstagramIcon className="h-4 w-4" />
                  Follow
                </a>
              )}
            </div>
          </div>
        </section>
      </MotionReveal>

      {/* ── Empty State ── */}
      {channels.length === 0 ? (
        <div className="gamer-card mt-6 p-12 text-center">
          <p className="text-sm font-semibold text-[#F4F4F5]">No channels added yet</p>
          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            Add your social links in /admin → Channels and they&apos;ll appear here instantly.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {/* ── Top 2 Spotlight Cards (Light/Dark Contrast Pair) ── */}
          {primary.length > 0 && (
            <MotionReveal delay={0.05}>
              <div className="grid gap-5 md:grid-cols-2">
                {primary.map((ch, idx) =>
                  renderSpotlightCard(
                    ch,
                    idx === 0 ? "light" : "dark",
                    String(idx + 1).padStart(2, "0")
                  )
                )}
              </div>
            </MotionReveal>
          )}

          {/* ── Secondary Social Grid (Clean Dark Hairline Cards) ── */}
          {secondary.length > 0 && (
            <MotionReveal delay={0.1}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {secondary.map((ch, idx) => (
                  <a
                    key={ch.id}
                    href={safeHttpUrl(ch.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gamer-card group relative flex min-h-[168px] flex-col justify-between overflow-hidden p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 right-2 font-display text-7xl font-black text-white/[0.04] transition group-hover:text-[#8B5CF6]/20"
                    >
                      {String(idx + 3).padStart(2, "0")}
                    </span>

                    <div className="relative flex items-center justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#19191F] text-[#A78BFA] transition group-hover:border-[#8B5CF6]/50 group-hover:bg-[#8B5CF6] group-hover:text-white">
                        <PlatformIcon platform={ch.platform} className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#52525B] transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F4F4F5]" />
                    </div>

                    <div className="relative mt-6">
                      <h3 className="font-display text-lg font-bold text-[#F4F4F5]">
                        {ch.platform}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {ch.handle}
                        {ch.followers ? ` · ${ch.followers}` : ""}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </MotionReveal>
          )}
        </div>
      )}

      {/* ── Bottom Minimal Collab Bar ── */}
      <MotionReveal delay={0.14} className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-white/[0.08] bg-[#121216] px-6 py-5">
          <div>
            <p className="text-sm font-bold text-[#F4F4F5]">
              Collaborations & Brand Partnerships
            </p>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Reach out directly for sponsorships, integrations, and campaigns with {brand}.
            </p>
          </div>

          <Link href="/contact" className="btn-neon-primary px-5 py-2.5 text-xs">
            <Mail className="h-3.5 w-3.5" />
            Get in Touch
          </Link>
        </div>
      </MotionReveal>
    </div>
  );
}
