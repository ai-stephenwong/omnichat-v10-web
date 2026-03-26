import { lazy } from 'react';
import type { WidgetType } from '@/types';

/**
 * Maps widget_type to its lazy-loaded editor component.
 * Each editor receives: { fields, onFieldChange, disabled }
 */
export interface WidgetEditorProps {
  fields: Array<{ id: string; field_id: string; field_type: string; draft: string | null; published: string | null; maxLength?: number | null; isRequired: boolean }>;
  onFieldChange: (fieldId: string, value: string | null) => void;
  disabled?: boolean;
}

const HeroBannerEditor = lazy(() => import('@/components/widgets/HeroBannerEditor'));
const FeatureGridEditor = lazy(() => import('@/components/widgets/FeatureGridEditor'));
const RichTextWidgetEditor = lazy(() => import('@/components/widgets/RichTextWidgetEditor'));
const ImageGalleryEditor = lazy(() => import('@/components/widgets/ImageGalleryEditor'));
const VideoEmbedEditor = lazy(() => import('@/components/widgets/VideoEmbedEditor'));
const CTABannerEditor = lazy(() => import('@/components/widgets/CTABannerEditor'));
const TestimonialEditor = lazy(() => import('@/components/widgets/TestimonialEditor'));
const StatsBarEditor = lazy(() => import('@/components/widgets/StatsBarEditor'));
const FAQEditor = lazy(() => import('@/components/widgets/FAQEditor'));
const PricingTableEditor = lazy(() => import('@/components/widgets/PricingTableEditor'));
const ComparisonTableEditor = lazy(() => import('@/components/widgets/ComparisonTableEditor'));
const ContactFormEditor = lazy(() => import('@/components/widgets/ContactFormEditor'));
const TeamGridEditor = lazy(() => import('@/components/widgets/TeamGridEditor'));
const TimelineEditor = lazy(() => import('@/components/widgets/TimelineEditor'));
const LogoCloudEditor = lazy(() => import('@/components/widgets/LogoCloudEditor'));
const NewsletterEditor = lazy(() => import('@/components/widgets/NewsletterEditor'));
const ChannelMarqueeEditor = lazy(() => import('@/components/widgets/ChannelMarqueeEditor'));
const GenericWidgetEditor = lazy(() => import('@/components/widgets/GenericWidgetEditor'));

type LazyComponent = React.LazyExoticComponent<React.ComponentType<WidgetEditorProps>>;

const registry: Partial<Record<WidgetType | string, LazyComponent>> = {
  hero_banner: HeroBannerEditor,
  feature_grid: FeatureGridEditor,
  feature_detail: FeatureGridEditor,
  rich_text: RichTextWidgetEditor,
  image_gallery: ImageGalleryEditor,
  video_embed: VideoEmbedEditor,
  cta_banner: CTABannerEditor,
  testimonial_carousel: TestimonialEditor,
  stats_numbers: StatsBarEditor,
  accordion_faq: FAQEditor,
  pricing_table: PricingTableEditor,
  comparison_table: ComparisonTableEditor,
  contact_demo_form: ContactFormEditor,
  team_people: TeamGridEditor,
  timeline: TimelineEditor,
  logo_wall: LogoCloudEditor,
  newsletter_signup: NewsletterEditor,
  social_proof: ChannelMarqueeEditor,
  announcement_bar: HeroBannerEditor,
};

export function getWidgetEditor(widgetType: string): LazyComponent {
  return registry[widgetType] ?? GenericWidgetEditor;
}
