'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Pencil, Cpu, Rocket, type LucideIcon } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '@/constants';
import { SectionHeader } from '@/components/common/section-header';

const iconMap: Record<string, LucideIcon> = {
  pencil: Pencil,
  cpu: Cpu,
  rocket: Rocket,
};

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 lg:py-32 bg-slate-950 text-gray-100 relative border-t border-gray-900">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeader
          eyebrow="Workflow"
          title="Three Steps to Validate Your Idea"
          description="Go from rough concept to actionable roadmap in less time than it takes to drink a cup of coffee."
          align="center"
          tone="dark"
        />

        <div className="mt-20 max-w-5xl mx-auto relative">
          {/* Subtle Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-[12%] right-[12%] h-px bg-gradient-to-r from-gray-800 via-violet-500/30 to-gray-800" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 relative z-10">
            {HOW_IT_WORKS_STEPS.map((step, i) => {
              const Icon = iconMap[step.icon] || Rocket;

              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.45, delay: i * 0.15 }}
                  className="flex flex-col items-center text-center relative"
                >
                  <div className="w-20 h-20 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center mb-6 relative group transition-colors hover:border-violet-500/40">
                    <div className="w-12 h-12 rounded-xl bg-gray-950 border border-gray-800 flex items-center justify-center text-violet-400 shadow-inner">
                      <Icon className="w-5 h-5" />
                    </div>

                    {/* Step Number Badge */}
                    <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-violet-400 text-gray-950 flex items-center justify-center text-xs font-bold shadow-md shadow-violet-500/20 font-mono">
                      {step.step}
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-100 mb-2">
                    {step.title}
                  </h3>

                  <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
