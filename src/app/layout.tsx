import type { Metadata } from "next";
import { Inter, Orbitron } from "next/font/google";
import "./globals.css";
import AiAssistantWidget from "@/components/AiAssistantWidget";
import AppRail from "@/components/AppRail";
import AppShell from "@/components/AppShell";
import CustomCursor from "@/components/CustomCursor";
import LiveBanner from "@/components/LiveBanner";
import PageViewTracker from "@/components/PageViewTracker";
import ParticleBackground from "@/components/ParticleBackground";
import SiteFooter from "@/components/SiteFooter";
import { getSiteData } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-orbitron",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteData();
  const brand = profile.handle.replace(/^@/, "") || "ValkoraGaming";
  return {
    title: {
      default: `${profile.name} | ${brand} — Developer & Creator`,
      template: `%s | ${profile.name} (${brand})`,
    },
    description: profile.intro || profile.tagline,
    openGraph: {
      type: "website",
      title: `${profile.name} | ${brand}`,
      description: profile.tagline,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, channels } = await getSiteData();

  return (
    <html lang="en" className={`${inter.variable} ${orbitron.variable}`}>
      <body className="bg-[#09090B] text-[#F4F4F5] antialiased">
        <CustomCursor />
        <PageViewTracker />
        <ParticleBackground />
        <div className="pointer-events-none fixed inset-0 z-0 noise-overlay opacity-35" />

        <AppRail
          creatorName={profile.name}
          handle={profile.handle}
          avatarUrl={profile.avatar_url}
          isLive={profile.is_live}
        />

        <AppShell>
          <LiveBanner
            initialStatus={{
              is_live: profile.is_live,
              live_title: profile.live_title,
              live_url: profile.live_url,
            }}
          />
          <main className="min-h-[calc(100vh-10rem)]">{children}</main>
          <SiteFooter profile={profile} channels={channels} />
        </AppShell>

        <AiAssistantWidget />
      </body>
    </html>
  );
}
