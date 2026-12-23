"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackPageVisit } from "@/lib/analytics";

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    trackPageVisit();
  }, [pathname]);

  return null;
}
