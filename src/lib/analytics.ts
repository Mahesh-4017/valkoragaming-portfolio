export type TrackClickType = "video" | "reel";

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function trackPageVisit(): void {
  if (typeof window === "undefined") return;
  const today = getTodayKey();
  const key = `valkora_visit_${today}`;
  try {
    if (window.sessionStorage.getItem(key) === "1") return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Continue even if sessionStorage is blocked
  }

  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "visit", date: today }),
  }).catch(() => undefined);
}

export function trackMediaClick(
  type: TrackClickType,
  id: string,
  title: string,
  thumbnailUrl?: string
): void {
  if (typeof window === "undefined" || !id) return;
  const today = getTodayKey();

  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event: "click",
      type,
      id,
      title,
      thumbnail_url: thumbnailUrl ?? "",
      date: today,
    }),
  }).catch(() => undefined);
}
