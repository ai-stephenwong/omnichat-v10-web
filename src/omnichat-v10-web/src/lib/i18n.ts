import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

export const locales = ['en', 'en-hk', 'zh-hk', 'zh-tw', 'zh-cn', 'en-sea', 'ja'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const localeNames: Record<Locale, string> = {
  'en': 'English',
  'en-hk': 'English (HK)',
  'zh-hk': '繁體中文 (香港)',
  'zh-tw': '繁體中文 (台灣)',
  'zh-cn': '简体中文',
  'en-sea': 'English (SEA)',
  'ja': '日本語',
};

/** Maps our locale codes to BCP 47 hreflang values */
export const localeToHreflang: Record<Locale, string> = {
  'en': 'en',
  'en-hk': 'en-HK',
  'zh-hk': 'zh-Hant-HK',
  'zh-tw': 'zh-Hant-TW',
  'zh-cn': 'zh-Hans-CN',
  'en-sea': 'en-SG',
  'ja': 'ja',
};

/** Maps locale to HTML lang attribute */
export const localeToHtmlLang: Record<Locale, string> = {
  'en': 'en',
  'en-hk': 'en',
  'zh-hk': 'zh-Hant',
  'zh-tw': 'zh-Hant',
  'zh-cn': 'zh-Hans',
  'en-sea': 'en',
  'ja': 'ja',
};

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as Locale)) notFound();

  return {
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
