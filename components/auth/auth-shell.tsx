"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Compass } from "lucide-react";
import { siteConfig } from "@/config/site";
import { TopologicalBackground } from "@/components/common/topological-background";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-gray-100 selection:bg-violet-400/20 selection:text-violet-200">
      {/* Dynamic Topological Background Layer */}
      <TopologicalBackground />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[420px]"
      >
        <Link
          href="/"
          className="mx-auto mb-6 flex w-fit items-center gap-2.5 text-sm font-semibold tracking-tight text-gray-200 transition hover:text-white group"
          aria-label={`${siteConfig.name} home`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-900 border border-gray-700 text-violet-400 shadow-md transition group-hover:border-violet-400/50">
            <Compass className="h-4.5 w-4.5" />
          </span>
          <span className="font-medium tracking-tight text-base text-gray-100">
            {siteConfig.name}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-gray-400 transition group-hover:text-violet-300" />
        </Link>

        {children}

        <p className="mt-6 text-center text-xs text-gray-400">
          Secure authentication &amp; RBAC powered by Supabase
        </p>
      </motion.div>
    </main>
  );
}
