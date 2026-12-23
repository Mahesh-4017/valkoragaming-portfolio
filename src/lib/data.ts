import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import {
  DEFAULT_CHANNELS,
  DEFAULT_PROFILE,
  DEFAULT_REELS,
  DEFAULT_VIDEOS,
} from "./defaults";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase/config";
import type { ChannelItem, LiveStatusData, ReelItem, SiteProfile, VideoItem } from "./types";

export async function getSiteData(): Promise<{
  profile: SiteProfile;
  videos: VideoItem[];
  reels: ReelItem[];
  channels: ChannelItem[];
  isConfigured: boolean;
}> {
  if (!isFirebaseConfigured()) {
    return {
      profile: DEFAULT_PROFILE,
      videos: DEFAULT_VIDEOS,
      reels: DEFAULT_REELS,
      channels: DEFAULT_CHANNELS,
      isConfigured: false,
    };
  }

  try {
    const db = getFirebaseDb();
    const [profileSnap, videosSnap, reelsSnap, channelsSnap] = await Promise.all([
      getDoc(doc(db, "site_profile", "main")),
      getDocs(query(collection(db, "videos"), orderBy("sort_order", "asc"))),
      getDocs(query(collection(db, "reels"), orderBy("sort_order", "asc"))),
      getDocs(query(collection(db, "channels"), orderBy("sort_order", "asc"))),
    ]);

    const profileData = profileSnap.exists()
      ? ({ ...DEFAULT_PROFILE, ...(profileSnap.data() as Partial<SiteProfile>) } as SiteProfile)
      : DEFAULT_PROFILE;

    const videosData: VideoItem[] = videosSnap.empty
      ? DEFAULT_VIDEOS
      : videosSnap.docs.map((d) => ({ ...(d.data() as Omit<VideoItem, "id">), id: d.id }));

    const reelsData: ReelItem[] = reelsSnap.empty
      ? DEFAULT_REELS
      : reelsSnap.docs.map((d) => ({ ...(d.data() as Omit<ReelItem, "id">), id: d.id }));

    const channelsData: ChannelItem[] = channelsSnap.empty
      ? DEFAULT_CHANNELS
      : channelsSnap.docs.map((d) => ({ ...(d.data() as Omit<ChannelItem, "id">), id: d.id }));

    return {
      profile: profileData,
      videos: videosData,
      reels: reelsData,
      channels: channelsData,
      isConfigured: true,
    };
  } catch {
    return {
      profile: DEFAULT_PROFILE,
      videos: DEFAULT_VIDEOS,
      reels: DEFAULT_REELS,
      channels: DEFAULT_CHANNELS,
      isConfigured: true,
    };
  }
}

export async function getLiveStatus(): Promise<LiveStatusData> {
  if (!isFirebaseConfigured()) {
    return {
      is_live: DEFAULT_PROFILE.is_live,
      live_title: DEFAULT_PROFILE.live_title,
      live_url: DEFAULT_PROFILE.live_url,
    };
  }

  try {
    const db = getFirebaseDb();
    const snap = await getDoc(doc(db, "site_profile", "main"));
    if (!snap.exists()) {
      return { is_live: false, live_title: "", live_url: "" };
    }
    const data = snap.data() as Partial<SiteProfile>;
    return {
      is_live: Boolean(data.is_live),
      live_title: String(data.live_title ?? ""),
      live_url: String(data.live_url ?? ""),
    };
  } catch {
    return { is_live: false, live_title: "", live_url: "" };
  }
}
