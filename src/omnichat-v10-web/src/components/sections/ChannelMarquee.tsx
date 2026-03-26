'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';

interface ChannelItem {
  name: string;
  logo: string;
}

interface ChannelMarqueeProps {
  data: Record<string, unknown>;
}

export function ChannelMarquee({ data }: ChannelMarqueeProps) {
  const t = useTranslations('home');
  const title = (data.title as string) || t('channelMarquee');
  const channels = (data.channels as ChannelItem[]) || [];

  if (channels.length === 0) return null;

  // Duplicate items for seamless loop
  const duplicated = [...channels, ...channels];

  return (
    <section className="overflow-hidden bg-surface-muted py-12" aria-label={title}>
      <div className="container-page mb-6">
        <p className="text-center text-sm font-medium uppercase tracking-wider text-foreground-muted">
          {title}
        </p>
      </div>
      <div className="relative">
        <div
          className="flex animate-marquee items-center gap-16"
          aria-hidden="true"
        >
          {duplicated.map((channel, index) => (
            <div key={index} className="flex shrink-0 items-center gap-3">
              <Image
                src={channel.logo}
                alt={channel.name}
                width={96}
                height={32}
                className="h-8 w-auto opacity-60 grayscale transition-all hover:opacity-100 hover:grayscale-0"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
