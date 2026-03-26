import { z } from 'zod';

const LOCALE_CODES = ['en', 'en-hk', 'en-sea', 'zh-hk', 'zh-tw', 'zh-cn', 'ja'] as const;
const USER_ROLES = ['super_admin', 'admin', 'normal_user'] as const;

const passwordSchema = z.string().min(12).max(128)
  .refine(val => /[a-z]/.test(val), 'Must contain a lowercase letter')
  .refine(val => /[A-Z]/.test(val), 'Must contain an uppercase letter')
  .refine(val => /[0-9]/.test(val), 'Must contain a digit')
  .refine(val => /[^a-zA-Z0-9]/.test(val), 'Must contain a special character');

export const registerSchema = z.object({
  email: z.string().email().max(255),
  password: passwordSchema,
  name: z.string().min(1).max(100),
  role: z.enum(USER_ROLES),
  allowed_locales: z.array(z.enum(LOCALE_CODES)).optional(),
  allowed_page_groups: z.array(z.string()).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
});

export const mfaVerifySchema = z.object({
  code: z.string().regex(/^\d{6}$/),
  mfa_token: z.string().optional(),
});

export const mfaDisableSchema = z.object({
  code: z.string().regex(/^\d{6}$/),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type MfaVerifyInput = z.infer<typeof mfaVerifySchema>;
export type MfaDisableInput = z.infer<typeof mfaDisableSchema>;
