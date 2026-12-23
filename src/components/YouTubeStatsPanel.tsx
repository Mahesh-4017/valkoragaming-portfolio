"use client";

import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Heart,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { ReelItem, VideoItem } from "@/lib/types";
import { extractYouTubeId, safeHttpUrl } from "@/lib/youtube";

interface YouTubeVideoStats {
  youtube_id: string;
  title: string;
  thumbnail_url: string;
  views: number;
  likes: number;
  comments: number;
  published_at: string;
}

interface YouTubeStatsApiResponse {
  configured?: boolean;
  error?: string;
  items?: YouTubeVideoStats[];
  synced_at?: string;
}

interface YouTubeStatsPanelProps {
  videos: VideoItem[];
  reels: ReelItem[];
  onApplyViewCounts: (updates: { videoId: string; viewsLabel: string }[]) => Promise<void>;
  notify: (type: "ok" | "err", text: string) => void;
}

function formatCompact(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M views`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K views`;
  return `${num.toLocaleString()} views`;
}

export default function YouTubeStatsPanel({
  videos,
  reels,
  onApplyViewCounts,
  notify,
}: YouTubeStatsPanelProps) {
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<YouTubeVideoStats[]>([]);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [intervalMs, setIntervalMs] = useState<number>(60000);

  const [lookupUrl, setLookupUrl] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<YouTubeVideoStats | null>(null);

  const allYouTubeIds = useMemo(() => {
    const ids = new Set<string>();
    for (const v of videos) {
      if (v.youtube_id) ids.add(v.youtube_id);
      const parsed = extractYouTubeId(v.url);
      if (parsed) ids.add(parsed);
    }
    for (const r of reels) {
      const parsed = extractYouTubeId(r.url);
      if (parsed) ids.add(parsed);
    }
    return [...ids];
  }, [videos, reels]);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = allYouTubeIds.length > 0 ? `?ids=${encodeURIComponent(allYouTubeIds.join(","))}` : "";
      const res = await fetch(`/api/youtube-stats${qs}`, { cache: "no-store" });
      const data = (await res.json()) as YouTubeStatsApiResponse;

      if (data.configured === false) {
        setConfigured(false);
        setError(data.error ?? "YOUTUBE_API_KEY not configured.");
        return;
      }

      setConfigured(true);
      if (data.error) {
        setError(data.error);
        return;
      }

      setItems(data.items ?? []);
      setLastSynced(data.synced_at ?? new Date().toISOString());
    } catch {
      setError("Could not fetch live YouTube stats.");
    } finally {
      setLoading(false);
    }
  }, [allYouTubeIds]);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (!configured || intervalMs <= 0) return;
    const timer = window.setInterval(() => {
      void fetchStats();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [configured, intervalMs, fetchStats]);

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    if (!lookupUrl.trim()) return;
    setLookupLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/youtube-stats?url=${encodeURIComponent(lookupUrl.trim())}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as YouTubeStatsApiResponse;
      if (data.configured === false) {
        setConfigured(false);
        setError(data.error ?? "YOUTUBE_API_KEY not configured.");
        return;
      }
      if (data.error || !data.items || data.items.length === 0) {
        notify("err", data.error || "Video not found on YouTube.");
        return;
      }
      setLookupResult(data.items[0]);
      notify("ok", "Live YouTube stats loaded!");
    } catch {
      notify("err", "Lookup failed.");
    } finally {
      setLookupLoading(false);
    }
  };

  const totals = useMemo(() => {
    return items.reduce(
      (acc, it) => ({
        views: acc.views + it.views,
        likes: acc.likes + it.likes,
        comments: acc.comments + it.comments,
      }),
      { views: 0, likes: 0, comments: 0 }
    );
  }, [items]);

  const handleSyncToSite = async () => {
    const statMap = new Map(items.map((it) => [it.youtube_id, it]));
    const updates = videos
      .map((v) => {
        const stat = statMap.get(v.youtube_id);
        if (!stat) return null;
        return { videoId: v.id, viewsLabel: formatCompact(stat.views) };
      })
      .filter((u): u is { videoId: string; viewsLabel: string } => Boolean(u));

    if (updates.length === 0) {
      notify("err", "No matching saved videos to update.");
      return;
    }

    setApplying(true);
    try {
      await onApplyViewCounts(updates);
      notify("ok", `Updated view counts on ${updates.length} videos!`);
    } finally {
      setApplying(false);
    }
  };

  const copyDynamicTitle = (item: YouTubeVideoStats) => {
    const text = `This video has ${item.views.toLocaleString()} views!`;
    void navigator.clipboard.writeText(text);
    notify("ok", "Dynamic title copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black text-white">
            YouTube Live <span className="neon-text">Counter</span>
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            Real-time views, likes, and comments from YouTube Data API v3
            {lastSynced ? ` · Updated ${new Date(lastSynced).toLocaleTimeString()}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={intervalMs}
            onChange={(e) => setIntervalMs(Number(e.target.value))}
            aria-label="Auto-refresh interval"
            className="rounded-xl border border-white/10 bg-[#121216] px-3 py-2 text-xs font-medium text-[#F4F4F5] outline-none focus:border-[#8B5CF6]"
          >
            <option value={0}>Auto: Off</option>
            <option value={30000}>Auto: 30s</option>
            <option value={60000}>Auto: 60s</option>
            <option value={120000}>Auto: 2m</option>
          </select>

          <button
            type="button"
            onClick={() => void fetchStats()}
            disabled={loading}
            className="btn-neon-cyan px-4 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Sync Now
          </button>

          {configured && items.length > 0 && videos.length > 0 && (
            <button
              type="button"
              onClick={handleSyncToSite}
              disabled={applying}
              className="btn-neon-primary px-4 py-2 text-xs"
            >
              {applying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Save Views to Site
            </button>
          )}
        </div>
      </div>

      {/* Setup Card if YOUTUBE_API_KEY missing */}
      {!configured && (
        <div className="rounded-2xl border border-[#8B5CF6]/40 bg-[#121216] p-6">
          <p className="text-sm font-bold text-[#F4F4F5]">
            One-time setup: Add your free YouTube Data API v3 Key
          </p>
          <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#A1A1AA]">
            <li>
              1. Open{" "}
              <a
                href="https://console.cloud.google.com/apis/library/youtube.googleapis.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A78BFA] underline"
              >
                Google Cloud Console → YouTube Data API v3
              </a>{" "}
              and click <strong className="text-[#F4F4F5]">Enable</strong>.
            </li>
            <li>
              2. Go to <strong className="text-[#F4F4F5]">Credentials → Create Credentials → API key</strong>.
            </li>
            <li>
              3. Paste it into your <code className="rounded bg-black/60 px-1.5 py-0.5 text-[#F4F4F5]">.env.local</code> file:
              <code className="mt-1 block rounded-lg bg-black/60 px-3 py-2 text-[#A78BFA]">
                YOUTUBE_API_KEY=AIza...your_key_here
              </code>
            </li>
            <li>4. Restart <code className="text-[#F4F4F5]">npm run dev</code> and click <strong className="text-[#F4F4F5]">Sync Now</strong>.</li>
          </ol>
        </div>
      )}

      {configured && error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Total KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="gamer-card p-5">
          <div className="flex items-center justify-between text-[#A1A1AA]">
            <span className="text-[11px] font-semibold tracking-wider uppercase">Total Views</span>
            <Eye className="h-4 w-4 text-[#A78BFA]" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[#F4F4F5]">
            {totals.views.toLocaleString()}
          </p>
        </div>

        <div className="gamer-card p-5">
          <div className="flex items-center justify-between text-[#A1A1AA]">
            <span className="text-[11px] font-semibold tracking-wider uppercase">Total Likes</span>
            <Heart className="h-4 w-4 text-[#A78BFA]" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[#F4F4F5]">
            {totals.likes.toLocaleString()}
          </p>
        </div>

        <div className="gamer-card p-5">
          <div className="flex items-center justify-between text-[#A1A1AA]">
            <span className="text-[11px] font-semibold tracking-wider uppercase">Total Comments</span>
            <MessageCircle className="h-4 w-4 text-[#A78BFA]" />
          </div>
          <p className="mt-2 font-display text-3xl font-black text-[#F4F4F5]">
            {totals.comments.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Live Single URL Lookup */}
      <form onSubmit={handleLookup} className="gamer-card space-y-4 p-5">
        <p className="text-xs font-semibold tracking-wider text-[#A1A1AA] uppercase">
          Check Any YouTube Video or Short URL
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={lookupUrl}
            onChange={(e) => setLookupUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=... or https://youtube.com/shorts/..."
            className="min-w-[240px] flex-1 rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA]/50 outline-none focus:border-[#8B5CF6]"
          />
          <button type="submit" disabled={lookupLoading} className="btn-neon-primary px-5 py-2.5 text-xs">
            {lookupLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Check Live Count
          </button>
        </div>

        {lookupResult && (
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[#09090B] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lookupResult.thumbnail_url}
              alt={lookupResult.title}
              className="aspect-video w-32 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#F4F4F5]">{lookupResult.title}</p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1 text-[#F4F4F5]">
                  <Eye className="h-3.5 w-3.5 text-[#A78BFA]" />
                  {lookupResult.views.toLocaleString()} views
                </span>
                <span className="inline-flex items-center gap-1 text-[#F4F4F5]">
                  <Heart className="h-3.5 w-3.5 text-[#A78BFA]" />
                  {lookupResult.likes.toLocaleString()} likes
                </span>
                <span className="inline-flex items-center gap-1 text-[#F4F4F5]">
                  <MessageCircle className="h-3.5 w-3.5 text-[#A78BFA]" />
                  {lookupResult.comments.toLocaleString()} comments
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyDynamicTitle(lookupResult)}
                className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#A78BFA] hover:text-white"
              >
                <Copy className="h-3 w-3" />
                Copy dynamic title: &quot;This video has {lookupResult.views.toLocaleString()} views!&quot;
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Portfolio Videos & Shorts Live Table */}
      <div className="space-y-3">
        <p className="px-1 text-xs font-semibold tracking-wider text-[#A1A1AA] uppercase">
          Tracked Portfolio Videos & Shorts ({items.length})
        </p>

        {items.length === 0 ? (
          <div className="gamer-card p-10 text-center text-xs text-[#A1A1AA]">
            {loading
              ? "Loading live counts from YouTube..."
              : configured
                ? "Add YouTube video or Short URLs in the Videos/Reels tabs and click Sync Now."
                : "Add YOUTUBE_API_KEY above to start tracking real-time Views, Likes, and Comments."}
          </div>
        ) : (
          <div className="space-y-2.5">
            {items
              .slice()
              .sort((a, b) => b.views - a.views)
              .map((item) => (
                <div
                  key={item.youtube_id}
                  className="gamer-card flex flex-wrap items-center gap-4 p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnail_url}
                    alt={item.title}
                    className="aspect-video w-28 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-[#F4F4F5]">
                      {item.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA]">
                      <span className="inline-flex items-center gap-1 font-medium text-[#F4F4F5]">
                        <Eye className="h-3.5 w-3.5 text-[#A78BFA]" />
                        {item.views.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-[#A78BFA]" />
                        {item.likes.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle className="h-3.5 w-3.5 text-[#A78BFA]" />
                        {item.comments.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyDynamicTitle(item)}
                      title="Copy dynamic view-count title"
                      className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] transition hover:border-[#8B5CF6]/50 hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <a
                      href={safeHttpUrl(`https://www.youtube.com/watch?v=${item.youtube_id}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] transition hover:border-[#8B5CF6]/50 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {configured && items.length > 0 && (
        <p className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#A78BFA]" />
          Tip: Click &quot;Save Views to Site&quot; anytime to push formatted view counts straight to your public Videos page.
        </p>
      )}
    </div>
  );
}
