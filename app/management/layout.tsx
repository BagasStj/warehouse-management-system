"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStoredUser } from "@/lib/auth";
import type { AuthUser } from "@/lib/auth";
import { ManagementSidebar } from "@/components/layout/ManagementSidebar";

export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace("/");
      return;
    }
    if (stored.role !== "management") {
      router.replace(stored.role === "admin" ? "/admin" : "/");
      return;
    }
    setUser(stored);
    setChecking(false);
  }, [router]);

  if (checking || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "var(--accent-gold)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <ManagementSidebar user={user} />
      <main className="flex-1 ml-56 min-h-screen" style={{ background: "var(--bg-primary)" }}>
        {children}
      </main>
    </div>
  );
}
