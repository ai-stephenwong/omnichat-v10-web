'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  data: Record<string, unknown>;
}

export function FAQAccordion({ data }: FAQAccordionProps) {
  const title = data.title as string | undefined;
  const items = (data.items as FAQItem[]) || [];

  if (items.length === 0) return null;

  return (
    <section className="section-padding bg-surface" aria-labelledby={title ? 'faq-title' : undefined}>
      <div className="container-page max-w-3xl">
        {title && (
          <h2 id="faq-title" className="mb-12 text-center text-3xl font-bold text-foreground sm:text-4xl">
            {title}
          </h2>
        )}

        <Accordion.Root type="single" collapsible className="space-y-3">
          {items.map((item, index) => (
            <Accordion.Item
              key={index}
              value={`faq-${index}`}
              className="rounded-lg border border-border bg-surface-elevated"
            >
              <Accordion.Trigger className="group flex w-full items-center justify-between px-6 py-4 text-left text-base font-medium text-foreground transition-colors hover:text-brand-primary">
                {item.question}
                <ChevronDown className="h-5 w-5 shrink-0 text-foreground-muted transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
              </Accordion.Trigger>
              <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <div className="px-6 pb-4 text-sm leading-relaxed text-foreground-muted">
                  {item.answer}
                </div>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
