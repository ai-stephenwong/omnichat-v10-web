import { getResend } from '../config/resend';
import { getEnv } from '../config/env';
import { escapeHtml } from '../utils/html-escape';

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const env = getEnv();
  const resend = getResend();
  const resetUrl = `${env.CMS_URL}/reset-password?token=${token}`;

  try {
    await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: email,
      subject: 'Reset your OmniChat CMS password',
      html: `<p>Click the link below to reset your password. This link expires in 1 hour.</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    });
  } catch (error) {
    console.error('Failed to send password reset email:', error);
  }
}

export async function sendEmailVerification(email: string, token: string): Promise<void> {
  const env = getEnv();
  const resend = getResend();
  const verifyUrl = `${env.APP_BASE_URL}/api/v1/auth/verify-email?token=${token}`;

  try {
    await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: email,
      subject: 'Verify your OmniChat CMS email',
      html: `<p>Click the link below to verify your email address.</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
    });
  } catch (error) {
    console.error('Failed to send verification email:', error);
  }
}

export async function sendWorkflowNotification(email: string, subject: string, body: string): Promise<void> {
  const env = getEnv();
  const resend = getResend();

  try {
    await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: email,
      subject,
      html: body,
    });
  } catch (error) {
    console.error('Failed to send workflow notification email:', error);
  }
}

export async function sendBookDemoConfirmation(email: string, name: string): Promise<void> {
  const env = getEnv();
  const resend = getResend();

  try {
    await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: email,
      subject: 'Thank you for your demo request - OmniChat',
      html: `<p>Hi ${escapeHtml(name)},</p><p>Thank you for requesting a demo. Our team will be in touch shortly.</p>`,
    });
  } catch (error) {
    console.error('Failed to send demo confirmation email:', error);
  }
}
