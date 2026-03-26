'use client';

import { useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import type { NavItem } from '@/lib/api/client';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
  locale: string;
}

export function MobileMenu({ open, onClose, navItems, locale }: MobileMenuProps) {
  const t = useTranslations('nav');
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  // Focus trap: keep focus within the mobile menu panel
  const handleFocusTrap = useCallback((e: KeyboardEvent) => {
    if (e.key !== 'Tab' || !panelRef.current) return;

    const focusableElements = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  }, []);

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleFocusTrap);
    }
    return () => document.removeEventListener('keydown', handleFocusTrap);
  }, [open, handleFocusTrap]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-modal lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />

      {/* Panel */}
      <nav ref={panelRef} className="absolute inset-y-0 right-0 w-full max-w-sm bg-surface shadow-modal" aria-label="Mobile navigation">
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <span className="text-xl font-bold text-brand-primary">OmniChat</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-foreground"
            aria-label="Close menu"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex flex-col gap-1 p-4">
          {navItems.map((item, index) => (
            <Link
              key={index}
              href={item.url}
              onClick={onClose}
              className="rounded-md px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="border-t border-border p-4">
          <Link
            href={`/${locale}/book-demo`}
            onClick={onClose}
            className="block w-full rounded-lg bg-brand-primary px-4 py-3 text-center text-sm font-semibold text-foreground-inverted transition-colors hover:bg-brand-primary-dark"
          >
            {t('bookDemo')}
          </Link>
          <div className="mt-4">
            <LanguageSwitcher />
          </div>
        </div>
      </nav>
    </div>
  );
}
