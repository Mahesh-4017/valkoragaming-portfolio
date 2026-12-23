export interface SiteProfile {
  id: number;
  name: string;
  handle: string;
  tagline: string;
  intro: string;
  bio: string;
  avatar_url: string;
  contact_email: string;
  location: string;
  availability_text: string;
  brand_pitch: string;
  subscribers_stat: string;
  views_stat: string;
  reels_stat: string;
  collab_stat: string;
  is_live: boolean;
  live_title: string;
  live_url: string;
  updated_at?: string;
}

export interface VideoItem {
  id: string;
  title: string;
  url: string;
  youtube_id: string;
  thumbnail_url: string;
  category: string;
  description: string;
  views_label: string;
  sort_order: number;
  created_at?: string;
}

export interface ReelItem {
  id: string;
  title: string;
  url: string;
  thumbnail_url: string;
  views_label: string;
  caption: string;
  sort_order: number;
  created_at?: string;
}

export interface ChannelItem {
  id: string;
  platform: string;
  handle: string;
  url: string;
  followers: string;
  accent: "purple" | "cyan" | "red" | "pink" | "blue" | "green";
  sort_order: number;
  created_at?: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  budget: string;
  message: string;
  created_at?: string;
}

export interface LiveStatusData {
  is_live: boolean;
  live_title: string;
  live_url: string;
}
