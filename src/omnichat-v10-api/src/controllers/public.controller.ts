import { Request, Response, NextFunction } from 'express';
import * as publicService from '../services/public.service';
import { sendBookDemoConfirmation, sendWorkflowNotification } from '../services/email.service';
import { createAuditLog, getClientIp } from '../utils/audit';
import { getEnv } from '../config/env';
import { escapeHtml } from '../utils/html-escape';
import { z } from 'zod';

const LOCALE_CODES = ['en', 'en-hk', 'en-sea', 'zh-hk', 'zh-tw', 'zh-cn', 'ja'] as const;

const bookDemoSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  company: z.string().min(1).max(200),
  phone: z.string().max(30),
  job_title: z.string().max(100).optional(),
  message: z.string().max(2000).optional(),
  locale: z.enum(LOCALE_CODES).optional(),
  utm_source: z.string().nullable().optional(),
  utm_medium: z.string().nullable().optional(),
  utm_campaign: z.string().nullable().optional(),
  utm_term: z.string().nullable().optional(),
  utm_content: z.string().nullable().optional(),
});

const subscribeSchema = z.object({
  email: z.string().email(),
  locale: z.enum(LOCALE_CODES).optional(),
  utm_source: z.string().nullable().optional(),
  utm_medium: z.string().nullable().optional(),
  utm_campaign: z.string().nullable().optional(),
});

const contactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  company: z.string().max(200).optional(),
  phone: z.string().max(30).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(5000),
  locale: z.enum(LOCALE_CODES).optional(),
});

export async function getPublicPage(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await publicService.getPublicPage(req.params.locale, req.params.slug);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    res.json(result);
  } catch (error) { next(error); }
}

export async function listPublicPages(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await publicService.listPublicPages(req.params.locale);
    res.json(result);
  } catch (error) { next(error); }
}

export async function getPublicNavigation(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await publicService.getPublicNavigation(req.params.locale);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    res.json(result);
  } catch (error) { next(error); }
}

export async function getPreviewContent(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await publicService.getPreviewContent(req.params.token);
    res.setHeader('Cache-Control', 'no-store');
    res.json(result);
  } catch (error) { next(error); }
}

export async function submitBookDemo(req: Request, res: Response, next: NextFunction) {
  try {
    const input = bookDemoSchema.parse(req.body);
    // In production, forward to HubSpot via API
    await sendBookDemoConfirmation(input.email, input.name);
    res.status(201).json({ message: 'Demo request submitted successfully' });
  } catch (error) { next(error); }
}

export async function submitSubscribe(req: Request, res: Response, next: NextFunction) {
  try {
    const input = subscribeSchema.parse(req.body);

    // Store subscription in audit_logs as a pragmatic approach
    await createAuditLog({
      action: 'create',
      entityType: 'newsletter_subscription',
      after: {
        email: input.email,
        locale: input.locale || null,
        utm_source: input.utm_source || null,
        utm_medium: input.utm_medium || null,
        utm_campaign: input.utm_campaign || null,
      },
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });

    // Send notification email to admin
    const env = getEnv();
    await sendWorkflowNotification(
      env.RESEND_FROM_EMAIL,
      'New Newsletter Subscription',
      `<p>New subscription from: <strong>${escapeHtml(input.email)}</strong></p><p>Locale: ${escapeHtml(input.locale || 'not specified')}</p>`,
    );

    res.status(201).json({ message: 'Subscribed successfully' });
  } catch (error) { next(error); }
}

export async function submitContact(req: Request, res: Response, next: NextFunction) {
  try {
    const input = contactSchema.parse(req.body);

    // Store contact submission in audit_logs
    await createAuditLog({
      action: 'create',
      entityType: 'contact_submission',
      after: {
        name: input.name,
        email: input.email,
        company: input.company || null,
        phone: input.phone || null,
        subject: input.subject || null,
        message: input.message,
        locale: input.locale || null,
      },
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });

    // Send notification email via Resend
    const env = getEnv();
    await sendWorkflowNotification(
      env.RESEND_FROM_EMAIL,
      `New Contact Form Submission${input.subject ? `: ${escapeHtml(input.subject)}` : ''}`,
      `<p><strong>From:</strong> ${escapeHtml(input.name)} (${escapeHtml(input.email)})</p>` +
      `${input.company ? `<p><strong>Company:</strong> ${escapeHtml(input.company)}</p>` : ''}` +
      `${input.phone ? `<p><strong>Phone:</strong> ${escapeHtml(input.phone)}</p>` : ''}` +
      `<p><strong>Message:</strong></p><p>${escapeHtml(input.message)}</p>`,
    );

    res.status(201).json({ message: 'Contact form submitted successfully' });
  } catch (error) { next(error); }
}

export async function listPublicCaseStudies(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await publicService.getPublicCaseStudies(req.params.locale, req.query as Record<string, string>);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    res.json(result);
  } catch (error) { next(error); }
}

export async function getPublicCaseStudy(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await publicService.getPublicCaseStudy(req.params.locale, req.params.slug);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    res.json(result);
  } catch (error) { next(error); }
}

export async function getPublicSitemap(req: Request, res: Response, next: NextFunction) {
  try {
    const xml = await publicService.getPublicSitemap(req.params.locale);
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) { next(error); }
}

export async function getPublicRedirects(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await publicService.getPublicRedirects();
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    res.json(result);
  } catch (error) { next(error); }
}
