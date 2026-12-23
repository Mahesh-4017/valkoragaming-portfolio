import type { Metadata } from "next";
import AdminDashboard from "@/components/AdminDashboard";
import { isFirebaseConfigured } from "@/lib/firebase/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard isConfigured={isFirebaseConfigured()} />;
}
