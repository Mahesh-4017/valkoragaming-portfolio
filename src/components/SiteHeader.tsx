"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Lock, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface SiteHeaderProps {
  creatorName: string;
  handle: string;
  isLive?: boolean;
}

const HOME_ANCHORS = [
  { href: "/#home", id: "home", label: "Home" },
  { href: "/#about", id: "about", label: "About" },
  { href: "/#skills", id: "skills", label: "Skills" },
  { href: "/#projects", id: "projects", label: "Projects" },
  { href: "/#experience", id: "experience", label: "Experience" },
  { href: "/videos", id: "videos", label: "Videos" },
  { href: "/reels", id: "reels", label: "Reels" },
  { href: "/#contact", id: "contact", label: "Contact" },
];

export default function SiteHeader({ creatorName, handle, isLive = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    if (pathname !== "/") return;
    const ids = ["home", "about", "skills", "projects", "experience", "contact"];
    const onScroll = () => {
      const y = window.scrollY + 180;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= y) {
          setActiveSection(ids[i]);
          return;
        }
      }
      setActiveSection("home");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#A855F7]/20 bg-[#08090D]/65 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-display text-sm font-black tracking-[0.14em] text-white sm:text-base"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#A855F7] via-[#FF2E88] to-[#00D9FF] text-xs font-black text-white shadow-[0_0_20px_rgba(168,85,247,0.65)] transition group-hover:scale-105">
            V
          </span>
          <span className="flex flex-col leading-none">
            <span className="neon-text">{handle.replace(/^@/, "").toUpperCase()}</span>
            <span className="mt-0.5 text-[9px] font-medium tracking-[0.22em] text-[#9296A5]">
              {creatorName.toUpperCase()}
            </span>
          </span>
          {isLive && (
            <span className="ml-1 hidden items-center gap-1 rounded-full border border-[#FF2E88]/70 bg-[#FF2E88]/15 px-2 py-0.5 text-[10px] font-bold tracking-widest text-[#FF2E88] sm:inline-flex">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#FF2E88]" />
              LIVE
            </span>
          )}
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary navigation">
          {HOME_ANCHORS.map((link) => {
            const isRoute = !link.href.startsWith("/#");
            const active = isRoute
              ? pathname.startsWith(link.href)
              : pathname === "/" && activeSection === link.id;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-lg px-3 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                  active ? "text-white" : "text-[#9296A5] hover:text-white"
                }`}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute right-2.5 bottom-0.5 left-2.5 h-[2px] rounded-full bg-gradient-to-r from-[#A855F7] via-[#00D9FF] to-[#FF2E88] shadow-[0_0_12px_#00D9FF]"
                  />
                )}
              </Link>
            );
          })}
          <Link
            href="/admin"
            title="Admin Dashboard"
            className="ml-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#9296A5] transition hover:border-[#A855F7]/70 hover:bg-[#A855F7]/15 hover:text-[#00D9FF]"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#A855F7]/35 bg-[#11131B] text-white lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-t border-[#A855F7]/20 bg-[#08090D]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 px-4 py-4">
              {HOME_ANCHORS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#11131B]/80 px-3.5 py-2.5 text-center text-xs font-semibold tracking-wider text-[#F5F5F5] uppercase transition hover:border-[#00D9FF]/60 hover:text-[#00D9FF]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/channels"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-white/10 bg-[#11131B]/80 px-3.5 py-2.5 text-center text-xs font-semibold tracking-wider text-[#A855F7] uppercase"
              >
                Channels
              </Link>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#A855F7]/40 bg-[#A855F7]/15 px-3.5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase"
              >
                <Lock className="h-3.5 w-3.5" />
                Admin
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
