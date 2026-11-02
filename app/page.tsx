import React from 'react';
import {
  Navbar,
  Hero,
  Features,
  HowItWorks,
  FAQ,
  Footer
} from '@/components/landing';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <HowItWorks />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
