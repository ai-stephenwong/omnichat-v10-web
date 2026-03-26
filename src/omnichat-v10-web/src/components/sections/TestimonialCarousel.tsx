'use client';

import { useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

interface Testimonial {
  quote: string;
  author: string;
  role?: string;
  company?: string;
  avatar?: string;
}

interface TestimonialCarouselProps {
  data: Record<string, unknown>;
}

export function TestimonialCarousel({ data }: TestimonialCarouselProps) {
  const title = data.title as string | undefined;
  const testimonials = (data.testimonials as Testimonial[]) || [];

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'center' },
    [Autoplay({ delay: 5000, stopOnInteraction: true })]
  );

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (testimonials.length === 0) return null;

  return (
    <section className="section-padding bg-surface-muted" aria-label={title || 'Testimonials'}>
      <div className="container-page">
        {title && (
          <h2 className="mb-12 text-center text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
        )}

        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {testimonials.map((item, index) => (
                <div key={index} className="min-w-0 flex-[0_0_100%] px-4 sm:flex-[0_0_80%] lg:flex-[0_0_50%]">
                  <blockquote className="rounded-xl border border-border bg-surface p-8 shadow-card">
                    <Quote className="mb-4 h-8 w-8 text-brand-primary/30" aria-hidden="true" />
                    <p className="text-lg text-foreground">{item.quote}</p>
                    <footer className="mt-6 flex items-center gap-4">
                      {item.avatar && (
                        <img
                          src={item.avatar}
                          alt={item.author}
                          className="h-12 w-12 rounded-full object-cover"
                          loading="lazy"
                        />
                      )}
                      <div>
                        <cite className="block text-sm font-semibold not-italic text-foreground">
                          {item.author}
                        </cite>
                        {(item.role || item.company) && (
                          <span className="text-sm text-foreground-muted">
                            {item.role}{item.role && item.company ? ', ' : ''}{item.company}
                          </span>
                        )}
                      </div>
                    </footer>
                  </blockquote>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={scrollPrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-surface p-2 shadow-card transition-colors hover:bg-surface-muted"
            aria-label="Previous testimonial"
            type="button"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-surface p-2 shadow-card transition-colors hover:bg-surface-muted"
            aria-label="Next testimonial"
            type="button"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
