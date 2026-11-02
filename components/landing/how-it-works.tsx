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
    <section id="how-it-works" className="py-24 lg:py-32 bg-secondary/30 relative">
      <div className="container mx-auto px-4 md:px-6">
        <SectionHeader
          eyebrow="How It Works"
          title="Three Simple Steps to Validate Your Idea"
          description="Go from rough concept to actionable roadmap in less time than it takes to drink a cup of coffee."
          align="center"
        />

        <div className="mt-20 max-w-5xl mx-auto relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-border via-primary/30 to-border" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 relative z-10">
            {HOW_IT_WORKS_STEPS.map((step, i) => {
              const Icon = iconMap[step.icon] || Rocket;

              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: i * 0.2 }}
                  className="flex flex-col items-center text-center relative"
                >
                  <div className="w-24 h-24 rounded-full bg-background border-2 border-primary/20 shadow-xl flex items-center justify-center mb-8 relative">
                    <div
                      className="absolute inset-0 bg-primary/10 rounded-full animate-pulse-soft"
                      style={{ animationDelay: `${i * 0.5}s` }}
                    />
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center text-primary-foreground shadow-inner">
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Number Badge */}
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center text-sm font-bold shadow-sm">
                      {step.step}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-foreground mb-4">
                    {step.title}
                  </h3>

                  <p className="text-muted-foreground leading-relaxed max-w-sm">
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
