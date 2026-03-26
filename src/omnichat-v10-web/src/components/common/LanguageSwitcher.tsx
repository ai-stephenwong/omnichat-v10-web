'use client';

import { useParams, usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { locales, localeNames, type Locale } from '@/lib/i18n';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Globe } from 'lucide-react';

export function LanguageSwitcher() {
  const t = useTranslations('common');
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const currentLocale = params.locale as Locale;

  function handleLocaleChange(newLocale: Locale) {
    // Replace current locale prefix with new one
    const segments = pathname.split('/');
    segments[1] = newLocale;
    const newPath = segments.join('/');
    document.cookie = `locale=${newLocale}; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax`;
    router.push(newPath);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-foreground transition-colors hover:bg-surface-muted"
          aria-label={t('language')}
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{localeNames[currentLocale]}</span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-tooltip min-w-[180px] rounded-lg border border-border bg-surface p-1 shadow-elevated"
          sideOffset={4}
          align="end"
        >
          {locales.map((loc) => (
            <DropdownMenu.Item
              key={loc}
              onSelect={() => handleLocaleChange(loc)}
              className="flex cursor-pointer items-center rounded-md px-3 py-2 text-sm text-foreground outline-none transition-colors data-[highlighted]:bg-surface-muted"
            >
              <span className={loc === currentLocale ? 'font-semibold text-brand-primary' : ''}>
                {localeNames[loc]}
              </span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
