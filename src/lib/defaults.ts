import type { ChannelItem, ReelItem, SiteProfile, VideoItem } from "./types";

/**
 * Default showcase content for Bhavya / ValkoraGaming.
 * Once you configure Firebase and publish firestore.rules, all edits
 * made in /admin replace these automatically for every visitor.
 */
export const DEFAULT_PROFILE: SiteProfile = {
  id: 1,
  name: "Bhavya",
  handle: "@ValkoraGaming",
  tagline: "FRONTEND DEVELOPER & CREATIVE CODER",
  intro:
    "Building Digital Experiences Beyond Imagination — and dropping high-energy YouTube gameplay & viral Instagram Reels under ValkoraGaming.",
  bio: "I'm Bhavya, the creator and developer behind ValkoraGaming. By day I engineer fast, cinematic web and mobile apps with React.js, Next.js, React Native, and TypeScript. By night I produce high-retention YouTube videos, intense clutch montages, and scroll-stopping Instagram Reels.\n\nMy goal is simple: merge open-world game aesthetics, crisp motion engineering, and unapologetic gamer energy into digital worlds people remember.",
  avatar_url: "",
  contact_email: "deals@valkoragaming.com",
  location: "India · Worldwide Collabs",
  availability_text: "Open for brand deals & freelance missions",
  brand_pitch:
    "Custom YouTube integrations, viral Reels bundles, live stream takeovers, and cinematic web/app development built for gaming brands and ambitious founders.",
  subscribers_stat: "120K+",
  views_stat: "18M+",
  reels_stat: "340+",
  collab_stat: "25+",
  is_live: false,
  live_title: "LIVE: ValkoraGaming Ranked Grind & Viewer Customs!",
  live_url: "https://www.youtube.com/@ValkoraGaming/live",
};

export const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: "demo-v1",
    title: "I Survived 100 Hours in Hardcore Mode — Full Breakdown",
    url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    youtube_id: "aqz-KE-bpKQ",
    thumbnail_url: "https://img.youtube.com/vi/aqz-KE-bpKQ/maxresdefault.jpg",
    category: "Challenge",
    description: "Zero deaths, insane close calls, and the final boss clutch that broke chat.",
    views_label: "420K views",
    sort_order: 1,
  },
  {
    id: "demo-v2",
    title: "Pro Settings That Instantly Fixed My Aim & FPS",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    youtube_id: "dQw4w9WgXcQ",
    thumbnail_url: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    category: "Guide",
    description: "Every tweak from GPU latency to sensitivity curves explained fast.",
    views_label: "285K views",
    sort_order: 2,
  },
  {
    id: "demo-v3",
    title: "ValkoraGaming Late Night Clutch Montage — Season Finale",
    url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    youtube_id: "jNQXAC9IVRw",
    thumbnail_url: "https://img.youtube.com/vi/jNQXAC9IVRw/maxresdefault.jpg",
    category: "Montage",
    description: "Best flicks, 1v4 rounds, and community highlights synced to the beat.",
    views_label: "190K views",
    sort_order: 3,
  },
];

export const DEFAULT_REELS: ReelItem[] = [
  {
    id: "demo-r1",
    title: "0.2s Reflex Clutch That Silenced the Lobby",
    url: "https://www.instagram.com/valkoragaming/",
    thumbnail_url: "",
    views_label: "1.4M plays",
    caption: "Wait for the final flick at the end.",
    sort_order: 1,
  },
  {
    id: "demo-r2",
    title: "POV: Your Squad Trusts You With the Final Round",
    url: "https://www.instagram.com/valkoragaming/",
    thumbnail_url: "",
    views_label: "860K plays",
    caption: "Voice comms went nuclear after this one.",
    sort_order: 2,
  },
  {
    id: "demo-r3",
    title: "My Budget-to-Beast RGB Dev & Gaming Desk Upgrade",
    url: "https://www.instagram.com/valkoragaming/",
    thumbnail_url: "",
    views_label: "640K plays",
    caption: "Before vs after lighting transformation.",
    sort_order: 3,
  },
  {
    id: "demo-r4",
    title: "3 Motion Effects I Use on Every Viral Reel",
    url: "https://www.instagram.com/valkoragaming/",
    thumbnail_url: "",
    views_label: "510K plays",
    caption: "Save this for your next timeline edit.",
    sort_order: 4,
  },
];

export const DEFAULT_CHANNELS: ChannelItem[] = [
  {
    id: "demo-c1",
    platform: "YouTube",
    handle: "@ValkoraGaming",
    url: "https://www.youtube.com/@ValkoraGaming",
    followers: "120K Subscribers",
    accent: "red",
    sort_order: 1,
  },
  {
    id: "demo-c2",
    platform: "Instagram",
    handle: "@valkoragaming",
    url: "https://www.instagram.com/valkoragaming/",
    followers: "85K Followers",
    accent: "pink",
    sort_order: 2,
  },
  {
    id: "demo-c3",
    platform: "Twitch",
    handle: "ValkoraGaming",
    url: "https://www.twitch.tv/valkoragaming",
    followers: "24K Followers",
    accent: "purple",
    sort_order: 3,
  },
  {
    id: "demo-c4",
    platform: "Discord",
    handle: "ValkoraGaming Squad",
    url: "https://discord.com",
    followers: "12K Members",
    accent: "cyan",
    sort_order: 4,
  },
  {
    id: "demo-c5",
    platform: "X (Twitter)",
    handle: "@ValkoraGaming",
    url: "https://x.com/ValkoraGaming",
    followers: "18K Followers",
    accent: "blue",
    sort_order: 5,
  },
];
