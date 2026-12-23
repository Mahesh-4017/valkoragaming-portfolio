"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { ExternalLink, Radio } from "lucide-react";
import { useEffect, useState } from "react";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase/config";
import type { LiveStatusData, SiteProfile } from "@/lib/types";
import { safeHttpUrl } from "@/lib/youtube";

interface LiveBannerProps {
  initialStatus: LiveStatusData;
}

export default function LiveBanner({ initialStatus }: LiveBannerProps) {
  const [status, setStatus] = useState<LiveStatusData>(initialStatus);

  useEffect(() => {
    setStatus(initialStatus);
  }, [initialStatus]);

  useEffect(() => {
    let active = true;

    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/live-status", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as LiveStatusData;
        if (active) setStatus(data);
      } catch {
        // Ignore transient network errors
      }
    };

    let unsubscribe: (() => void) | undefined;
    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseDb();
        unsubscribe = onSnapshot(
          doc(db, "site_profile", "main"),
          (snap) => {
            if (!active || !snap.exists()) return;
            const row = snap.data() as Partial<SiteProfile>;
            setStatus({
              is_live: Boolean(row.is_live),
              live_title: String(row.live_title ?? ""),
              live_url: String(row.live_url ?? ""),
            });
          },
          () => {
            // Firestore rules not published yet; fallback polling handles updates
          }
        );
      } catch {
        // Fallback polling below handles updates
      }
    }

    const timer = window.setInterval(fetchStatus, 45000);

    return () => {
      active = false;
      window.clearInterval(timer);
      unsubscribe?.();
    };
  }, []);

  if (!status.is_live) return null;

  const watchHref = safeHttpUrl(status.live_url);
  const hasUrl = watchHref !== "#";

  return (
    <div
      role="status"
      aria-live="polite"
      className="live-banner-bg relative z-50 border-b border-rose-300/40 text-white shadow-[0_6px_30px_rgba(255,46,136,0.45)]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2.5 sm:justify-between sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-0.5 text-[11px] font-bold tracking-[0.16em] uppercase">
            <span className="live-dot h-2 w-2 rounded-full bg-white" />
            LIVE NOW
          </span>
          <span className="truncate text-sm font-medium text-white/95">
            {status.live_title || "Stream is live right now!"}
          </span>
        </div>

        {hasUrl ? (
          <a
            href={watchHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-1 text-xs font-bold tracking-wider text-rose-700 uppercase shadow-lg transition hover:scale-105 hover:bg-rose-50"
          >
            <Radio className="h-3.5 w-3.5" />
            Watch
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-white/90 uppercase">
            <Radio className="h-3.5 w-3.5" />
            Streaming
          </span>
        )}
      </div>
    </div>
  );
}
