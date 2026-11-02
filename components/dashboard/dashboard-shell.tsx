"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "./sidebar";
import { TopNavbar } from "./top-navbar";
import type { DashboardUser } from "./types";

export function DashboardLayout({ children, user }: { children: React.ReactNode; user: DashboardUser }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);
  return <div className="min-h-screen bg-muted/20"><Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onToggle={() => setCollapsed((value) => !value)} onClose={() => setMobileOpen(false)} onNavigate={() => setMobileOpen(false)} user={user} /><div className={`min-h-screen transition-[padding] duration-300 ${collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]"}`}><TopNavbar user={user} collapsed={collapsed} onExpand={() => setCollapsed(false)} onMenu={() => setMobileOpen(true)} /><motion.main id="main-content" className="min-w-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: "easeOut" }}>{children}</motion.main><footer className="px-4 pb-6 text-center text-[11px] text-muted-foreground/60 sm:px-6 lg:px-8">StartupPilot AI · Build with clarity</footer></div></div>;
}

/** Backwards-compatible name for consumers that prefer the shell terminology. */
export const DashboardShell = DashboardLayout;
