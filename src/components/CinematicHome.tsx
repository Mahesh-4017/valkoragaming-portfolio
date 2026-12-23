"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ChevronDown,
  Clapperboard,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  Gamepad2,
  Lock,
  Mail,
  MapPin,
  Palette,
  Server,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { GitHubIcon, InstagramIcon, LinkedInIcon, YouTubeIcon } from "./BrandIcons";
import ContactForm from "./ContactForm";
import GlitchText from "./GlitchText";
import MagneticButton from "./MagneticButton";
import ReelsGrid from "./ReelsGrid";
import SplashScreen from "./SplashScreen";
import TiltCard from "./TiltCard";
import VideoGrid from "./VideoGrid";
import {
  CHARACTER_ROLES,
  CHARACTER_STATS,
  EXPERIENCE_TIMELINE,
  MISSION_PROJECTS,
  SKILL_BRANCHES,
  SOCIAL_PRO_LINKS,
} from "@/lib/portfolio-data";
import type { ChannelItem, ReelItem, SiteProfile, VideoItem } from "@/lib/types";
import { safeHttpUrl } from "@/lib/youtube";

const NeonCore3D = dynamic(() => import("./NeonCore3D"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-64 rounded-full border border-[#A855F7]/30 bg-[#A855F7]/10 blur-xl sm:h-80 sm:w-80" />
  ),
});

interface CinematicHomeProps {
  profile: SiteProfile;
  videos: VideoItem[];
  reels: ReelItem[];
  channels: ChannelItem[];
}

function SkillIcon({ id }: { id: string }) {
  if (id === "frontend") return <Code2 className="h-5 w-5 text-[#00D9FF]" />;
  if (id === "mobile") return <Smartphone className="h-5 w-5 text-[#A855F7]" />;
  if (id === "styling") return <Palette className="h-5 w-5 text-[#FF2E88]" />;
  if (id === "backend") return <Server className="h-5 w-5 text-[#FF8C42]" />;
  return <Wrench className="h-5 w-5 text-[#00D9FF]" />;
}

const ACCENT_BORDER: Record<string, string> = {
  cyan: "border-[#00D9FF]/45 shadow-[0_0_24px_-10px_rgba(0,217,255,0.65)]",
  purple: "border-[#A855F7]/45 shadow-[0_0_24px_-10px_rgba(168,85,247,0.65)]",
  pink: "border-[#FF2E88]/45 shadow-[0_0_24px_-10px_rgba(255,46,136,0.65)]",
  orange: "border-[#FF8C42]/45 shadow-[0_0_24px_-10px_rgba(255,140,66,0.65)]",
};

const DIFFICULTY_BADGE: Record<string, string> = {
  LEGENDARY: "border-[#FF8C42]/60 bg-[#FF8C42]/15 text-[#FF8C42]",
  EPIC: "border-[#A855F7]/60 bg-[#A855F7]/15 text-[#A855F7]",
  RARE: "border-[#00D9FF]/60 bg-[#00D9FF]/15 text-[#00D9FF]",
};

export default function CinematicHome({
  profile,
  videos,
  reels,
  channels,
}: CinematicHomeProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  const youtubeChannel = channels.find((c) => c.platform.toLowerCase().includes("youtube"));
  const instagramChannel = channels.find((c) => c.platform.toLowerCase().includes("instagram"));
  const channelBrand = profile.handle.replace(/^@/, "") || "ValkoraGaming";

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Hero entrance timeline
      gsap.from(".hero-stagger", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Parallax city backdrop
      gsap.to(".hero-parallax-bg", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Section scroll reveals
      gsap.utils.toArray<HTMLElement>(".gsap-reveal").forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Experience timeline growing beam
      gsap.fromTo(
        ".timeline-beam",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: "#experience-timeline",
            start: "top 75%",
            end: "bottom 65%",
            scrub: true,
          },
        }
      );

      // Animated skill bar fills
      gsap.utils.toArray<HTMLElement>(".stat-fill").forEach((bar) => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.05,
            ease: "power2.out",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: bar,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const creatorStats = [
    { label: "Subscribers", value: profile.subscribers_stat, color: "text-[#00D9FF]" },
    { label: "Total Views", value: profile.views_stat, color: "text-[#A855F7]" },
    { label: "Reels Dropped", value: profile.reels_stat, color: "text-[#FF2E88]" },
    { label: "Brand Collabs", value: profile.collab_stat, color: "text-[#FF8C42]" },
  ];

  const paragraphs = profile.bio.split(/\n+/).filter(Boolean);

  return (
    <div ref={rootRef} className="overflow-x-hidden">
      <SplashScreen creatorName={channelBrand} />

      {/* ═══════════════════ 1. CINEMATIC HERO ═══════════════════ */}
      <section
        id="home"
        className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden bg-[#08090D]"
      >
        {/* Parallax GTA-inspired city backdrop */}
        <div className="hero-parallax-bg pointer-events-none absolute inset-0 -top-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-city.jpg"
            alt="Neon coastal city skyline at night"
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08090D] via-[#08090D]/72 to-[#08090D]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/55" />
        </div>

        {/* Atmospheric moving fog & neon light streaks */}
        <div className="fog-layer pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute inset-x-0 bottom-28 h-px overflow-hidden">
          <div className="neon-streak h-full w-1/3 bg-gradient-to-r from-transparent via-[#00D9FF] to-transparent" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-36 h-px overflow-hidden">
          <div className="neon-streak-delay h-full w-1/3 bg-gradient-to-r from-transparent via-[#FF2E88] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/45 bg-[#11131B]/80 px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-[#00D9FF] uppercase backdrop-blur-md">
              <Gamepad2 className="h-3.5 w-3.5 text-[#FF2E88]" />
              {profile.tagline}
            </div>

            <div className="hero-stagger mt-5">
              <p className="font-display text-xs font-bold tracking-[0.3em] text-[#FF8C42] uppercase sm:text-sm">
                {profile.handle} · OPEN WORLD EDITION
              </p>
              <GlitchText
                text={profile.name.toUpperCase()}
                active
                as="h1"
                className="font-display mt-2 text-5xl font-black tracking-[0.1em] text-[#F5F5F5] sm:text-7xl lg:text-8xl"
              />
              <p className="font-display mt-2 text-xl font-extrabold tracking-[0.14em] neon-text sm:text-2xl">
                {channelBrand.toUpperCase()}
              </p>
            </div>

            <p className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-[#D4D6E4] sm:text-lg">
              Building Digital Experiences Beyond Imagination.{" "}
              <span className="text-[#9296A5]">{profile.intro}</span>
            </p>

            {/* Primary GTA + Creator CTAs */}
            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton>
                <a href="#about" className="btn-neon-primary px-6 py-3.5 text-sm">
                  Explore My World
                  <ArrowRight className="h-4 w-4" />
                </a>
              </MagneticButton>
              <MagneticButton>
                <a href="#projects" className="btn-neon-cyan px-6 py-3.5 text-sm">
                  View Projects
                </a>
              </MagneticButton>
            </div>

            {/* Direct YouTube / Instagram links */}
            <div className="hero-stagger mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold">
              <a
                href={safeHttpUrl(youtubeChannel?.url || "https://www.youtube.com/@ValkoraGaming")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#F5F5F5]/90 transition hover:text-[#FF2E88]"
              >
                <YouTubeIcon className="h-4 w-4 text-[#FF2E88]" />
                YouTube: {channelBrand}
              </a>
              <a
                href={safeHttpUrl(instagramChannel?.url || "https://www.instagram.com/valkoragaming/")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#F5F5F5]/90 transition hover:text-[#00D9FF]"
              >
                <InstagramIcon className="h-4 w-4 text-[#00D9FF]" />
                Instagram: @{channelBrand.toLowerCase()}
              </a>
            </div>
          </div>

          {/* Right side: Floating 3D WebGL core + Creator Card */}
          <div className="hero-stagger relative flex flex-col items-center justify-center lg:col-span-5">
            <div className="relative flex h-72 w-72 items-center justify-center sm:h-96 sm:w-96">
              <NeonCore3D className="absolute inset-0 h-full w-full" />
              <div className="neon-border-glow relative z-10 h-44 w-44 overflow-hidden bg-[#11131B]/85 p-1 shadow-[0_0_50px_rgba(168,85,247,0.45)] sm:h-52 sm:w-52">
                {profile.avatar_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="h-full w-full rounded-[16px] object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-[16px] bg-gradient-to-br from-[#A855F7]/30 via-[#11131B] to-[#00D9FF]/25 text-center">
                    <span className="font-display text-5xl font-black neon-text">
                      {profile.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="mt-2 text-[10px] font-bold tracking-[0.2em] text-[#00D9FF] uppercase">
                      {channelBrand}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#A855F7]/40 bg-[#11131B]/85 px-4 py-1.5 text-[11px] font-semibold text-[#F5F5F5] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#FF8C42]" />
              {profile.availability_text}
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <a
          href="#about"
          aria-label="Scroll to Character Profile"
          className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-bold tracking-[0.28em] text-[#9296A5] uppercase transition hover:text-[#00D9FF]"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce text-[#00D9FF]" />
        </a>
      </section>

      {/* Creator HUD Stats Strip */}
      <section className="relative border-y border-[#A855F7]/20 bg-[#11131B]/75 py-8 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 md:grid-cols-4">
          {creatorStats.map((stat) => (
            <div key={stat.label} className="gsap-reveal text-center">
              <p className={`font-display text-2xl font-black sm:text-3xl ${stat.color}`}>
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] font-semibold tracking-[0.2em] text-[#9296A5] uppercase">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════ 2. ABOUT — CHARACTER PROFILE ═══════════════════ */}
      <section id="about" className="relative py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(168,85,247,0.16),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="gsap-reveal mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.28em] text-[#00D9FF] uppercase">
                PLAYER // 01 — CHARACTER PROFILE
              </p>
              <h2 className="font-display mt-2 text-3xl font-black tracking-wide text-[#F5F5F5] sm:text-5xl">
                About <span className="neon-text">{profile.name}</span>
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF2E88]/45 bg-[#FF2E88]/10 px-3.5 py-1 text-xs font-semibold text-[#FF2E88]">
              <MapPin className="h-3.5 w-3.5" />
              {profile.location}
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Bio & Role Cards */}
            <div className="space-y-6 lg:col-span-7">
              <div className="gsap-reveal gamer-card p-6 sm:p-8">
                <div className="space-y-4 text-sm leading-relaxed text-[#D4D6E4] sm:text-base">
                  {paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {CHARACTER_ROLES.map((role) => (
                  <div key={role.title} className="gsap-reveal gamer-card p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[11px] font-bold tracking-[0.18em] text-[#FF8C42]">
                        {role.tier}
                      </span>
                      <Cpu className="h-4 w-4 text-[#00D9FF]" />
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-[#F5F5F5]">
                      {role.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9296A5]">
                      {role.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Gaming Stat Bars */}
            <div className="gsap-reveal neon-border-glow bg-[#11131B]/90 p-6 sm:p-8 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-black tracking-wider text-[#F5F5F5] uppercase">
                  Core Attributes
                </h3>
                <span className="rounded-md border border-[#00D9FF]/40 bg-[#00D9FF]/10 px-2 py-0.5 font-display text-[10px] font-bold text-[#00D9FF]">
                  RANK S
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {CHARACTER_STATS.map((stat) => (
                  <div key={stat.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#F5F5F5]">{stat.label}</span>
                      <span className="font-display text-[#00D9FF]">{stat.level}/100</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#08090D] p-[2px]">
                      <div
                        className={`stat-fill h-full rounded-full bg-gradient-to-r ${stat.widthClass} ${stat.barClass} shadow-[0_0_12px_rgba(0,217,255,0.45)]`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                <span className="rounded-lg border border-white/10 bg-[#08090D] px-3 py-1.5 text-[11px] font-semibold text-[#A855F7]">
                  #ValkoraGaming
                </span>
                <span className="rounded-lg border border-white/10 bg-[#08090D] px-3 py-1.5 text-[11px] font-semibold text-[#00D9FF]">
                  #ReactNative
                </span>
                <span className="rounded-lg border border-white/10 bg-[#08090D] px-3 py-1.5 text-[11px] font-semibold text-[#FF2E88]">
                  #NextJS
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ 3. SKILLS — RPG SKILL TREE ═══════════════════ */}
      <section id="skills" className="relative bg-[#11131B]/50 py-24">
        <div className="pointer-events-none absolute inset-0 cyber-grid opacity-35" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="gsap-reveal mb-12 text-center">
            <p className="font-display text-xs font-bold tracking-[0.28em] text-[#A855F7] uppercase">
              ABILITY MATRIX // UNLOCKED
            </p>
            <h2 className="font-display mt-2 text-3xl font-black tracking-wide text-[#F5F5F5] sm:text-5xl">
              Gaming <span className="neon-text">Skill Tree</span>
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SKILL_BRANCHES.map((branch) => (
              <div
                key={branch.id}
                className={`gsap-reveal gamer-card relative p-6 ${ACCENT_BORDER[branch.accent]}`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#08090D]">
                      <SkillIcon id={branch.id} />
                    </span>
                    <div>
                      <p className="font-display text-[10px] font-bold tracking-[0.2em] text-[#9296A5]">
                        {branch.code}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#F5F5F5]">
                        {branch.category}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="relative mt-5 space-y-4 pl-5">
                  <span className="skill-connector absolute top-2 bottom-2 left-1.5 w-0.5 rounded-full" />
                  {branch.skills.map((skill) => (
                    <div key={skill.name} className="relative">
                      <span className="absolute top-2 -left-[18px] h-2.5 w-2.5 rounded-full border border-[#00D9FF] bg-[#08090D] shadow-[0_0_10px_#00D9FF]" />
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#F5F5F5]">{skill.name}</span>
                        <span className="inline-flex items-center gap-1 font-display text-[10px] text-[#00D9FF]">
                          <Lock className="h-2.5 w-2.5 text-[#A855F7]" />
                          {skill.status}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#08090D]">
                        <div
                          className={`stat-fill h-full rounded-full bg-gradient-to-r from-[#A855F7] via-[#00D9FF] to-[#FF2E88] ${skill.widthClass}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 4. PROJECTS — MISSION SELECTION ═══════════════════ */}
      <section id="projects" className="relative py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(0,217,255,0.14),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="gsap-reveal mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.28em] text-[#FF2E88] uppercase">
                SELECT MISSION // PORTFOLIO
              </p>
              <h2 className="font-display mt-2 text-3xl font-black tracking-wide text-[#F5F5F5] sm:text-5xl">
                Featured <span className="neon-text-sunset">Missions</span>
              </h2>
            </div>
            <p className="text-xs font-medium tracking-wider text-[#9296A5] uppercase">
              Swipe horizontally on mobile or hover to tilt →
            </p>
          </div>

          {/* Horizontal scrolling mission gallery */}
          <div className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 lg:grid lg:grid-cols-2 lg:overflow-visible">
            {MISSION_PROJECTS.map((project) => (
              <TiltCard
                key={project.id}
                className="min-w-[85vw] snap-center sm:min-w-[420px] lg:min-w-0"
              >
                <article className="gamer-card flex h-full flex-col overflow-hidden">
                  <div
                    className={`relative flex h-48 flex-col justify-between bg-gradient-to-br p-6 ${project.gradientClass}`}
                  >
                    <div className="cyber-grid absolute inset-0 opacity-45" />
                    <div className="relative flex items-center justify-between">
                      <span className="font-display text-xs font-bold tracking-[0.24em] text-[#F5F5F5]/90">
                        {project.missionCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-display text-[10px] font-bold tracking-widest ${DIFFICULTY_BADGE[project.difficulty]}`}
                      >
                        {project.difficulty}
                      </span>
                    </div>
                    <h3 className="relative font-display text-xl font-black leading-tight text-white sm:text-2xl">
                      {project.title}
                    </h3>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-sm leading-relaxed text-[#9296A5]">
                      {project.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-lg border border-white/10 bg-[#08090D] px-2.5 py-1 text-[11px] font-semibold text-[#00D9FF]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3 pt-2">
                      <Link
                        href={project.liveUrl}
                        className="btn-neon-primary px-4 py-2 text-xs"
                      >
                        Live Demo
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-neon-cyan px-4 py-2 text-xs"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    </div>
                  </div>
                </article>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 5. EXPERIENCE — MISSION TIMELINE ═══════════════════ */}
      <section id="experience" className="relative bg-[#11131B]/55 py-24">
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <div className="gsap-reveal mb-14 text-center">
            <p className="font-display text-xs font-bold tracking-[0.28em] text-[#FF8C42] uppercase">
              CAMPAIGN LOG // JOURNEY
            </p>
            <h2 className="font-display mt-2 text-3xl font-black tracking-wide text-[#F5F5F5] sm:text-5xl">
              Career <span className="neon-text">Experience</span>
            </h2>
          </div>

          <div id="experience-timeline" className="relative space-y-10 pl-8 sm:pl-12">
            <span className="absolute top-2 bottom-2 left-2.5 w-0.5 bg-white/10 sm:left-4" />
            <span className="timeline-beam absolute top-2 bottom-2 left-2.5 w-0.5 bg-gradient-to-b from-[#A855F7] via-[#00D9FF] to-[#FF2E88] shadow-[0_0_16px_#00D9FF] sm:left-4" />

            {EXPERIENCE_TIMELINE.map((exp) => (
              <div key={exp.id} className="gsap-reveal relative">
                <span className="absolute top-6 -left-[27px] h-4 w-4 rounded-full border-2 border-[#00D9FF] bg-[#08090D] shadow-[0_0_16px_#00D9FF] sm:-left-[39px]" />
                <article className="gamer-card p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-[11px] font-bold tracking-[0.2em] text-[#FF8C42]">
                      {exp.chapter}
                    </span>
                    <span className="rounded-full border border-[#A855F7]/40 bg-[#A855F7]/15 px-3 py-0.5 text-xs font-semibold text-[#F5F5F5]">
                      {exp.period}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#F5F5F5]">
                    {exp.role}
                  </h3>
                  <p className="text-sm font-semibold text-[#00D9FF]">{exp.company}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#9296A5]">{exp.summary}</p>
                  <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#D4D6E4]">
                    {exp.achievements.map((a) => (
                      <li key={a} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF2E88]" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {exp.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/10 bg-[#08090D] px-2.5 py-1 text-[11px] font-medium text-[#A855F7]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 6. VALKORAGAMING VIDEOS & REELS ═══════════════════ */}
      <section className="relative py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="gsap-reveal mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.28em] text-[#00D9FF] uppercase">
                {channelBrand.toUpperCase()} // YOUTUBE
              </p>
              <h2 className="font-display mt-2 text-3xl font-black tracking-wide text-[#F5F5F5] sm:text-4xl">
                Latest <span className="neon-text">Videos</span>
              </h2>
            </div>
            <Link
              href="/videos"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00D9FF] transition hover:text-white"
            >
              All Videos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <VideoGrid videos={videos.slice(0, 3)} showFilters={false} />

          <div className="gsap-reveal mt-20 mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.28em] text-[#FF2E88] uppercase">
                {channelBrand.toUpperCase()} // INSTAGRAM
              </p>
              <h2 className="font-display mt-2 flex items-center gap-3 text-3xl font-black tracking-wide text-[#F5F5F5] sm:text-4xl">
                <Clapperboard className="h-7 w-7 text-[#FF2E88]" />
                Viral <span className="neon-text-sunset">Reels</span>
              </h2>
            </div>
            <Link
              href="/reels"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00D9FF] transition hover:text-white"
            >
              All Reels
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ReelsGrid reels={reels.slice(0, 4)} />
        </div>
      </section>

      {/* ═══════════════════ 7. CONTACT — MISSION COMPLETE ═══════════════════ */}
      <section id="contact" className="relative overflow-hidden py-24">
        <div className="pointer-events-none absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/contact-city.jpg"
            alt="Futuristic sunset city horizon"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/80 to-[#08090D]" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="gsap-reveal mb-12 text-center">
            <p className="font-display text-xs font-bold tracking-[0.3em] text-[#FF8C42] uppercase">
              MISSION COMPLETE // FINAL CHECKPOINT
            </p>
            <h2 className="font-display mt-3 text-3xl font-black tracking-wide text-[#F5F5F5] sm:text-5xl">
              LET&apos;S BUILD SOMETHING <span className="neon-text-sunset">LEGENDARY</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-[#D4D6E4] sm:text-base">
              {profile.brand_pitch}
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="gsap-reveal space-y-4 lg:col-span-5">
              <a
                href={`mailto:${profile.contact_email}`}
                className="gamer-card flex items-center gap-4 p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00D9FF]/45 bg-[#00D9FF]/12 text-[#00D9FF]">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-[#9296A5] uppercase">
                    Email
                  </p>
                  <p className="truncate text-sm font-semibold text-[#F5F5F5]">
                    {profile.contact_email}
                  </p>
                </div>
              </a>

              <a
                href={SOCIAL_PRO_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="gamer-card flex items-center gap-4 p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#A855F7]/45 bg-[#A855F7]/15 text-[#A855F7]">
                  <LinkedInIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-[#9296A5] uppercase">
                    LinkedIn
                  </p>
                  <p className="text-sm font-semibold text-[#F5F5F5]">Connect professionally</p>
                </div>
              </a>

              <a
                href={SOCIAL_PRO_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="gamer-card flex items-center gap-4 p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FF2E88]/45 bg-[#FF2E88]/12 text-[#FF2E88]">
                  <GitHubIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-[#9296A5] uppercase">
                    GitHub
                  </p>
                  <p className="text-sm font-semibold text-[#F5F5F5]">Explore repositories</p>
                </div>
              </a>

              <Link
                href={SOCIAL_PRO_LINKS.resume}
                className="btn-neon-cyan w-full py-3.5 text-sm"
              >
                <Download className="h-4 w-4" />
                Request Resume / Media Kit
              </Link>
            </div>

            <div className="gsap-reveal lg:col-span-7">
              <ContactForm fallbackEmail={profile.contact_email} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
