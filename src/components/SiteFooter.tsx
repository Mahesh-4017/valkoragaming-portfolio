"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ChannelItem, SiteProfile } from "@/lib/types";
import { safeHttpUrl } from "@/lib/youtube";

interface SiteFooterProps {
  profile: SiteProfile;
  channels: ChannelItem[];
}

export default function SiteFooter({ profile, channels }: SiteFooterProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const brand = profile.handle.replace(/^@/, "") || "ValkoraGaming";

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#09090B]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#A1A1AA] sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <span className="font-display font-bold tracking-wider text-[#F4F4F5]">
            {brand.toUpperCase()}
          </span>
          <span className="text-white/20">·</span>
          <span>© {new Date().getFullYear()} {profile.name}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {channels.slice(0, 4).map((ch) => (
            <a
              key={ch.id}
              href={safeHttpUrl(ch.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#F4F4F5]"
            >
              {ch.platform}
            </a>
          ))}
          <Link href="/contact" className="transition hover:text-[#A78BFA]">
            Brand Deals
          </Link>
          <Link href="/admin" className="transition hover:text-[#F4F4F5]">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
