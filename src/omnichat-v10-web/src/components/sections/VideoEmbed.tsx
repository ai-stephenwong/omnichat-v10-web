'use client';

interface VideoEmbedProps {
  data: Record<string, unknown>;
}

function getEmbedUrl(url: string): string | null {
  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  if (ytMatch) return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`;

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;

  return url;
}

export function VideoEmbed({ data }: VideoEmbedProps) {
  const title = data.title as string | undefined;
  const url = data.url as string | undefined;
  const caption = data.caption as string | undefined;

  if (!url) return null;

  const embedUrl = getEmbedUrl(url);
  if (!embedUrl) return null;

  return (
    <section className="section-padding bg-surface" aria-label={title || 'Video'}>
      <div className="container-page max-w-4xl">
        {title && (
          <h2 className="mb-8 text-center text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
        )}
        <div className="relative overflow-hidden rounded-xl shadow-elevated" style={{ paddingBottom: '56.25%' }}>
          <iframe
            src={embedUrl}
            title={title || 'Embedded video'}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
        {caption && (
          <p className="mt-4 text-center text-sm text-foreground-muted">{caption}</p>
        )}
      </div>
    </section>
  );
}
