'use client';

import { useState, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { formatStatValue } from '@/lib/utils';

interface StatItem {
  label: string;
  value: string;
}

interface StatsBarProps {
  data: Record<string, unknown>;
}

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [current, setCurrent] = useState(0);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    // Respect prefers-reduced-motion: skip animation entirely
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setCurrent(value);
      return;
    }

    const duration = 2000;
    const start = performance.now();

    function animate(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setCurrent(Math.floor(eased * value));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    }

    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [value]);

  return (
    <span className="gradient-text text-4xl font-bold sm:text-5xl">
      {current}
      {suffix}
    </span>
  );
}

export function StatsBar({ data }: StatsBarProps) {
  const title = data.title as string | undefined;
  const stats = (data.stats as StatItem[]) || [];
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 });

  if (stats.length === 0) return null;

  return (
    <section ref={ref} className="section-padding bg-surface" aria-label={title || 'Statistics'}>
      <div className="container-page">
        {title && (
          <h2 className="mb-12 text-center text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
        )}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {stats.map((stat, index) => {
            const { number, suffix } = formatStatValue(stat.value);
            return (
              <div key={index} className="text-center">
                {inView ? (
                  <AnimatedCounter value={number} suffix={suffix} />
                ) : (
                  <span className="gradient-text text-4xl font-bold sm:text-5xl">0{suffix}</span>
                )}
                <p className="mt-2 text-sm font-medium text-foreground-muted">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
