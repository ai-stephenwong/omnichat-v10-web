'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { postBookDemo } from '@/services/public.service';

interface BookDemoFormProps {
  data: Record<string, unknown>;
}

export function BookDemoForm({ data }: BookDemoFormProps) {
  const t = useTranslations('bookDemo');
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
      await postBookDemo({
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        company: formData.get('company') as string,
        phone: formData.get('phone') as string,
        job_title: (formData.get('job_title') as string) || undefined,
        message: (formData.get('message') as string) || undefined,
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
    <section className="section-padding bg-surface" aria-labelledby="book-demo-title">
      <div className="container-page max-w-2xl">
        <div className="mb-8 text-center">
          <h2 id="book-demo-title" className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-4 text-lg text-foreground-muted">{subtitle}</p>}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="demo-name" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formName')} <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                id="demo-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
            <div>
              <label htmlFor="demo-email" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formEmail')} <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                id="demo-email"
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
              <label htmlFor="demo-company" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formCompany')} <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                id="demo-company"
                name="company"
                type="text"
                required
                autoComplete="organization"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
            <div>
              <label htmlFor="demo-phone" className="mb-1.5 block text-sm font-medium text-foreground">
                {t('formPhone')} <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                id="demo-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="demo-job-title" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('formJobTitle')}
            </label>
            <input
              id="demo-job-title"
              name="job_title"
              type="text"
              className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
            />
          </div>

          <div>
            <label htmlFor="demo-message" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('formMessage')}
            </label>
            <textarea
              id="demo-message"
              name="message"
              rows={4}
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
