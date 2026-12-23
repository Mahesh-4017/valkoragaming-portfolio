import { NextResponse } from "next/server";
import { extractYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url") ?? "";
  const videoId = extractYouTubeId(rawUrl);

  if (!videoId) {
    return NextResponse.json(
      { error: "Please paste a valid YouTube video URL." },
      { status: 400 }
    );
  }

  const thumbnail_url = getYouTubeThumbnail(videoId, "maxresdefault");
  let title = "";

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const res = await fetch(oembedUrl, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = (await res.json()) as { title?: string };
      title = data.title ?? "";
    }
  } catch {
    // Title auto-fetch is best effort; thumbnail & ID still succeed.
  }

  return NextResponse.json({
    youtube_id: videoId,
    thumbnail_url,
    title,
  });
}
