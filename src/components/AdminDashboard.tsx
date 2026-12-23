"use client";

import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  Clapperboard,
  Database,
  ExternalLink,
  Eye,
  Flame,
  Globe,
  ImagePlus,
  Loader2,
  LogOut,
  Mail,
  MousePointerClick,
  Pencil,
  Plus,
  Radio,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  User,
  Users,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { getTodayKey } from "@/lib/analytics";
import YouTubeStatsPanel from "./YouTubeStatsPanel";
import { DEFAULT_PROFILE } from "@/lib/defaults";
import { getFirebaseAuth, getFirebaseDb, getFirebaseStorage } from "@/lib/firebase/config";
import type {
  ChannelItem,
  ContactInquiry,
  ReelItem,
  SiteProfile,
  VideoItem,
} from "@/lib/types";
import { extractYouTubeId, getYouTubeThumbnail, safeHttpUrl } from "@/lib/youtube";

const PRIMARY_ADMIN_UID = "nzUHwIboflbxnsSJicdbAwWMVct1";

interface AdminDashboardProps {
  isConfigured: boolean;
}

type TabKey =
  | "overview"
  | "youtube"
  | "videos"
  | "reels"
  | "live"
  | "channels"
  | "profile"
  | "inquiries";

interface DailyAnalyticsDoc {
  date: string;
  visits?: number;
  video_clicks?: number;
  reel_clicks?: number;
}

interface ClickStatDoc {
  item_id: string;
  type: "video" | "reel";
  title: string;
  thumbnail_url?: string;
  clicks: number;
}

const EMPTY_VIDEO_FORM = {
  id: "",
  title: "",
  url: "",
  youtube_id: "",
  thumbnail_url: "",
  category: "Gameplay",
  description: "",
  views_label: "",
};

const EMPTY_REEL_FORM = {
  id: "",
  title: "",
  url: "",
  thumbnail_url: "",
  views_label: "",
  caption: "",
};

const EMPTY_CHANNEL_FORM = {
  id: "",
  platform: "",
  handle: "",
  url: "",
  followers: "",
  accent: "purple" as ChannelItem["accent"],
};

const INPUT_CLS =
  "w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] outline-none transition focus:border-[#8B5CF6]";
const LABEL_CLS =
  "mb-1.5 block text-[11px] font-semibold tracking-wider text-[#A1A1AA] uppercase";

function getLast7DateKeys(): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(now);
    dt.setDate(now.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    keys.push(`${y}-${m}-${d}`);
  }
  return keys;
}

export default function AdminDashboard({ isConfigured }: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [userUid, setUserUid] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<TabKey>("overview");
  const [loadingData, setLoadingData] = useState(false);
  const [rulesNotice, setRulesNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_PROFILE);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [channels, setChannels] = useState<ChannelItem[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyAnalyticsDoc[]>([]);
  const [clickStats, setClickStats] = useState<ClickStatDoc[]>([]);

  const [videoForm, setVideoForm] = useState(EMPTY_VIDEO_FORM);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [reelForm, setReelForm] = useState(EMPTY_REEL_FORM);
  const [channelForm, setChannelForm] = useState(EMPTY_CHANNEL_FORM);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingReelThumb, setUploadingReelThumb] = useState(false);

  const notify = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3800);
  }, []);

  // Firebase Auth listener — PRIMARY_ADMIN_UID goes straight into Dashboard!
  useEffect(() => {
    if (!isConfigured) {
      setAuthReady(true);
      return;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setUserUid(null);
        setEmail("");
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      setUserUid(user.uid);
      setEmail(user.email ?? "admin");

      if (user.uid === PRIMARY_ADMIN_UID) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, "admins", user.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, [isConfigured]);

  const loadAll = useCallback(async () => {
    if (!isConfigured) return;
    setLoadingData(true);
    setRulesNotice(null);

    try {
      const db = getFirebaseDb();

      const results = await Promise.allSettled([
        getDoc(doc(db, "site_profile", "main")),
        getDocs(query(collection(db, "videos"), orderBy("sort_order", "asc"))),
        getDocs(query(collection(db, "reels"), orderBy("sort_order", "asc"))),
        getDocs(query(collection(db, "channels"), orderBy("sort_order", "asc"))),
        getDocs(query(collection(db, "inquiries"), orderBy("created_at", "desc"))),
        getDocs(collection(db, "analytics_daily")),
        getDocs(collection(db, "analytics_clicks")),
      ]);

      let hitPermissionError = false;
      for (const r of results) {
        if (r.status === "rejected") {
          const msg = String(r.reason ?? "");
          if (msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("insufficient")) {
            hitPermissionError = true;
          }
        }
      }

      if (results[0].status === "fulfilled" && results[0].value.exists()) {
        setProfile({ ...DEFAULT_PROFILE, ...(results[0].value.data() as Partial<SiteProfile>) });
      }
      if (results[1].status === "fulfilled") {
        setVideos(
          results[1].value.docs.map((d) => ({ ...(d.data() as Omit<VideoItem, "id">), id: d.id }))
        );
      }
      if (results[2].status === "fulfilled") {
        setReels(
          results[2].value.docs.map((d) => ({ ...(d.data() as Omit<ReelItem, "id">), id: d.id }))
        );
      }
      if (results[3].status === "fulfilled") {
        setChannels(
          results[3].value.docs.map((d) => ({ ...(d.data() as Omit<ChannelItem, "id">), id: d.id }))
        );
      }
      if (results[4].status === "fulfilled") {
        setInquiries(
          results[4].value.docs.map((d) => ({ ...(d.data() as Omit<ContactInquiry, "id">), id: d.id }))
        );
      }
      if (results[5].status === "fulfilled") {
        setDailyStats(
          results[5].value.docs.map((d) => ({
            date: d.id,
            ...(d.data() as Omit<DailyAnalyticsDoc, "date">),
          }))
        );
      }
      if (results[6].status === "fulfilled") {
        setClickStats(
          results[6].value.docs.map((d) => d.data() as ClickStatDoc)
        );
      }

      if (hitPermissionError) {
        setRulesNotice(
          "Firestore blocked read/write right now. Paste the updated firestore.rules file into Firebase Console → Firestore Database → Rules and click Publish."
        );
      }
    } finally {
      setLoadingData(false);
    }
  }, [isConfigured]);

  useEffect(() => {
    if (isConfigured && userUid && isAdmin) {
      loadAll();
    }
  }, [isConfigured, userUid, isAdmin, loadAll]);

  const applyYouTubeViewCounts = useCallback(
    async (updates: { videoId: string; viewsLabel: string }[]) => {
      const db = getFirebaseDb();
      const batch = writeBatch(db);
      for (const u of updates) {
        batch.update(doc(db, "videos", u.videoId), { views_label: u.viewsLabel });
      }
      await batch.commit();
      await loadAll();
    },
    [loadAll]
  );

  // --- Computed Analytics ---
  const todayKey = getTodayKey();
  const last7Keys = useMemo(() => getLast7DateKeys(), []);

  const analyticsSummary = useMemo(() => {
    const byDate = new Map<string, DailyAnalyticsDoc>();
    for (const d of dailyStats) byDate.set(d.date, d);

    const todayDoc = byDate.get(todayKey);
    const visitsToday = todayDoc?.visits ?? 0;

    const sevenDaySeries = last7Keys.map((key) => ({
      date: key,
      label: key.slice(5),
      visits: byDate.get(key)?.visits ?? 0,
      videoClicks: byDate.get(key)?.video_clicks ?? 0,
      reelClicks: byDate.get(key)?.reel_clicks ?? 0,
    }));

    const totalVisits = dailyStats.reduce((sum, d) => sum + (d.visits ?? 0), 0);
    const totalVideoClicks = dailyStats.reduce((sum, d) => sum + (d.video_clicks ?? 0), 0);
    const totalReelClicks = dailyStats.reduce((sum, d) => sum + (d.reel_clicks ?? 0), 0);
    const maxDayVisits = Math.max(1, ...sevenDaySeries.map((d) => d.visits));

    const topVideos = clickStats
      .filter((c) => c.type === "video")
      .sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0))
      .slice(0, 5);

    const topReels = clickStats
      .filter((c) => c.type === "reel")
      .sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0))
      .slice(0, 5);

    return {
      visitsToday,
      totalVisits,
      totalVideoClicks,
      totalReelClicks,
      sevenDaySeries,
      maxDayVisits,
      topVideos,
      topReels,
    };
  }, [dailyStats, clickStats, last7Keys, todayKey]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const auth = getFirebaseAuth();
      await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      setLoginPassword("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid email or password.";
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(getFirebaseAuth());
    } finally {
      setUserUid(null);
      setIsAdmin(false);
      setEmail("");
    }
  };

  const uploadImage = async (file: File, folder: "avatars" | "reels"): Promise<string | null> => {
    if (!file.type.startsWith("image/")) {
      notify("err", "Please choose a valid image file (PNG, JPG, WebP).");
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("err", "Image must be under 5 MB.");
      return null;
    }

    try {
      const storage = getFirebaseStorage();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const fileRef = ref(storage, `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`);
      await uploadBytes(fileRef, file);
      return await getDownloadURL(fileRef);
    } catch (err) {
      notify("err", err instanceof Error ? `Upload failed: ${err.message}` : "Upload failed.");
      return null;
    }
  };

  const saveProfile = async (patch: Partial<SiteProfile>, successMsg: string) => {
    setSaving(true);
    try {
      const db = getFirebaseDb();
      const updated: SiteProfile = {
        ...profile,
        ...patch,
        id: 1,
        updated_at: new Date().toISOString(),
      };
      await setDoc(doc(db, "site_profile", "main"), updated, { merge: true });
      setProfile(updated);
      notify("ok", successMsg);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Save failed. Publish firestore.rules first.");
    } finally {
      setSaving(false);
    }
  };

  const handleVideoUrlChange = (url: string) => {
    const id = extractYouTubeId(url);
    setVideoForm((f) => ({
      ...f,
      url,
      youtube_id: id ?? "",
      thumbnail_url: id ? getYouTubeThumbnail(id, "maxresdefault") : "",
    }));
  };

  const handleAutoFetchVideo = async () => {
    if (!videoForm.url.trim()) return;
    setFetchingMeta(true);
    try {
      const res = await fetch(
        `/api/youtube-meta?url=${encodeURIComponent(videoForm.url.trim())}`
      );
      const data = (await res.json()) as {
        youtube_id?: string;
        thumbnail_url?: string;
        title?: string;
        error?: string;
      };
      if (!res.ok || !data.youtube_id) {
        notify("err", data.error || "Could not recognize that YouTube URL.");
        return;
      }
      setVideoForm((f) => ({
        ...f,
        youtube_id: data.youtube_id ?? f.youtube_id,
        thumbnail_url: data.thumbnail_url ?? f.thumbnail_url,
        title: data.title || f.title,
      }));
      notify("ok", "Thumbnail & title fetched automatically!");
    } catch {
      notify("err", "Failed to auto-fetch YouTube info.");
    } finally {
      setFetchingMeta(false);
    }
  };

  const saveVideo = async (e: FormEvent) => {
    e.preventDefault();
    const ytId = extractYouTubeId(videoForm.url);
    if (!ytId) {
      notify("err", "Please enter a valid YouTube URL.");
      return;
    }
    setSaving(true);
    try {
      const db = getFirebaseDb();
      const payload = {
        title: videoForm.title.trim(),
        url: videoForm.url.trim(),
        youtube_id: ytId,
        thumbnail_url: videoForm.thumbnail_url.trim() || getYouTubeThumbnail(ytId, "maxresdefault"),
        category: videoForm.category.trim() || "Gameplay",
        description: videoForm.description.trim(),
        views_label: videoForm.views_label.trim(),
      };

      if (videoForm.id) {
        await updateDoc(doc(db, "videos", videoForm.id), payload);
        notify("ok", "Video updated!");
      } else {
        const nextOrder = videos.length > 0 ? Math.max(...videos.map((v) => v.sort_order)) + 1 : 1;
        await addDoc(collection(db, "videos"), {
          ...payload,
          sort_order: nextOrder,
          created_at: new Date().toISOString(),
        });
        notify("ok", "Video added! Live on site now.");
      }

      setVideoForm(EMPTY_VIDEO_FORM);
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Could not save video.");
    } finally {
      setSaving(false);
    }
  };

  const deleteVideo = async (id: string) => {
    try {
      await deleteDoc(doc(getFirebaseDb(), "videos", id));
      notify("ok", "Video removed.");
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const saveReel = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const db = getFirebaseDb();
      const payload = {
        title: reelForm.title.trim(),
        url: reelForm.url.trim(),
        thumbnail_url: reelForm.thumbnail_url.trim(),
        views_label: reelForm.views_label.trim(),
        caption: reelForm.caption.trim(),
      };

      if (reelForm.id) {
        await updateDoc(doc(db, "reels", reelForm.id), payload);
        notify("ok", "Reel updated!");
      } else {
        const nextOrder = reels.length > 0 ? Math.max(...reels.map((r) => r.sort_order)) + 1 : 1;
        await addDoc(collection(db, "reels"), {
          ...payload,
          sort_order: nextOrder,
          created_at: new Date().toISOString(),
        });
        notify("ok", "Reel added!");
      }

      setReelForm(EMPTY_REEL_FORM);
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Could not save reel.");
    } finally {
      setSaving(false);
    }
  };

  const deleteReel = async (id: string) => {
    try {
      await deleteDoc(doc(getFirebaseDb(), "reels", id));
      notify("ok", "Reel removed.");
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const saveChannel = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const db = getFirebaseDb();
      const payload = {
        platform: channelForm.platform.trim(),
        handle: channelForm.handle.trim(),
        url: channelForm.url.trim(),
        followers: channelForm.followers.trim(),
        accent: channelForm.accent,
      };

      if (channelForm.id) {
        await updateDoc(doc(db, "channels", channelForm.id), payload);
        notify("ok", "Channel updated!");
      } else {
        const nextOrder = channels.length > 0 ? Math.max(...channels.map((c) => c.sort_order)) + 1 : 1;
        await addDoc(collection(db, "channels"), {
          ...payload,
          sort_order: nextOrder,
          created_at: new Date().toISOString(),
        });
        notify("ok", "Channel added!");
      }

      setChannelForm(EMPTY_CHANNEL_FORM);
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Could not save channel.");
    } finally {
      setSaving(false);
    }
  };

  const deleteChannel = async (id: string) => {
    try {
      await deleteDoc(doc(getFirebaseDb(), "channels", id));
      notify("ok", "Channel removed.");
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const moveItem = async <T extends { id: string; sort_order: number }>(
    colName: "videos" | "reels" | "channels",
    list: T[],
    index: number,
    direction: -1 | 1
  ) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const reordered = [...list];
    const temp = reordered[index];
    reordered[index] = reordered[targetIdx];
    reordered[targetIdx] = temp;

    try {
      const db = getFirebaseDb();
      const batch = writeBatch(db);
      reordered.forEach((item, idx) => {
        batch.update(doc(db, colName, item.id), { sort_order: idx + 1 });
      });
      await batch.commit();
      notify("ok", "Order updated!");
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Could not reorder.");
    }
  };

  const deleteInquiry = async (id: string) => {
    try {
      await deleteDoc(doc(getFirebaseDb(), "inquiries", id));
      notify("ok", "Inquiry deleted.");
      await loadAll();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const url = await uploadImage(file, "avatars");
    setUploadingAvatar(false);
    if (url) {
      await saveProfile({ avatar_url: url }, "Profile photo uploaded!");
    }
  };

  const handleReelThumbUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingReelThumb(true);
    const url = await uploadImage(file, "reels");
    setUploadingReelThumb(false);
    if (url) {
      setReelForm((f) => ({ ...f, thumbnail_url: url }));
      notify("ok", "Cover image uploaded! Click Save Reel.");
    }
  };

  if (!isConfigured) {
    return (
      <div className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-16">
        <div className="neon-border-glow w-full bg-[#121216] p-8">
          <div className="flex items-center gap-3">
            <Database className="h-7 w-7 text-[#A78BFA]" />
            <h1 className="font-display text-2xl font-black text-white">
              Connect <span className="neon-text">Firebase</span>
            </h1>
          </div>
          <p className="mt-4 text-sm text-[#A1A1AA]">
            Add your Firebase values to <code className="text-[#A78BFA]">.env.local</code> and restart.
          </p>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 text-sm text-[#A1A1AA]">
        <Loader2 className="h-5 w-5 animate-spin text-[#A78BFA]" />
        Checking Firebase session...
      </div>
    );
  }

  if (!userUid) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4 py-16">
        <form onSubmit={handleLogin} className="neon-border-glow w-full bg-[#121216] p-8">
          <div className="mb-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B5CF6] text-white">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <h1 className="font-display mt-4 text-2xl font-black tracking-wide text-white">
              Admin <span className="neon-text">Login</span>
            </h1>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              ValkoraGaming Dashboard · Authorized access only
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="admin-email" className={LABEL_CLS}>Email</label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@gmail.com"
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className={LABEL_CLS}>Password</label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className={INPUT_CLS}
              />
            </div>
          </div>

          {authError && (
            <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="btn-neon-primary mt-6 w-full py-3 text-sm disabled:opacity-60"
          >
            {authLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In to Dashboard"
            )}
          </button>

          <Link
            href="/"
            className="mt-4 block text-center text-xs text-[#A1A1AA] transition hover:text-[#A78BFA]"
          >
            ← Back to public website
          </Link>
        </form>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center px-4 py-16">
        <div className="neon-border-glow w-full bg-[#121216] p-8 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-rose-400" />
          <h1 className="font-display mt-4 text-2xl font-black text-white">Not Authorized</h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            <strong className="text-white">{email}</strong> is not authorized for this admin dashboard.
          </p>
          <button type="button" onClick={handleLogout} className="btn-neon-cyan mt-6 text-sm">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const TABS: { key: TabKey; label: string; icon: typeof Radio }[] = [
    { key: "overview", label: "Analytics", icon: BarChart3 },
    { key: "youtube", label: "YouTube Stats", icon: TrendingUp },
    { key: "videos", label: `Videos (${videos.length})`, icon: Video },
    { key: "reels", label: `Reels (${reels.length})`, icon: Clapperboard },
    { key: "live", label: "Live Status", icon: Radio },
    { key: "channels", label: `Channels (${channels.length})`, icon: Globe },
    { key: "profile", label: "Profile", icon: User },
    { key: "inquiries", label: `Deals (${inquiries.length})`, icon: Mail },
  ];

  const topVideo = analyticsSummary.topVideos[0] ?? null;
  const topReel = analyticsSummary.topReels[0] ?? null;

  return (
    <div className="min-h-screen bg-[#09090B] pb-20">
      <div className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0B0E]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6] text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-base font-black tracking-wider text-white sm:text-lg">
                VALKORA <span className="neon-text">DASHBOARD</span>
              </h1>
              <p className="text-[11px] text-[#A1A1AA]">{email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-[#8B5CF6]/60"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6">
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#F4F4F5] text-[#09090B]"
                    : "border border-white/10 bg-[#09090B] text-[#A1A1AA] hover:border-white/25 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-white/15 bg-[#19191F] px-4 py-3 text-sm font-medium text-white shadow-2xl">
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-[#A78BFA]" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          )}
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-1 text-[#A1A1AA] hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6">
        {rulesNotice && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#121216] px-5 py-3.5 text-xs text-[#D4D4D8]">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#A78BFA]" />
              <span>{rulesNotice}</span>
            </div>
            <button
              type="button"
              onClick={loadAll}
              className="rounded-lg bg-[#F4F4F5] px-3 py-1 font-bold text-[#09090B]"
            >
              Retry
            </button>
          </div>
        )}

        {loadingData ? (
          <div className="gamer-card flex items-center justify-center gap-2 p-16 text-sm text-[#A1A1AA]">
            <Loader2 className="h-5 w-5 animate-spin text-[#A78BFA]" />
            Loading analytics & content...
          </div>
        ) : (
          <>
            {/* ── OVERVIEW & ANALYTICS TAB ── */}
            {tab === "overview" && (
              <div className="space-y-6">
                {/* Quick Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-black text-white">
                      Today&apos;s <span className="neon-text">Overview</span>
                    </h2>
                    <p className="text-xs text-[#A1A1AA]">
                      Live visitors, most-clicked videos & reels, and quick uploads
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setTab("videos")}
                      className="btn-neon-primary px-4 py-2 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add YouTube Video
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("reels")}
                      className="btn-neon-cyan px-4 py-2 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Instagram Reel
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("live")}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                        profile.is_live
                          ? "border-red-500 bg-red-600 text-white"
                          : "border-white/15 bg-[#121216] text-[#F4F4F5] hover:border-red-500/60"
                      }`}
                    >
                      <Radio className="h-3.5 w-3.5" />
                      {profile.is_live ? "LIVE: ON" : "Go Live"}
                    </button>
                  </div>
                </div>

                {/* KPI Stat Cards */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="gamer-card p-5">
                    <div className="flex items-center justify-between text-[#A78BFA]">
                      <span className="text-[11px] font-bold tracking-wider text-[#A1A1AA] uppercase">
                        Visitors Today
                      </span>
                      <Users className="h-4 w-4" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-black text-white">
                      {analyticsSummary.visitsToday}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A78BFA]">{todayKey}</p>
                  </div>

                  <div className="gamer-card p-5">
                    <div className="flex items-center justify-between text-[#A78BFA]">
                      <span className="text-[11px] font-bold tracking-wider text-[#A1A1AA] uppercase">
                        Total Visits
                      </span>
                      <Eye className="h-4 w-4" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-black text-white">
                      {analyticsSummary.totalVisits}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A78BFA]">All tracked days</p>
                  </div>

                  <div className="gamer-card p-5">
                    <div className="flex items-center justify-between text-[#A78BFA]">
                      <span className="text-[11px] font-bold tracking-wider text-[#A1A1AA] uppercase">
                        Video Clicks
                      </span>
                      <MousePointerClick className="h-4 w-4" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-black text-white">
                      {analyticsSummary.totalVideoClicks}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A78BFA]">{videos.length} videos live</p>
                  </div>

                  <div className="gamer-card p-5">
                    <div className="flex items-center justify-between text-[#A78BFA]">
                      <span className="text-[11px] font-bold tracking-wider text-[#A1A1AA] uppercase">
                        Reel Clicks
                      </span>
                      <Flame className="h-4 w-4" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-black text-white">
                      {analyticsSummary.totalReelClicks}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A78BFA]">{reels.length} reels live</p>
                  </div>
                </div>

                {/* 7-Day Visitors Chart + Highlights */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="gamer-card p-6 lg:col-span-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
                        Visitors — Last 7 Days
                      </h3>
                      <TrendingUp className="h-4 w-4 text-[#A78BFA]" />
                    </div>

                    <div className="mt-6 flex h-44 items-end gap-2.5">
                      {analyticsSummary.sevenDaySeries.map((day) => {
                        const pct = Math.max(
                          6,
                          Math.round((day.visits / analyticsSummary.maxDayVisits) * 100)
                        );
                        const isToday = day.date === todayKey;
                        return (
                          <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                            <span className="text-[10px] font-bold text-[#F4F4F5]">
                              {day.visits}
                            </span>
                            <div
                              className={`w-full rounded-t-xl transition-all ${
                                isToday
                                  ? "bg-[#8B5CF6]"
                                  : "bg-[#27272A]"
                              }`}
                              style={{ height: `${pct}%` }}
                            />
                            <span className="text-[10px] font-medium text-[#A1A1AA]">
                              {day.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Most Clicked Cards */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                    <div className="gamer-card flex flex-col justify-between p-5">
                      <div>
                        <p className="font-display text-[10px] font-bold tracking-[0.2em] text-[#A78BFA] uppercase">
                          Most Clicked Video
                        </p>
                        {topVideo ? (
                          <div className="mt-3">
                            {topVideo.thumbnail_url && (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={topVideo.thumbnail_url}
                                alt={topVideo.title}
                                className="aspect-video w-full rounded-xl object-cover"
                              />
                            )}
                            <p className="mt-3 line-clamp-2 text-sm font-bold text-white">
                              {topVideo.title}
                            </p>
                            <p className="mt-1 font-display text-lg font-black text-[#A78BFA]">
                              {topVideo.clicks} clicks
                            </p>
                          </div>
                        ) : (
                          <p className="mt-4 text-xs text-[#A1A1AA]">
                            No video clicks recorded yet. Once visitors click any YouTube video on the site, the #1 winner appears here automatically!
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setTab("videos")}
                        className="mt-4 text-left text-xs font-bold text-[#A78BFA] hover:text-white"
                      >
                        Manage Video URLs →
                      </button>
                    </div>

                    <div className="gamer-card flex flex-col justify-between p-5">
                      <div>
                        <p className="font-display text-[10px] font-bold tracking-[0.2em] text-[#A78BFA] uppercase">
                          Most Clicked Reel
                        </p>
                        {topReel ? (
                          <div className="mt-3">
                            <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-[#19191F]">
                              {topReel.thumbnail_url ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={topReel.thumbnail_url}
                                  alt={topReel.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Clapperboard className="h-10 w-10 text-[#A78BFA]" />
                              )}
                            </div>
                            <p className="mt-3 line-clamp-2 text-sm font-bold text-white">
                              {topReel.title}
                            </p>
                            <p className="mt-1 font-display text-lg font-black text-[#A78BFA]">
                              {topReel.clicks} clicks
                            </p>
                          </div>
                        ) : (
                          <p className="mt-4 text-xs text-[#A1A1AA]">
                            No reel clicks recorded yet. Once visitors click any Instagram Reel, the top performer appears here automatically!
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setTab("reels")}
                        className="mt-4 text-left text-xs font-bold text-[#A78BFA] hover:text-white"
                      >
                        Manage Reel URLs →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Top Videos & Reels Leaderboards */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="gamer-card p-5">
                    <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
                      Top Clicked Videos
                    </h3>
                    <div className="mt-4 space-y-2.5">
                      {analyticsSummary.topVideos.length === 0 ? (
                        <p className="text-xs text-[#A1A1AA]">Waiting for visitor clicks...</p>
                      ) : (
                        analyticsSummary.topVideos.map((v, i) => (
                          <div
                            key={v.item_id}
                            className="flex items-center justify-between gap-3 rounded-xl bg-[#09090B] px-3.5 py-2.5"
                          >
                            <span className="min-w-0 truncate text-xs font-semibold text-white">
                              <span className="mr-2 font-display text-[#A78BFA]">#{i + 1}</span>
                              {v.title}
                            </span>
                            <span className="shrink-0 rounded-full bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#A78BFA]">
                              {v.clicks}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="gamer-card p-5">
                    <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
                      Top Clicked Reels
                    </h3>
                    <div className="mt-4 space-y-2.5">
                      {analyticsSummary.topReels.length === 0 ? (
                        <p className="text-xs text-[#A1A1AA]">Waiting for reel clicks...</p>
                      ) : (
                        analyticsSummary.topReels.map((r, i) => (
                          <div
                            key={r.item_id}
                            className="flex items-center justify-between gap-3 rounded-xl bg-[#09090B] px-3.5 py-2.5"
                          >
                            <span className="min-w-0 truncate text-xs font-semibold text-white">
                              <span className="mr-2 font-display text-[#A78BFA]">#{i + 1}</span>
                              {r.title}
                            </span>
                            <span className="shrink-0 rounded-full bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#A78BFA]">
                              {r.clicks}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── YOUTUBE LIVE COUNTER (VIEWS / LIKES / COMMENTS) ── */}
            {tab === "youtube" && (
              <YouTubeStatsPanel
                videos={videos}
                reels={reels}
                onApplyViewCounts={applyYouTubeViewCounts}
                notify={notify}
              />
            )}

            {/* ── LIVE STATUS ── */}
            {tab === "live" && (
              <div className="mx-auto max-w-2xl space-y-6">
                <div className="neon-border-glow bg-[#121216] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-black text-white">
                        Live Stream <span className="neon-text">Switch</span>
                      </h2>
                      <p className="mt-1 text-sm text-[#A1A1AA]">
                        Flip ON to show the blinking red LIVE NOW banner immediately to all visitors.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        saveProfile(
                          { is_live: !profile.is_live },
                          !profile.is_live ? "LIVE NOW banner turned ON!" : "LIVE banner turned OFF."
                        )
                      }
                      disabled={saving}
                      className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 font-display text-xs font-black tracking-widest uppercase transition ${
                        profile.is_live
                          ? "bg-red-600 text-white shadow-[0_0_22px_rgba(220,38,38,0.45)] hover:bg-red-500"
                          : "border border-white/20 bg-[#09090B] text-[#A1A1AA] hover:border-red-500/60 hover:text-white"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          profile.is_live ? "live-dot bg-white" : "bg-white/30"
                        }`}
                      />
                      {profile.is_live ? "LIVE: ON" : "LIVE: OFF"}
                    </button>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="live-title" className={LABEL_CLS}>Banner Text</label>
                      <input
                        id="live-title"
                        type="text"
                        value={profile.live_title}
                        onChange={(e) => setProfile({ ...profile, live_title: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label htmlFor="live-url" className={LABEL_CLS}>Live Stream Link</label>
                      <input
                        id="live-url"
                        type="url"
                        value={profile.live_url}
                        onChange={(e) => setProfile({ ...profile, live_url: e.target.value })}
                        placeholder="https://youtube.com/live/..."
                        className={INPUT_CLS}
                      />
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        saveProfile(
                          { live_title: profile.live_title, live_url: profile.live_url },
                          "Live stream details saved!"
                        )
                      }
                      className="btn-neon-primary text-sm"
                    >
                      <Save className="h-4 w-4" />
                      Save Live Settings
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── VIDEOS ── */}
            {tab === "videos" && (
              <div className="grid gap-8 lg:grid-cols-12">
                <form onSubmit={saveVideo} className="gamer-card h-fit space-y-4 p-6 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-white">
                      {videoForm.id ? "Edit Video" : "Add YouTube Video"}
                    </h2>
                    {videoForm.id && (
                      <button type="button" onClick={() => setVideoForm(EMPTY_VIDEO_FORM)} className="text-xs text-[#A1A1AA] hover:text-white">
                        Cancel
                      </button>
                    )}
                  </div>
                  <div>
                    <label className={LABEL_CLS}>YouTube URL *</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="https://youtube.com/watch?v=..."
                        value={videoForm.url}
                        onChange={(e) => handleVideoUrlChange(e.target.value)}
                        className={INPUT_CLS}
                      />
                      <button type="button" onClick={handleAutoFetchVideo} disabled={fetchingMeta} className="btn-neon-cyan shrink-0 px-3 py-2 text-xs">
                        {fetchingMeta ? <Loader2 className="h-4 w-4 animate-spin" /> : "Auto-Fill"}
                      </button>
                    </div>
                  </div>
                  {videoForm.thumbnail_url && (
                    <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={videoForm.thumbnail_url}
                        alt="Thumbnail preview"
                        onError={(e) => {
                          if (videoForm.youtube_id) {
                            e.currentTarget.src = getYouTubeThumbnail(videoForm.youtube_id, "hqdefault");
                          }
                        }}
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                  )}
                  <div>
                    <label className={LABEL_CLS}>Video Title *</label>
                    <input type="text" required value={videoForm.title} onChange={(e) => setVideoForm((f) => ({ ...f, title: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLS}>Category</label>
                      <input type="text" value={videoForm.category} onChange={(e) => setVideoForm((f) => ({ ...f, category: e.target.value }))} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Views Label</label>
                      <input type="text" value={videoForm.views_label} onChange={(e) => setVideoForm((f) => ({ ...f, views_label: e.target.value }))} className={INPUT_CLS} />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Description</label>
                    <textarea rows={3} value={videoForm.description} onChange={(e) => setVideoForm((f) => ({ ...f, description: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <button type="submit" disabled={saving} className="btn-neon-primary w-full text-sm">
                    <Plus className="h-4 w-4" />
                    {videoForm.id ? "Update Video" : "Add Video"}
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-7">
                  {videos.length === 0 ? (
                    <div className="gamer-card p-10 text-center text-sm text-[#A1A1AA]">
                      No videos saved yet. Paste your first YouTube URL on the left!
                    </div>
                  ) : (
                    videos.map((v, idx) => (
                      <div key={v.id} className="gamer-card flex flex-wrap items-center gap-4 p-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={v.thumbnail_url || getYouTubeThumbnail(v.youtube_id, "hqdefault")} alt={v.title} className="aspect-video w-28 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-white">{v.title}</p>
                          <p className="mt-0.5 text-xs text-[#A1A1AA]">{v.category} {v.views_label ? `· ${v.views_label}` : ""}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => moveItem("videos", videos, idx, -1)} disabled={idx === 0} className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => moveItem("videos", videos, idx, 1)} disabled={idx === videos.length - 1} className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => setVideoForm(v)} className="rounded-lg border border-white/10 p-2 text-[#A78BFA] hover:bg-[#8B5CF6]/15"><Pencil className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => deleteVideo(v.id)} className="rounded-lg border border-white/10 p-2 text-rose-400 hover:bg-red-500/15"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ── REELS ── */}
            {tab === "reels" && (
              <div className="grid gap-8 lg:grid-cols-12">
                <form onSubmit={saveReel} className="gamer-card h-fit space-y-4 p-6 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-white">
                      {reelForm.id ? "Edit Reel / Short" : "Add Reel / YouTube Short"}
                    </h2>
                    {reelForm.id && (
                      <button type="button" onClick={() => setReelForm(EMPTY_REEL_FORM)} className="text-xs text-[#A1A1AA] hover:text-white">
                        Cancel
                      </button>
                    )}
                  </div>
                  <div>
                    <label className={LABEL_CLS}>YouTube Short or Instagram Reel URL *</label>
                    <input type="url" required placeholder="https://youtube.com/shorts/... or instagram.com/reel/..." value={reelForm.url} onChange={(e) => setReelForm((f) => ({ ...f, url: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Title *</label>
                    <input type="text" required value={reelForm.title} onChange={(e) => setReelForm((f) => ({ ...f, title: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Views Label</label>
                    <input type="text" value={reelForm.views_label} onChange={(e) => setReelForm((f) => ({ ...f, views_label: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Caption</label>
                    <input type="text" value={reelForm.caption} onChange={(e) => setReelForm((f) => ({ ...f, caption: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Cover Image (Firebase Storage)</label>
                    <div className="flex items-center gap-3">
                      <label className="btn-neon-cyan cursor-pointer px-3.5 py-2 text-xs">
                        {uploadingReelThumb ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                        Upload Cover
                        <input type="file" accept="image/*" onChange={handleReelThumbUpload} className="hidden" />
                      </label>
                      {reelForm.thumbnail_url && <span className="text-xs text-[#A78BFA]">Ready!</span>}
                    </div>
                  </div>
                  <button type="submit" disabled={saving} className="btn-neon-primary w-full text-sm">
                    <Plus className="h-4 w-4" />
                    {reelForm.id ? "Update Reel" : "Add Reel"}
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-7">
                  {reels.length === 0 ? (
                    <div className="gamer-card p-10 text-center text-sm text-[#A1A1AA]">
                      No reels yet. Add your first Instagram Reel link!
                    </div>
                  ) : (
                    reels.map((r, idx) => (
                      <div key={r.id} className="gamer-card flex flex-wrap items-center gap-4 p-4">
                        <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-[#19191F]">
                          {r.thumbnail_url && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={r.thumbnail_url} alt={r.title} className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-white">{r.title}</p>
                          <p className="truncate text-xs text-[#A1A1AA]">{r.views_label || "Reel"} · {r.url}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => moveItem("reels", reels, idx, -1)} disabled={idx === 0} className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => moveItem("reels", reels, idx, 1)} disabled={idx === reels.length - 1} className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => setReelForm(r)} className="rounded-lg border border-white/10 p-2 text-[#A78BFA] hover:bg-[#8B5CF6]/15"><Pencil className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => deleteReel(r.id)} className="rounded-lg border border-white/10 p-2 text-rose-400 hover:bg-red-500/15"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ── CHANNELS ── */}
            {tab === "channels" && (
              <div className="grid gap-8 lg:grid-cols-12">
                <form onSubmit={saveChannel} className="gamer-card h-fit space-y-4 p-6 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-white">
                      {channelForm.id ? "Edit Channel" : "Add Social Channel"}
                    </h2>
                    {channelForm.id && (
                      <button type="button" onClick={() => setChannelForm(EMPTY_CHANNEL_FORM)} className="text-xs text-[#A1A1AA] hover:text-white">
                        Cancel
                      </button>
                    )}
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Platform *</label>
                    <input type="text" required placeholder="YouTube / Instagram" value={channelForm.platform} onChange={(e) => setChannelForm((f) => ({ ...f, platform: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Handle *</label>
                    <input type="text" required placeholder="@ValkoraGaming" value={channelForm.handle} onChange={(e) => setChannelForm((f) => ({ ...f, handle: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>URL *</label>
                    <input type="url" required placeholder="https://youtube.com/@ValkoraGaming" value={channelForm.url} onChange={(e) => setChannelForm((f) => ({ ...f, url: e.target.value }))} className={INPUT_CLS} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLS}>Followers</label>
                      <input type="text" placeholder="120K Subs" value={channelForm.followers} onChange={(e) => setChannelForm((f) => ({ ...f, followers: e.target.value }))} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Accent</label>
                      <select value={channelForm.accent} onChange={(e) => setChannelForm((f) => ({ ...f, accent: e.target.value as ChannelItem["accent"] }))} className={INPUT_CLS}>
                        <option value="purple">Purple</option>
                        <option value="cyan">Cyan</option>
                        <option value="red">Red</option>
                        <option value="pink">Pink</option>
                        <option value="blue">Blue</option>
                        <option value="green">Green</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" disabled={saving} className="btn-neon-primary w-full text-sm">
                    <Plus className="h-4 w-4" />
                    {channelForm.id ? "Update Channel" : "Add Channel"}
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-7">
                  {channels.length === 0 ? (
                    <div className="gamer-card p-10 text-center text-sm text-[#A1A1AA]">
                      No channels added yet.
                    </div>
                  ) : (
                    channels.map((ch, idx) => (
                      <div key={ch.id} className="gamer-card flex flex-wrap items-center justify-between gap-4 p-4">
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-white">{ch.platform}</p>
                          <p className="truncate text-xs text-[#A1A1AA]">{ch.handle} {ch.followers ? `· ${ch.followers}` : ""}</p>
                          <a href={safeHttpUrl(ch.url)} target="_blank" rel="noopener noreferrer" className="truncate text-[11px] text-[#A78BFA] hover:underline">
                            {ch.url}
                          </a>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => moveItem("channels", channels, idx, -1)} disabled={idx === 0} className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => moveItem("channels", channels, idx, 1)} disabled={idx === channels.length - 1} className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => setChannelForm(ch)} className="rounded-lg border border-white/10 p-2 text-[#A78BFA] hover:bg-[#8B5CF6]/15"><Pencil className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => deleteChannel(ch.id)} className="rounded-lg border border-white/10 p-2 text-rose-400 hover:bg-red-500/15"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ── PROFILE & CONTACT ── */}
            {tab === "profile" && (
              <div className="mx-auto max-w-3xl space-y-6">
                <div className="gamer-card flex flex-wrap items-center gap-6 p-6">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#09090B]">
                    {profile.avatar_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={profile.avatar_url} alt={profile.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-3xl font-black neon-text">
                        {profile.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h2 className="font-display text-lg font-bold text-white">Creator Photo</h2>
                    <p className="mt-1 text-xs text-[#A1A1AA]">Uploads directly to Firebase Storage (`bhavya-c2ae7.firebasestorage.app`).</p>
                    <label className="btn-neon-cyan mt-3 cursor-pointer px-4 py-2 text-xs">
                      {uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                      {uploadingAvatar ? "Uploading..." : "Upload New Photo"}
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="gamer-card space-y-4 p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLS}>Creator Name</label>
                      <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Handle</label>
                      <input type="text" value={profile.handle} onChange={(e) => setProfile({ ...profile, handle: e.target.value })} className={INPUT_CLS} />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Tagline</label>
                    <input type="text" value={profile.tagline} onChange={(e) => setProfile({ ...profile, tagline: e.target.value })} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Short Home Intro</label>
                    <textarea rows={3} value={profile.intro} onChange={(e) => setProfile({ ...profile, intro: e.target.value })} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Full Bio</label>
                    <textarea rows={5} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} className={INPUT_CLS} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLS}>Contact Email</label>
                      <input type="email" value={profile.contact_email} onChange={(e) => setProfile({ ...profile, contact_email: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Location</label>
                      <input type="text" value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} className={INPUT_CLS} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <label className={LABEL_CLS}>Subscribers</label>
                      <input type="text" value={profile.subscribers_stat} onChange={(e) => setProfile({ ...profile, subscribers_stat: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Views</label>
                      <input type="text" value={profile.views_stat} onChange={(e) => setProfile({ ...profile, views_stat: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Reels</label>
                      <input type="text" value={profile.reels_stat} onChange={(e) => setProfile({ ...profile, reels_stat: e.target.value })} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Collabs</label>
                      <input type="text" value={profile.collab_stat} onChange={(e) => setProfile({ ...profile, collab_stat: e.target.value })} className={INPUT_CLS} />
                    </div>
                  </div>
                  <button type="button" disabled={saving} onClick={() => saveProfile(profile, "Profile saved to Firebase!")} className="btn-neon-primary w-full py-3 text-sm">
                    <Save className="h-4 w-4" />
                    Save All Profile Changes
                  </button>
                </div>
              </div>
            )}

            {/* ── INQUIRIES ── */}
            {tab === "inquiries" && (
              <div className="mx-auto max-w-4xl space-y-4">
                {inquiries.length === 0 ? (
                  <div className="gamer-card p-12 text-center text-sm text-[#A1A1AA]">
                    No brand-deal inquiries yet. Messages from `/contact` will appear here.
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div key={inq.id} className="gamer-card p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold text-white">
                            {inq.name}{" "}
                            {inq.company && <span className="text-xs font-medium text-[#A78BFA]">· {inq.company}</span>}
                          </p>
                          <p className="mt-0.5 text-xs text-[#A1A1AA]">
                            {inq.email} {inq.budget ? `· Budget: ${inq.budget}` : ""}
                          </p>
                        </div>
                        <button type="button" onClick={() => deleteInquiry(inq.id)} className="rounded-lg border border-white/10 p-2 text-rose-400 hover:bg-red-500/15">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#D4D4D8]">
                        {inq.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
