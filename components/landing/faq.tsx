'use client';

import React from 'react';
import { FAQS } from '@/constants';
import { SectionHeader } from '@/components/common/section-header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export function FAQ() {
  return (
    <section id="faq" className="py-24 lg:py-32 relative bg-secondary/10">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <SectionHeader 
          title="Frequently Asked Questions"
          description="Everything you need to know about the product."
          align="center"
        />

        <div className="mt-12 glass rounded-2xl border border-border/50 p-6 md:p-8">
          <Accordion type="single" collapsible className="w-full">
            {FAQS?.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="border-border/50 last:border-0"
              >
                <AccordionTrigger className="text-left text-base font-medium hover:text-primary transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
