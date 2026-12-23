"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import GlitchText from "./GlitchText";

interface SplashScreenProps {
  creatorName: string;
}

const BOOT_STEPS = [
  { at: 0, label: "INITIALIZING CORE..." },
  { at: 28, label: "LOADING STREAM ASSETS..." },
  { at: 62, label: "SYNCING NEON GRID..." },
  { at: 88, label: "READY TO DROP IN" },
];

export default function SplashScreen({ creatorName }: SplashScreenProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(false);
      return;
    }

    const storageKey = "creator_splash_seen_v1";
    try {
      if (window.sessionStorage.getItem(storageKey) === "1") {
        setVisible(false);
        return;
      }
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // Proceed even if sessionStorage is unavailable.
    }

    const totalMs = 2400;
    const started = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - started;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);

      if (elapsed < totalMs) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setVisible(false), 260);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const currentLabel =
    [...BOOT_STEPS].reverse().find((s) => progress >= s.at)?.label ?? "BOOTING...";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#0A0A0F] px-6"
          aria-label="Loading screen"
        >
          {/* Ambient neon glow orbs */}
          <div className="pointer-events-none absolute inset-0 cyber-grid opacity-55" />
          <div className="pointer-events-none absolute inset-0 scanlines opacity-35" />
          <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#8B5CF6]/18 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-white/[0.06] blur-[120px]" />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex w-full max-w-md flex-col items-center text-center"
          >
            {/* Corner HUD bracket accents */}
            <div className="relative px-8 py-6">
              <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#A78BFA]" />
              <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-white/40" />
              <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white/40" />
              <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#A78BFA]" />

              <p className="mb-2 text-[11px] font-semibold tracking-[0.38em] text-[#A78BFA] uppercase">
                Loading
              </p>
              <GlitchText
                text={creatorName.toUpperCase()}
                active
                as="h1"
                className="font-display text-5xl font-black tracking-[0.14em] text-white sm:text-6xl"
              />
            </div>

            {/* Gaming progress bar */}
            <div className="mt-8 w-full">
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold tracking-[0.2em] uppercase">
                <span className="text-[#A1A1AA]">{currentLabel}</span>
                <span className="font-display text-[#F4F4F5]">{progress}%</span>
              </div>

              <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-white/10 bg-[#121216] p-[2px]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#F4F4F5] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-3 flex justify-center gap-1.5">
                {Array.from({ length: 12 }).map((_, i) => {
                  const active = progress >= ((i + 1) / 12) * 100;
                  return (
                    <span
                      key={i}
                      className={`h-1 w-3 rounded-[2px] transition-colors duration-150 ${
                        active ? (i % 2 === 0 ? "bg-[#F4F4F5]" : "bg-[#8B5CF6]") : "bg-white/10"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setVisible(false)}
              className="mt-7 text-[11px] tracking-[0.22em] text-[#A1A1BD]/70 uppercase transition hover:text-[#22D3EE]"
            >
              Skip →
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
