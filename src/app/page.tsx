import BentoDashboardHome from "@/components/BentoDashboardHome";
import { getSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { profile, videos, reels, channels } = await getSiteData();

  return (
    <BentoDashboardHome
      profile={profile}
      videos={videos}
      reels={reels}
      channels={channels}
    />
  );
}
