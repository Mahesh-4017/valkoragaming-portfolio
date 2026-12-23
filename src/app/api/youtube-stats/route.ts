import { NextResponse } from "next/server";
import { extractYouTubeId } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export interface YouTubeVideoStats {
  youtube_id: string;
  title: string;
  thumbnail_url: string;
  views: number;
  likes: number;
  comments: number;
  published_at: string;
}

interface YouTubeApiItem {
  id?: string;
  snippet?: {
    title?: string;
    publishedAt?: string;
    thumbnails?: {
      maxres?: { url?: string };
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
  statistics?: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
}

interface YouTubeApiResponse {
  items?: YouTubeApiItem[];
  error?: { message?: string };
}

export async function GET(request: Request) {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Add YOUTUBE_API_KEY to .env.local (from Google Cloud Console -> YouTube Data API v3) and restart the server.",
        items: [],
      },
      { status: 200 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawIds = searchParams.get("ids") ?? "";
  const rawUrl = searchParams.get("url") ?? "";

  const idSet = new Set<string>();
  if (rawUrl) {
    const parsed = extractYouTubeId(rawUrl);
    if (parsed) idSet.add(parsed);
  }
  if (rawIds) {
    for (const part of rawIds.split(",")) {
      const cleaned = part.trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(cleaned)) {
        idSet.add(cleaned);
      }
    }
  }

  const ids = [...idSet].slice(0, 50);
  if (ids.length === 0) {
    return NextResponse.json({
      configured: true,
      items: [],
      synced_at: new Date().toISOString(),
    });
  }

  try {
    const apiUrl =
      `https://www.googleapis.com/youtube/v3/videos` +
      `?part=statistics,snippet&id=${encodeURIComponent(ids.join(","))}` +
      `&key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(apiUrl, { cache: "no-store" });
    const data = (await res.json()) as YouTubeApiResponse;

    if (!res.ok) {
      return NextResponse.json(
        {
          configured: true,
          error: data.error?.message || "YouTube Data API request failed.",
          items: [],
        },
        { status: 502 }
      );
    }

    const items: YouTubeVideoStats[] = (data.items ?? [])
      .filter((item): item is YouTubeApiItem & { id: string } => Boolean(item.id))
      .map((item) => {
        const thumbs = item.snippet?.thumbnails;
        return {
          youtube_id: item.id,
          title: item.snippet?.title ?? "Untitled Video",
          thumbnail_url:
            thumbs?.maxres?.url ??
            thumbs?.high?.url ??
            thumbs?.medium?.url ??
            thumbs?.default?.url ??
            `https://img.youtube.com/vi/${item.id}/hqdefault.jpg`,
          views: Number(item.statistics?.viewCount ?? 0),
          likes: Number(item.statistics?.likeCount ?? 0),
          comments: Number(item.statistics?.commentCount ?? 0),
          published_at: item.snippet?.publishedAt ?? "",
        };
      });

    return NextResponse.json({
      configured: true,
      items,
      synced_at: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        error: err instanceof Error ? err.message : "Could not reach YouTube Data API.",
        items: [],
      },
      { status: 500 }
    );
  }
}
