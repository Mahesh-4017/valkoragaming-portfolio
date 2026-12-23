"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className={isAdmin ? "relative z-10 min-h-screen" : "relative z-10 min-h-screen lg:pl-[72px]"}>
      {children}
    </div>
  );
}
