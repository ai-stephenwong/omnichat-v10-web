import { useTranslations } from 'next-intl';

export function LoadingSpinner() {
  const t = useTranslations('common');

  return (
    <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label={t('loading')}>
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary/20 border-t-brand-primary" />
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
