import { doc, increment, setDoc } from "firebase/firestore";
import { NextResponse } from "next/server";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase/config";

interface AnalyticsBody {
  event?: "visit" | "click";
  type?: "video" | "reel";
  id?: string;
  title?: string;
  thumbnail_url?: string;
  date?: string;
}

export async function POST(request: Request) {
  try {
    if (!isFirebaseConfigured()) {
      return NextResponse.json({ ok: true, demo: true });
    }

    const body = (await request.json()) as AnalyticsBody;
    const rawDate = String(body.date ?? "");
    const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : new Date().toISOString().slice(0, 10);

    const db = getFirebaseDb();

    if (body.event === "visit") {
      await setDoc(
        doc(db, "analytics_daily", dateKey),
        {
          date: dateKey,
          visits: increment(1),
          updated_at: new Date().toISOString(),
        },
        { merge: true }
      );
      return NextResponse.json({ ok: true });
    }

    if (body.event === "click" && (body.type === "video" || body.type === "reel") && body.id) {
      const safeId = body.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
      if (!safeId) {
        return NextResponse.json({ ok: false }, { status: 400 });
      }
      const clickDocId = `${body.type}_${safeId}`;

      await Promise.all([
        setDoc(
          doc(db, "analytics_clicks", clickDocId),
          {
            item_id: safeId,
            type: body.type,
            title: String(body.title ?? "Untitled").slice(0, 160),
            thumbnail_url: String(body.thumbnail_url ?? "").slice(0, 400),
            clicks: increment(1),
            today_clicks: increment(1),
            last_date: dateKey,
            updated_at: new Date().toISOString(),
          },
          { merge: true }
        ),
        setDoc(
          doc(db, "analytics_daily", dateKey),
          {
            date: dateKey,
            [body.type === "video" ? "video_clicks" : "reel_clicks"]: increment(1),
            updated_at: new Date().toISOString(),
          },
          { merge: true }
        ),
      ]);

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false }, { status: 400 });
  } catch {
    // Never interrupt browsing if Firestore rules aren't published yet
    return NextResponse.json({ ok: false, skipped: true });
  }
}
