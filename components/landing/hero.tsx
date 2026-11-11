'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TopologicalBackground } from '@/components/common/topological-background';
import { OrbLoader } from '@/components/ui/orb-loader';
import { APP_DESCRIPTION } from '@/constants';

export function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  };

  return (
    <section className="relative min-h-[calc(100vh-80px)] flex flex-col items-center justify-center pt-32 pb-24 overflow-hidden bg-slate-950 text-gray-100">
      {/* Topographic Background with SVG Octave Noise Filter */}
      <TopologicalBackground />

      {/* Subtle top subtle spotlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-gradient-to-b from-violet-600/15 via-violet-900/5 to-transparent blur-3xl pointer-events-none" />

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center flex flex-col items-center"
        >
          {/* Badge */}
          <motion.div variants={itemVariants} className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-300 backdrop-blur-md shadow-sm">
              <span className="flex h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
              <span>Next-Gen Founder Intelligence</span>
              <span className="text-violet-400/60">•</span>
              <span className="text-gray-400 font-mono">v0.1.0</span>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 max-w-4xl text-balance text-gray-100 leading-[1.08]"
          >
            Validate Your Startup Idea in{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-purple-300 to-indigo-300">
              Minutes, Not Months
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg text-gray-400 mb-10 max-w-2xl text-balance leading-relaxed"
          >
            {APP_DESCRIPTION ||
              'Turn vague hypotheses into rigorous Lean Canvases, TAM/SAM/SOM market analyses, competitor benchmarks, and execution roadmaps powered by Gemini AI.'}
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center mb-16"
          >
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto h-12 px-7 rounded-lg bg-violet-400 text-gray-950 font-semibold hover:bg-violet-300 transition-all shadow-lg shadow-violet-500/20 active:scale-[0.99]"
            >
              <Link href="/signup" className="flex items-center gap-2">
                <span>Start Free Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full sm:w-auto h-12 px-7 rounded-lg border-gray-800 bg-gray-900/80 text-gray-200 hover:bg-gray-800 hover:text-white transition-all backdrop-blur-sm"
            >
              <Link href="/login" className="flex items-center gap-2">
                <span>Sign In to Workspace</span>
              </Link>
            </Button>
          </motion.div>

          {/* Live High-Craft Interactive Preview Card */}
          <motion.div
            variants={itemVariants}
            className="w-full max-w-4xl rounded-2xl border border-gray-800 bg-gray-900/90 p-4 sm:p-6 shadow-2xl shadow-black/80 backdrop-blur-xl text-left"
          >
            {/* Window Chrome Header */}
            <div className="flex items-center justify-between border-b border-gray-800/80 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="ml-3 font-mono text-xs text-gray-500 flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5" />
                  startuppilot.ai / analysis / live-preview
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Engine Active</span>
              </div>
            </div>

            {/* Split layout inside mockup */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Left Column: Live AI Orb Generator Demonstration */}
              <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-xl border border-gray-800 bg-gray-950/60 min-h-[220px]">
                <OrbLoader text="ANALYZING" size="sm" />
                <p className="mt-4 text-xs font-mono text-gray-400 tracking-wider">
                  REAL-TIME SYNTHESIS
                </p>
                <p className="text-[11px] text-gray-500 text-center mt-1">
                  Synthesizing ICP pain points &amp; TAM
                </p>
              </div>

              {/* Right Column: Live Artifact Snippets */}
              <div className="md:col-span-7 space-y-3">
                <div className="p-3.5 rounded-lg border border-gray-800 bg-gray-950/40">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-gray-300">Lean Canvas Validation</span>
                    <span className="font-mono text-emerald-400 font-semibold">94% Fit</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    High problem urgency detected in B2B workflow automation with 6.2x LTV/CAC ratio.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-gray-800 bg-gray-950/40">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-gray-300">Market Sizing (TAM / SAM / SOM)</span>
                    <span className="font-mono text-violet-300 font-semibold">$14.2B TAM</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    Immediate serviceable market identified across 32,000 mid-market engineering teams.
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 px-1">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-violet-400" />
                    Supabase Encrypted
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-violet-400" />
                    Gemini 2.5 Flash Engine
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
