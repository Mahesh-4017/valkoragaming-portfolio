import { addDoc, collection } from "firebase/firestore";
import { NextResponse } from "next/server";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase/config";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      company?: string;
      budget?: string;
      message?: string;
    };

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const company = String(body.company ?? "").trim();
    const budget = String(body.budget ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!isFirebaseConfigured()) {
      return NextResponse.json(
        {
          ok: true,
          demo: true,
          message:
            "Demo mode: message validated! Configure Firebase to save brand-deal inquiries to your Admin Dashboard.",
        },
        { status: 200 }
      );
    }

    const db = getFirebaseDb();
    await addDoc(collection(db, "inquiries"), {
      name,
      email,
      company,
      budget,
      message,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, demo: false });
  } catch {
    return NextResponse.json(
      { error: "Could not submit your inquiry right now. Check Firestore rules." },
      { status: 500 }
    );
  }
}
