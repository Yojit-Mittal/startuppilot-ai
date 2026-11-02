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
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  };

  return (
    <section id="features" className="py-24 lg:py-32 relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeader
          eyebrow="Features"
          title="Everything You Need to Validate"
          description="A complete suite of AI-powered tools designed specifically for founders to validate, refine, and launch their startup ideas faster."
          align="center"
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 max-w-6xl mx-auto"
        >
          {FEATURES.map((feature, i) => {
            const Icon = iconMap[feature.icon] || Brain;

            return (
              <motion.div
                key={i}
                variants={cardVariants}
                className="group glass rounded-2xl p-8 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-0" />

                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/15 transition-colors">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>

                  <h3 className="text-xl font-semibold text-foreground mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-muted-foreground leading-relaxed">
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
