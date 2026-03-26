'use client';

import { useTranslations } from 'next-intl';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const t = useTranslations('common');

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-bold text-error">{t('errorTitle')}</h1>
      <p className="mt-4 text-xl text-foreground">{t('error')}</p>
      <p className="mt-2 text-sm text-foreground-muted">
        {error.message || t('errorGeneric')}
      </p>
      <button
        onClick={reset}
        className="mt-8 inline-flex rounded-lg bg-brand-primary px-6 py-3 text-sm font-semibold text-foreground-inverted transition-colors hover:bg-brand-primary-dark"
      >
        {t('retry')}
      </button>
    </div>
  );
}
