'use client';

import Image from 'next/image';

interface LogoItem {
  name: string;
  logo: string;
  url?: string;
}

interface LogoCloudProps {
  data: Record<string, unknown>;
}

export function LogoCloud({ data }: LogoCloudProps) {
  const title = data.title as string | undefined;
  const subtitle = data.subtitle as string | undefined;
  const logos = (data.logos as LogoItem[]) || [];

  if (logos.length === 0) return null;

  return (
    <section className="section-padding bg-surface-muted" aria-label={title || 'Partners'}>
      <div className="container-page">
        {title && (
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
            {subtitle && <p className="mt-4 text-lg text-foreground-muted">{subtitle}</p>}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
          {logos.map((logo, index) => {
            const img = (
              <Image
                src={logo.logo}
                alt={logo.name}
                width={120}
                height={40}
                className="h-10 w-auto opacity-60 grayscale transition-all hover:opacity-100 hover:grayscale-0"
                loading="lazy"
              />
            );

            return logo.url ? (
              <a key={index} href={logo.url} target="_blank" rel="noopener noreferrer" aria-label={logo.name}>
                {img}
              </a>
            ) : (
              <div key={index}>{img}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
