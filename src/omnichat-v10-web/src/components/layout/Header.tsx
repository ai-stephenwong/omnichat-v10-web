'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Menu } from 'lucide-react';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { MobileMenu } from './MobileMenu';
import { useNavigation } from '@/hooks/useNavigation';

export function Header() {
  const t = useTranslations('nav');
  const params = useParams();
  const locale = params.locale as string;
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: navigation } = useNavigation(locale);
  const headerItems = navigation?.header ?? [];

  // Fallback nav if API not available
  const fallbackNav = [
    { label: t('solutions'), url: `/${locale}/solutions` },
    { label: t('pricing'), url: `/${locale}/pricing` },
    { label: t('customers'), url: `/${locale}/case-studies` },
    { label: t('resources'), url: `/${locale}/blog` },
    { label: t('company'), url: `/${locale}/about` },
  ];

  const navItems = headerItems.length > 0 ? headerItems : fallbackNav;

  return (
    <>
      <header className="sticky top-0 z-header border-b border-border bg-surface/95 backdrop-blur-sm" role="banner">
        <div className="container-page flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href={`/${locale}`} className="flex items-center gap-2" aria-label="OmniChat home">
            <span className="text-xl font-bold text-brand-primary">OmniChat</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navItems.map((item, index) => (
              <Link
                key={index}
                href={item.url}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted hover:text-brand-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link
              href={`/${locale}/book-demo`}
              className="hidden rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-foreground-inverted transition-colors hover:bg-brand-primary-dark sm:inline-flex"
            >
              {t('bookDemo')}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-2 text-foreground lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={navItems}
        locale={locale}
      />
    </>
  );
}
