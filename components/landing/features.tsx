'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  LayoutGrid,
  ShieldCheck,
  Users,
  TrendingUp,
  FileText,
  type LucideIcon,
} from 'lucide-react';
import { FEATURES } from '@/constants';
import { SectionHeader } from '@/components/common/section-header';

const iconMap: Record<string, LucideIcon> = {
  brain: Brain,
  'layout-grid': LayoutGrid,
  'shield-check': ShieldCheck,
  users: Users,
  'trending-up': TrendingUp,
  'file-text': FileText,
};

export function Features() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
  };

  return (
    <section id="features" className="py-24 lg:py-32 relative overflow-hidden bg-slate-950 text-gray-100">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeader
          eyebrow="Architecture & Engine"
          title="Everything You Need to Validate"
          description="A rigorous suite of AI-driven tools built for founders to stress-test hypotheses, analyze market moats, and execute with clarity."
          align="center"
          tone="dark"
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 max-w-6xl mx-auto"
        >
          {FEATURES.map((feature, i) => {
            const Icon = iconMap[feature.icon] || Brain;

            return (
              <motion.div
                key={i}
                variants={cardVariants}
                className="group relative rounded-xl border border-gray-800 bg-gray-900/60 p-7 transition-all duration-200 hover:bg-gray-900/90 hover:border-violet-500/40 hover:shadow-xl hover:shadow-black/50"
              >
                <div className="relative z-10">
                  <div className="w-11 h-11 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-center mb-5 text-violet-400 group-hover:border-violet-500/40 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="text-lg font-semibold text-gray-100 mb-2.5">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
