import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes with clsx + tailwind-merge */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Site base URL for generating absolute URLs */
export function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  if (!url) {
    throw new Error('NEXT_PUBLIC_SITE_URL environment variable is not set');
  }
  return url;
}

/** Build absolute URL from path and locale */
export function buildAbsoluteUrl(locale: string, path: string = ''): string {
  const base = getSiteUrl();
  return `${base}/${locale}${path ? `/${path}` : ''}`;
}

/** Format number with animation-friendly string (e.g., "10K+", "3.2x") */
export function formatStatValue(value: string): { number: number; suffix: string } {
  const match = value.match(/^([\d.]+)(.*)$/);
  if (!match) return { number: 0, suffix: value };
  return { number: parseFloat(match[1]), suffix: match[2] };
}
