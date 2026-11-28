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
    <section id="faq" className="py-24 lg:py-32 relative bg-slate-950 text-gray-100 border-t border-gray-900">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <SectionHeader 
          eyebrow="Answers"
          title="Frequently Asked Questions"
          description="Everything you need to know about StartupPilot AI and early-stage validation."
          align="center"
          tone="dark"
        />

        <div className="mt-12 rounded-xl border border-gray-800 bg-gray-900/60 p-6 md:p-8">
          <Accordion type="single" collapsible className="w-full">
            {FAQS?.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="border-gray-800 last:border-0"
              >
                <AccordionTrigger className="text-left text-base font-medium text-gray-200 hover:text-violet-300 transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-400 leading-relaxed text-sm">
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
