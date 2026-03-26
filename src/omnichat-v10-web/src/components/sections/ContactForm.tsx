'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { postContact } from '@/services/public.service';

interface ContactFormProps {
  data: Record<string, unknown>;
}

export function ContactForm({ data }: ContactFormProps) {
  const t = useTranslations('contact');
  const params = useParams();
  const locale = params.locale as string;

  const title = (data.title as string) || t('title');
  const subtitle = (data.subtitle as string) || t('subtitle');

  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormState('submitting');
    setErrorMessage('');

    const formData = new FormData(e.currentTarget);
    try {
      await postContact({
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        company: (formData.get('company') as string) || undefined,
        phone: (formData.get('phone') as string) || undefined,
        subject: (formData.get('subject') as string) || undefined,
        message: formData.get('message') as string,
        locale,
      });
      setFormState('success');
    } catch {
      setFormState('error');
      setErrorMessage(t('formError'));
    }
  }

  if (formState === 'success') {
    return (
      <section className="section-padding bg-surface">
        <div className="container-page max-w-2xl text-center">
          <div className="rounded-xl border border-success/30 bg-success/5 p-8">
            <p className="text-lg font-semibold text-success">{t('formSuccess')}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-padding bg-surface" aria-labelledby="contact-form-title">
      <div className="container-page max-w-2xl">
        <div className="mb-8 text-center">
          <h2 id="contact-form-title" className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-4 text-lg text-foreground-muted">{subtitle}</p>}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formName')} <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formEmail')} <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-company" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formCompany')}
              </label>
              <input
                id="contact-company"
                name="company"
                type="text"
                autoComplete="organization"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formPhone')}
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('formSubject')}
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('formMessage')} <span className="text-error" aria-hidden="true">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
            />
          </div>

          {formState === 'error' && (
            <p className="text-sm text-error" role="alert">{errorMessage}</p>
          )}

          <button
            type="submit"
            disabled={formState === 'submitting'}
            className="w-full rounded-lg bg-brand-primary px-6 py-3 text-sm font-semibold text-foreground-inverted transition-colors hover:bg-brand-primary-dark disabled:opacity-50"
          >
            {formState === 'submitting' ? '...' : t('formSubmit')}
          </button>
        </form>
      </div>
    </section>
  );
}
