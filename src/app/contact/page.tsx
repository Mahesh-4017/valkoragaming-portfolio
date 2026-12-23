import { ArrowUpRight, Mail, MapPin, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import MotionReveal from "@/components/MotionReveal";
import { getSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach out for brand deals, sponsorships, and collaborations.",
};

export default async function ContactPage() {
  const { profile } = await getSiteData();
  const brand = profile.handle.replace(/^@/, "") || "ValkoraGaming";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-24 sm:px-6 lg:py-10 lg:pb-16">
      {/* ── Matching Editorial Banner ── */}
      <MotionReveal>
        <section className="relative overflow-hidden rounded-[26px] border border-white/[0.1] bg-[#121216] p-7 sm:p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-city.jpg"
            alt="Dark atmospheric skyline"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 grayscale-[65%]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/80 to-[#8B5CF6]/20" />

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#D4D4D8] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                Business & Sponsorships
              </span>
              <h1 className="mt-3 font-display text-3xl font-black tracking-wide text-[#F4F4F5] sm:text-5xl">
                Contact <span className="neon-text">{brand}</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#A1A1AA]">
                For YouTube integrations, Shorts/Reels campaigns, and gaming brand partnerships.
              </p>
            </div>

            <a
              href={`mailto:${profile.contact_email}`}
              className="btn-neon-primary w-fit px-5 py-2.5 text-xs"
            >
              <Mail className="h-4 w-4" />
              {profile.contact_email}
            </a>
          </div>
        </section>
      </MotionReveal>

      {/* ── Bento Layout: Direct Info + Clean Form ── */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <MotionReveal delay={0.05} className="flex flex-col gap-4 lg:col-span-5">
          {/* Light Inverted Direct Email Card */}
          <a
            href={`mailto:${profile.contact_email}`}
            className="group flex flex-1 flex-col justify-between rounded-[24px] bg-[#F4F4F5] p-6 text-[#09090B] transition duration-200 hover:-translate-y-0.5 hover:bg-white"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#09090B] text-[#F4F4F5]">
                <Mail className="h-5 w-5" />
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8B5CF6] text-white transition group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-8">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#52525B] uppercase">
                Direct Email
              </p>
              <p className="mt-1 truncate text-lg font-bold text-[#09090B]">
                {profile.contact_email}
              </p>
              <p className="mt-1 text-xs text-[#52525B]">
                Fastest way to reach {profile.name} directly.
              </p>
            </div>
          </a>

          {/* Compact Meta Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="gamer-card p-5">
              <MapPin className="h-4 w-4 text-[#A78BFA]" />
              <p className="mt-3 text-[10px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                Region
              </p>
              <p className="mt-1 text-xs font-semibold text-[#F4F4F5]">
                {profile.location || "Worldwide"}
              </p>
            </div>

            <div className="gamer-card p-5">
              <ShieldCheck className="h-4 w-4 text-[#A78BFA]" />
              <p className="mt-3 text-[10px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                Response
              </p>
              <p className="mt-1 text-xs font-semibold text-[#F4F4F5]">
                Within 24 hours
              </p>
            </div>
          </div>

          <Link
            href="/channels"
            className="gamer-card flex items-center justify-between px-5 py-4 text-xs font-semibold text-[#F4F4F5]"
          >
            <span>Prefer DMs? View all official channels</span>
            <ArrowUpRight className="h-4 w-4 text-[#A78BFA]" />
          </Link>
        </MotionReveal>

        <MotionReveal delay={0.1} className="lg:col-span-7">
          <ContactForm fallbackEmail={profile.contact_email} />
        </MotionReveal>
      </div>
    </div>
  );
}
