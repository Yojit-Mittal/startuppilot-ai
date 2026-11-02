'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { APP_DESCRIPTION } from '@/constants';

export function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
  };

  return (
    <section className="relative min-h-[calc(100vh-80px)] flex items-center justify-center pt-32 pb-20 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 z-0 grid-pattern opacity-30 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] gradient-glow opacity-40 blur-[100px] rounded-full pointer-events-none" />
      
      {/* Floating Shapes */}
      <motion.div 
        animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"
      />
      <motion.div 
        animate={{ y: [0, 30, 0], rotate: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"
      />

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center flex flex-col items-center"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <Badge variant="secondary" className="px-4 py-1.5 rounded-full glass border-primary/20 text-primary flex items-center gap-2 text-sm">
              <Sparkles className="w-4 h-4" />
              Powered by AI
            </Badge>
          </motion.div>

          <motion.h1 
            variants={itemVariants}
            className="text-display font-bold tracking-tight mb-6 max-w-4xl text-balance"
          >
            Validate Your Startup Idea in{' '}
            <span className="gradient-text">Minutes, Not Months</span>
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-body-lg text-muted-foreground mb-10 max-w-2xl text-balance"
          >
            {APP_DESCRIPTION || "Leverage the power of artificial intelligence to instantly analyze market fit, competitors, and revenue models. Build with confidence."}
          </motion.p>

          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
          >
            <Button asChild size="lg" className="w-full sm:w-auto text-base h-14 px-8 rounded-full shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
              <Link href="/signup">Start Free Analysis</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto text-base h-14 px-8 rounded-full glass group">
              <Link href="/login">
                <Play className="w-4 h-4 mr-2 group-hover:text-primary transition-colors" />
                Sign In
              </Link>
            </Button>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}
