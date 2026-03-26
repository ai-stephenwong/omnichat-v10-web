'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useNavigation } from '@/hooks/useNavigation';
import { postSubscribe } from '@/services/public.service';

export function Footer() {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const params = useParams();
  const locale = params.locale as string;

  const { data: navigation } = useNavigation(locale);
  const footerColumns = navigation?.footer ?? [];

  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setSubState('submitting');
    try {
      await postSubscribe({ email, locale });
      setSubState('success');
      setEmail('');
    } catch {
      setSubState('error');
    }
  }

  // Fallback columns if API not available
  const fallbackColumns = [
    {
      title: tNav('solutions'),
      links: [
        { label: tNav('solutions'), url: `/${locale}/solutions` },
      ],
    },
    {
      title: tNav('company'),
      links: [
        { label: tNav('contact'), url: `/${locale}/contact` },
      ],
    },
  ];

  const columns = footerColumns.length > 0 ? footerColumns : fallbackColumns;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface-muted" role="contentinfo">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand + Newsletter */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href={`/${locale}`} className="text-xl font-bold text-brand-primary" aria-label="OmniChat home">
              OmniChat
            </Link>
            <div className="mt-6">
              <p className="text-sm font-medium text-foreground">{t('newsletter')}</p>
              {subState === 'success' ? (
                <p className="mt-2 text-sm text-success">{t('newsletterSuccess')}</p>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-2 flex gap-2">
                  <label htmlFor="footer-newsletter" className="sr-only">{t('newsletterPlaceholder')}</label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('newsletterPlaceholder')}
                    required
                    className="flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                  />
                  <button
                    type="submit"
                    disabled={subState === 'submitting'}
                    className="rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-foreground-inverted transition-colors hover:bg-brand-primary-dark disabled:opacity-50"
                  >
                    {t('newsletterCta')}
                  </button>
                </form>
              )}
              {subState === 'error' && (
                <p className="mt-1 text-xs text-error">{t('newsletterError')}</p>
              )}
            </div>
          </div>

          {/* Footer columns */}
          {columns.map((column, index) => (
            <div key={index}>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">{column.title}</h3>
              <ul className="mt-4 space-y-2" role="list">
                {column.links.map((link, li) => (
                  <li key={li}>
                    <Link
                      href={link.url}
                      className="text-sm text-foreground-muted transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-foreground-muted">
            {t('copyright', { year: currentYear })}
          </p>
          <div className="flex gap-6">
            <Link href={`/${locale}/legal/privacy-policy`} className="text-sm text-foreground-muted hover:text-foreground">
              {t('privacy')}
            </Link>
            <Link href={`/${locale}/legal/terms-of-service`} className="text-sm text-foreground-muted hover:text-foreground">
              {t('terms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
