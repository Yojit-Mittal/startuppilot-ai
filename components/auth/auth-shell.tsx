"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(99,102,241,0.32),transparent_36%),radial-gradient(circle_at_85%_80%,rgba(6,182,212,0.22),transparent_34%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:64px_64px]" />
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="relative z-10 w-full max-w-[440px]">
        <Link href="/" className="mx-auto mb-8 flex w-fit items-center gap-2 text-sm font-semibold tracking-tight text-white/90 transition hover:text-white" aria-label={`${siteConfig.name} home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/20"><Sparkles className="h-4 w-4" /></span>
          {siteConfig.name}<ArrowUpRight className="h-3.5 w-3.5 text-white/50" />
        </Link>
        {children}
        <p className="mt-6 text-center text-xs text-white/40">Secure authentication powered by Supabase</p>
      </motion.div>
    </main>
  );
}
