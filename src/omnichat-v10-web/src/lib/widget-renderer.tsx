'use client';

import React from 'react';
import type { PublicSection } from '@/lib/api/client';
import { HeroBanner } from '@/components/sections/HeroBanner';
import { FeatureGrid } from '@/components/sections/FeatureGrid';
import { TestimonialCarousel } from '@/components/sections/TestimonialCarousel';
import { StatsBar } from '@/components/sections/StatsBar';
import { ChannelMarquee } from '@/components/sections/ChannelMarquee';
import { CTABanner } from '@/components/sections/CTABanner';
import { PricingTable } from '@/components/sections/PricingTable';
import { FAQAccordion } from '@/components/sections/FAQAccordion';
import { ContactForm } from '@/components/sections/ContactForm';
import { BookDemoForm } from '@/components/sections/BookDemoForm';
import { RichText } from '@/components/sections/RichText';
import { ImageGallery } from '@/components/sections/ImageGallery';
import { VideoEmbed } from '@/components/sections/VideoEmbed';
import { TeamGrid } from '@/components/sections/TeamGrid';
import { TimelineSection } from '@/components/sections/TimelineSection';
import { LogoCloud } from '@/components/sections/LogoCloud';
import { ComparisonTable } from '@/components/sections/ComparisonTable';
import { NewsletterSignup } from '@/components/sections/NewsletterSignup';

const WIDGET_MAP: Record<string, React.ComponentType<{ data: Record<string, unknown> }>> = {
  hero_banner: HeroBanner,
  feature_grid: FeatureGrid,
  testimonial_carousel: TestimonialCarousel,
  stats_bar: StatsBar,
  channel_marquee: ChannelMarquee,
  cta_banner: CTABanner,
  pricing_table: PricingTable,
  faq_accordion: FAQAccordion,
  contact_form: ContactForm,
  book_demo_form: BookDemoForm,
  rich_text: RichText,
  image_gallery: ImageGallery,
  video_embed: VideoEmbed,
  team_grid: TeamGrid,
  timeline: TimelineSection,
  logo_cloud: LogoCloud,
  comparison_table: ComparisonTable,
  newsletter_signup: NewsletterSignup,
};

interface WidgetRendererProps {
  sections: PublicSection[];
}

export function WidgetRenderer({ sections }: WidgetRendererProps) {
  const sorted = [...sections].sort((a, b) => a.position - b.position);

  return (
    <>
      {sorted.map((section, index) => {
        const Component = WIDGET_MAP[section.widget_type];
        if (!Component) {
          if (process.env.NODE_ENV === 'development') {
            return (
              <div key={index} className="bg-warning/10 p-4 text-center text-sm text-foreground-muted">
                Unknown widget type: <code>{section.widget_type}</code>
              </div>
            );
          }
          return null;
        }
        return <Component key={`${section.widget_type}-${index}`} data={section.data} />;
      })}
    </>
  );
}
