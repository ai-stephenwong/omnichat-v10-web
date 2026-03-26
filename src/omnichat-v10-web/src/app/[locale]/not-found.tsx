import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function NotFound() {
  const t = useTranslations('common');

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-bold text-brand-primary">404</h1>
      <p className="mt-4 text-xl text-foreground">{t('notFoundTitle')}</p>
      <p className="mt-2 text-foreground-muted">{t('notFoundDescription')}</p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-lg bg-brand-primary px-6 py-3 text-sm font-semibold text-foreground-inverted transition-colors hover:bg-brand-primary-dark"
      >
        {t('backTo', { page: t('home') })}
      </Link>
    </div>
  );
}
