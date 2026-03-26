'use client';

import { motion } from 'framer-motion';

interface TimelineItem {
  year: string;
  title: string;
  description: string;
}

interface TimelineSectionProps {
  data: Record<string, unknown>;
}

export function TimelineSection({ data }: TimelineSectionProps) {
  const title = data.title as string | undefined;
  const items = (data.items as TimelineItem[]) || [];

  if (items.length === 0) return null;

  return (
    <section className="section-padding bg-surface" aria-labelledby={title ? 'timeline-title' : undefined}>
      <div className="container-page max-w-3xl">
        {title && (
          <h2 id="timeline-title" className="mb-12 text-center text-3xl font-bold text-foreground sm:text-4xl">
            {title}
          </h2>
        )}

        <div className="relative border-l-2 border-brand-primary/20 pl-8">
          {items.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="relative mb-10 last:mb-0"
            >
              <div className="absolute -left-[2.55rem] top-1 h-4 w-4 rounded-full border-2 border-brand-primary bg-surface" aria-hidden="true" />
              <span className="text-sm font-bold text-brand-primary">{item.year}</span>
              <h3 className="mt-1 text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="mt-1 text-sm text-foreground-muted">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
