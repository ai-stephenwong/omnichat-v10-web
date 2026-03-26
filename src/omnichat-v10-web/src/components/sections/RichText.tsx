'use client';

import DOMPurify from 'dompurify';

interface RichTextProps {
  data: Record<string, unknown>;
}

export function RichText({ data }: RichTextProps) {
  const content = data.content as string | undefined;
  const title = data.title as string | undefined;

  if (!content) return null;

  const sanitizedContent = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'ul', 'ol', 'li', 'strong', 'em', 'br', 'blockquote', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'div', 'sub', 'sup', 'code', 'pre', 'hr'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'width', 'height', 'class', 'id', 'title'],
    ALLOW_DATA_ATTR: false,
  });

  return (
    <section className="section-padding bg-surface">
      <div className="container-page max-w-3xl">
        {title && (
          <h2 className="mb-8 text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
        )}
        <div
          className="prose prose-lg max-w-none text-foreground prose-headings:text-foreground prose-a:text-brand-primary prose-a:no-underline hover:prose-a:underline prose-strong:text-foreground"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />
      </div>
    </section>
  );
}
