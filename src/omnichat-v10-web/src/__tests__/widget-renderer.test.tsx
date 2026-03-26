import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';

// Mock all the section components to avoid their internal dependencies (next-intl, useParams, etc.)
vi.mock('@/components/sections/HeroBanner', () => ({
  HeroBanner: ({ data }: { data: Record<string, unknown> }) => <div data-testid="hero_banner">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/FeatureGrid', () => ({
  FeatureGrid: ({ data }: { data: Record<string, unknown> }) => <div data-testid="feature_grid">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/TestimonialCarousel', () => ({
  TestimonialCarousel: ({ data }: { data: Record<string, unknown> }) => <div data-testid="testimonial_carousel">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/StatsBar', () => ({
  StatsBar: ({ data }: { data: Record<string, unknown> }) => <div data-testid="stats_bar">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/ChannelMarquee', () => ({
  ChannelMarquee: ({ data }: { data: Record<string, unknown> }) => <div data-testid="channel_marquee">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/CTABanner', () => ({
  CTABanner: ({ data }: { data: Record<string, unknown> }) => <div data-testid="cta_banner">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/PricingTable', () => ({
  PricingTable: ({ data }: { data: Record<string, unknown> }) => <div data-testid="pricing_table">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/FAQAccordion', () => ({
  FAQAccordion: ({ data }: { data: Record<string, unknown> }) => <div data-testid="faq_accordion">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/ContactForm', () => ({
  ContactForm: ({ data }: { data: Record<string, unknown> }) => <div data-testid="contact_form">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/BookDemoForm', () => ({
  BookDemoForm: ({ data }: { data: Record<string, unknown> }) => <div data-testid="book_demo_form">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/RichText', () => ({
  RichText: ({ data }: { data: Record<string, unknown> }) => <div data-testid="rich_text">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/ImageGallery', () => ({
  ImageGallery: ({ data }: { data: Record<string, unknown> }) => <div data-testid="image_gallery">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/VideoEmbed', () => ({
  VideoEmbed: ({ data }: { data: Record<string, unknown> }) => <div data-testid="video_embed">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/TeamGrid', () => ({
  TeamGrid: ({ data }: { data: Record<string, unknown> }) => <div data-testid="team_grid">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/TimelineSection', () => ({
  TimelineSection: ({ data }: { data: Record<string, unknown> }) => <div data-testid="timeline">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/LogoCloud', () => ({
  LogoCloud: ({ data }: { data: Record<string, unknown> }) => <div data-testid="logo_cloud">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/ComparisonTable', () => ({
  ComparisonTable: ({ data }: { data: Record<string, unknown> }) => <div data-testid="comparison_table">{JSON.stringify(data)}</div>,
}));
vi.mock('@/components/sections/NewsletterSignup', () => ({
  NewsletterSignup: ({ data }: { data: Record<string, unknown> }) => <div data-testid="newsletter_signup">{JSON.stringify(data)}</div>,
}));

import { WidgetRenderer } from '@/lib/widget-renderer';

describe('WidgetRenderer', () => {
  it('should render sections in position order', () => {
    const sections = [
      { widget_type: 'rich_text', position: 2, data: { body: 'second' } },
      { widget_type: 'hero_banner', position: 0, data: { title: 'first' } },
      { widget_type: 'cta_banner', position: 1, data: { text: 'middle' } },
    ];

    render(<WidgetRenderer sections={sections} />);

    const heroEl = screen.getByTestId('hero_banner');
    const ctaEl = screen.getByTestId('cta_banner');
    const richEl = screen.getByTestId('rich_text');

    // Verify all rendered
    expect(heroEl).toBeInTheDocument();
    expect(ctaEl).toBeInTheDocument();
    expect(richEl).toBeInTheDocument();

    // Verify order in DOM
    const allTestIds = screen.getAllByTestId(/hero_banner|cta_banner|rich_text/);
    expect(allTestIds[0]).toBe(heroEl);
    expect(allTestIds[1]).toBe(ctaEl);
    expect(allTestIds[2]).toBe(richEl);
  });

  it('should map all 18 widget types to components', () => {
    const widgetTypes = [
      'hero_banner', 'feature_grid', 'testimonial_carousel', 'stats_bar',
      'channel_marquee', 'cta_banner', 'pricing_table', 'faq_accordion',
      'contact_form', 'book_demo_form', 'rich_text', 'image_gallery',
      'video_embed', 'team_grid', 'timeline', 'logo_cloud',
      'comparison_table', 'newsletter_signup',
    ];

    const sections = widgetTypes.map((type, i) => ({
      widget_type: type,
      position: i,
      data: { type },
    }));

    render(<WidgetRenderer sections={sections} />);

    for (const type of widgetTypes) {
      expect(screen.getByTestId(type)).toBeInTheDocument();
    }
  });

  it('should skip unknown widget types in production', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const sections = [
      { widget_type: 'unknown_widget', position: 0, data: {} },
      { widget_type: 'hero_banner', position: 1, data: { title: 'Test' } },
    ];

    const { container } = render(<WidgetRenderer sections={sections} />);

    expect(screen.getByTestId('hero_banner')).toBeInTheDocument();
    // Unknown widget should not render anything
    expect(container.querySelector('[data-testid="unknown_widget"]')).toBeNull();

    process.env.NODE_ENV = originalEnv;
  });

  it('should render empty when sections array is empty', () => {
    const { container } = render(<WidgetRenderer sections={[]} />);
    expect(container.innerHTML).toBe('');
  });

  it('should pass data prop correctly to each widget', () => {
    const sections = [
      { widget_type: 'hero_banner', position: 0, data: { title: 'Hello', subtitle: 'World' } },
    ];

    render(<WidgetRenderer sections={sections} />);

    const heroEl = screen.getByTestId('hero_banner');
    expect(heroEl.textContent).toContain('Hello');
    expect(heroEl.textContent).toContain('World');
  });
});
