'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { postSubscribe } from '@/services/public.service';

interface NewsletterSignupProps {
  data: Record<string, unknown>;
}

export function NewsletterSignup({ data }: NewsletterSignupProps) {
  const t = useTranslations('footer');
  const params = useParams();
  const locale = params.locale as string;

  const title = (data.title as string) || t('newsletter');

  const [email, setEmail] = useState('');
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setFormState('submitting');

    try {
      await postSubscribe({ email, locale });
      setFormState('success');
      setEmail('');
    } catch {
      setFormState('error');
    }
  }

  return (
    <section className="section-padding bg-surface-muted" aria-label={title}>
      <div className="container-page max-w-xl text-center">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>

        {formState === 'success' ? (
          <p className="mt-4 text-success">{t('newsletterSuccess')}</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex gap-3">
            <label htmlFor="newsletter-email" className="sr-only">
              {t('newsletterPlaceholder')}
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('newsletterPlaceholder')}
              required
              className="flex-1 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
            />
            <button
              type="submit"
              disabled={formState === 'submitting'}
              className="rounded-lg bg-brand-primary px-6 py-2.5 text-sm font-semibold text-foreground-inverted transition-colors hover:bg-brand-primary-dark disabled:opacity-50"
            >
              {t('newsletterCta')}
            </button>
          </form>
        )}
        {formState === 'error' && (
          <p className="mt-2 text-sm text-error" role="alert">{t('newsletterError')}</p>
        )}
      </div>
    </section>
  );
}
