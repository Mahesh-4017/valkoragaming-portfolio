import { ArrowRight, MapPin, Sparkles, Zap } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import GlitchText from "@/components/GlitchText";
import MotionReveal from "@/components/MotionReveal";
import { getSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: "Learn more about the creator, content style, and audience.",
};

export default async function AboutPage() {
  const { profile } = await getSiteData();
  const paragraphs = profile.bio.split(/\n+/).filter(Boolean);

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <MotionReveal className="lg:col-span-5">
          <div className="neon-border-glow bg-[#12121B] p-1.5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-gradient-to-br from-[#2E1065] via-[#12121B] to-[#083344]">
              {profile.avatar_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.avatar_url}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                  <div className="cyber-grid absolute inset-0 opacity-50" />
                  <span className="relative font-display text-7xl font-black neon-text">
                    {profile.name.slice(0, 1).toUpperCase()}
                  </span>
                  <p className="relative mt-4 text-xs tracking-[0.2em] text-[#A1A1BD] uppercase">
                    {profile.handle}
                  </p>
                </div>
              )}
            </div>
          </div>
        </MotionReveal>

        <div className="lg:col-span-7">
          <MotionReveal>
            <p className="text-xs font-bold tracking-[0.25em] text-[#22D3EE] uppercase">
              Creator Profile
            </p>
            <GlitchText
              text={`ABOUT ${profile.name.toUpperCase()}`}
              as="h1"
              className="font-display mt-2 text-3xl font-black tracking-wide text-white sm:text-5xl"
            />
            {profile.location && (
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-[#A1A1BD]">
                <MapPin className="h-4 w-4 text-[#8B5CF6]" />
                {profile.location}
              </p>
            )}
          </MotionReveal>

          <MotionReveal delay={0.1} className="mt-6 space-y-4 text-base leading-relaxed text-[#D4D4EB]">
            {paragraphs.length > 0 ? (
              paragraphs.map((p, i) => <p key={i}>{p}</p>)
            ) : (
              <p>{profile.intro}</p>
            )}
          </MotionReveal>

          <MotionReveal delay={0.16} className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="gamer-card p-5">
              <Zap className="h-5 w-5 text-[#22D3EE]" />
              <h2 className="mt-3 font-display text-sm font-bold tracking-wider text-white uppercase">
                YouTube Long-Form
              </h2>
              <p className="mt-1.5 text-sm text-[#A1A1BD]">
                High-retention gameplay stories, challenges, guides, and cinematic montages.
              </p>
            </div>
            <div className="gamer-card p-5">
              <Sparkles className="h-5 w-5 text-[#8B5CF6]" />
              <h2 className="mt-3 font-display text-sm font-bold tracking-wider text-white uppercase">
                Instagram Reels
              </h2>
              <p className="mt-1.5 text-sm text-[#A1A1BD]">
                Scroll-stopping vertical clips tuned for shares, saves, and brand recall.
              </p>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.22} className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-neon-primary text-sm">
              Work With Me
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/videos" className="btn-neon-cyan text-sm">
              Watch Videos
            </Link>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
