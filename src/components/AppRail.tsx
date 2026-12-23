"use client";

import {
  Bookmark,
  Clapperboard,
  Compass,
  Home,
  Lock,
  Mail,
  PlaySquare,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface AppRailProps {
  creatorName: string;
  handle: string;
  avatarUrl: string;
  isLive?: boolean;
}

const PRIMARY_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/videos", label: "Videos", icon: PlaySquare },
  { href: "/reels", label: "Reels", icon: Clapperboard },
  { href: "/channels", label: "Channels", icon: Compass },
  { href: "/about", label: "About", icon: User },
  { href: "/contact", label: "Contact", icon: Mail },
];

const MOBILE_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/videos", label: "Videos", icon: PlaySquare },
  { href: "/reels", label: "Reels", icon: Clapperboard },
  { href: "/channels", label: "Social", icon: Compass },
  { href: "/contact", label: "Deals", icon: Bookmark },
];

export default function AppRail({
  creatorName,
  handle,
  avatarUrl,
  isLive = false,
}: AppRailProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const brand = handle.replace(/^@/, "") || "ValkoraGaming";

  return (
    <>
      {/* Minimal Desktop Icon Rail */}
      <aside
        aria-label="Primary Sidebar"
        className="fixed top-0 bottom-0 left-0 z-40 hidden w-[72px] flex-col items-center justify-between border-r border-white/[0.08] bg-[#0B0B0E] py-6 lg:flex"
      >
        <div className="flex flex-col items-center gap-8">
          {/* Logo Mark */}
          <Link
            href="/"
            title={`${creatorName} — ${brand}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F4F5] font-display text-sm font-black text-[#09090B] transition hover:bg-white"
          >
            V
            {isLive && (
              <span className="live-dot absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B0B0E] bg-red-500" />
            )}
          </Link>

          {/* Navigation Icons */}
          <nav className="flex flex-col items-center gap-2.5">
            {PRIMARY_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
                    active
                      ? "bg-[#8B5CF6] text-white shadow-[0_8px_24px_-6px_rgba(139,92,246,0.75)]"
                      : "text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#F4F4F5]"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  <span className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg border border-white/10 bg-[#121216] px-2.5 py-1 text-[11px] font-medium text-[#F4F4F5] opacity-0 shadow-xl transition group-hover:opacity-100">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Actions */}
        <div className="flex flex-col items-center gap-3">
          <Link
            href="/admin"
            title="Admin Dashboard"
            aria-label="Admin Dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#A78BFA]"
          >
            <Lock className="h-4 w-4" />
          </Link>

          <Link
            href="/about"
            title={`${creatorName} (${brand})`}
            className="h-9 w-9 overflow-hidden rounded-full border border-white/20 bg-[#19191F] transition hover:border-[#A78BFA]"
          >
            {avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={avatarUrl} alt={creatorName} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-xs font-bold text-[#F4F4F5]">
                {creatorName.slice(0, 1).toUpperCase()}
              </span>
            )}
          </Link>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#0B0B0E]/95 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F5] font-display text-xs font-black text-[#09090B]">
            V
          </span>
          <span className="font-display text-sm font-bold tracking-wider text-[#F4F4F5]">
            {brand.toUpperCase()}
          </span>
        </Link>
        <Link
          href="/admin"
          aria-label="Admin Dashboard"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA]"
        >
          <Lock className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around border-t border-white/[0.08] bg-[#0B0B0E]/95 px-2 py-2 backdrop-blur-xl lg:hidden"
      >
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-medium transition ${
                active ? "text-[#A78BFA]" : "text-[#A1A1AA]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
