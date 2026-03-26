import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, mfaVerifySchema } from '../validators/auth.validator';
import { updateUserSchema, updatePermissionsSchema } from '../validators/users.validator';
import { createPageSchema, updatePageSchema, addSectionSchema, reorderSectionsSchema, rejectSchema, scheduleSchema, batchOperationSchema } from '../validators/content.validator';
import { updateMediaSchema } from '../validators/media.validator';

describe('Auth Validators', () => {
  describe('registerSchema', () => {
    it('should accept valid registration input', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'StrongPass123!@#',
        name: 'Test User',
        role: 'admin',
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const result = registerSchema.safeParse({
        email: 'not-an-email',
        password: 'StrongPass123!@#',
        name: 'Test User',
        role: 'admin',
      });
      expect(result.success).toBe(false);
    });

    it('should reject short password', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'Short1!',
        name: 'Test User',
        role: 'admin',
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid role', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'StrongPass123!@#',
        name: 'Test User',
        role: 'invalid_role',
      });
      expect(result.success).toBe(false);
    });

    it('should accept normal_user with locales and page groups', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'StrongPass123!@#',
        name: 'Test User',
        role: 'normal_user',
        allowed_locales: ['en', 'zh-hk'],
        allowed_page_groups: ['solutions', 'platform'],
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid locale codes', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'StrongPass123!@#',
        name: 'Test User',
        role: 'normal_user',
        allowed_locales: ['en', 'invalid'],
      });
      expect(result.success).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('should accept valid login input', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'anyPassword',
      });
      expect(result.success).toBe(true);
    });

    it('should reject missing email', () => {
      const result = loginSchema.safeParse({ password: 'anyPassword' });
      expect(result.success).toBe(false);
    });
  });

  describe('forgotPasswordSchema', () => {
    it('should accept valid email', () => {
      const result = forgotPasswordSchema.safeParse({ email: 'test@example.com' });
      expect(result.success).toBe(true);
    });
  });

  describe('resetPasswordSchema', () => {
    it('should accept valid token and password', () => {
      const result = resetPasswordSchema.safeParse({
        token: 'some-token-value',
        password: 'NewStrongPass1!@',
      });
      expect(result.success).toBe(true);
    });
  });

  describe('mfaVerifySchema', () => {
    it('should accept valid 6-digit code', () => {
      const result = mfaVerifySchema.safeParse({ code: '123456' });
      expect(result.success).toBe(true);
    });

    it('should reject non-6-digit code', () => {
      const result = mfaVerifySchema.safeParse({ code: '12345' });
      expect(result.success).toBe(false);
    });

    it('should accept code with mfa_token', () => {
      const result = mfaVerifySchema.safeParse({ code: '123456', mfa_token: 'some-token' });
      expect(result.success).toBe(true);
    });
  });
});

describe('User Validators', () => {
  describe('updateUserSchema', () => {
    it('should accept partial update', () => {
      const result = updateUserSchema.safeParse({ name: 'New Name' });
      expect(result.success).toBe(true);
    });

    it('should accept role change', () => {
      const result = updateUserSchema.safeParse({ role: 'admin' });
      expect(result.success).toBe(true);
    });

    it('should reject invalid role', () => {
      const result = updateUserSchema.safeParse({ role: 'invalid' });
      expect(result.success).toBe(false);
    });
  });

  describe('updatePermissionsSchema', () => {
    it('should accept valid permissions', () => {
      const result = updatePermissionsSchema.safeParse({
        allowed_locales: ['en', 'zh-hk'],
        allowed_page_groups: ['solutions'],
      });
      expect(result.success).toBe(true);
    });

    it('should require both fields', () => {
      const result = updatePermissionsSchema.safeParse({ allowed_locales: ['en'] });
      expect(result.success).toBe(false);
    });
  });
});

describe('Content Validators', () => {
  describe('createPageSchema', () => {
    it('should accept valid page input', () => {
      const result = createPageSchema.safeParse({
        title: 'My Page',
        slug: 'my-page',
        page_group: 'solutions',
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid slug', () => {
      const result = createPageSchema.safeParse({
        title: 'My Page',
        slug: 'My Page!!',
        page_group: 'solutions',
      });
      expect(result.success).toBe(false);
    });

    it('should accept slug with numbers', () => {
      const result = createPageSchema.safeParse({
        title: 'Feature 2',
        slug: 'feature-2',
        page_group: 'features',
      });
      expect(result.success).toBe(true);
    });
  });

  describe('rejectSchema', () => {
    it('should require comment', () => {
      const result = rejectSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it('should accept comment within limits', () => {
      const result = rejectSchema.safeParse({ comment: 'Needs revision' });
      expect(result.success).toBe(true);
    });
  });

  describe('scheduleSchema', () => {
    it('should accept valid schedule', () => {
      const result = scheduleSchema.safeParse({
        action_type: 'publish',
        scheduled_at: '2026-04-01T10:00:00Z',
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid action type', () => {
      const result = scheduleSchema.safeParse({
        action_type: 'archive',
        scheduled_at: '2026-04-01T10:00:00Z',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('batchOperationSchema', () => {
    it('should accept valid batch operation', () => {
      const result = batchOperationSchema.safeParse({
        operation: 'submit',
        items: [{ page_id: '550e8400-e29b-41d4-a716-446655440000', locale: 'en' }],
      });
      expect(result.success).toBe(true);
    });

    it('should require at least one item', () => {
      const result = batchOperationSchema.safeParse({ operation: 'submit', items: [] });
      expect(result.success).toBe(false);
    });
  });
});

describe('Media Validators', () => {
  describe('updateMediaSchema', () => {
    it('should accept valid alt text', () => {
      const result = updateMediaSchema.safeParse({ alt_text: 'A descriptive alt text' });
      expect(result.success).toBe(true);
    });

    it('should reject empty alt text', () => {
      const result = updateMediaSchema.safeParse({ alt_text: '' });
      expect(result.success).toBe(false);
    });

    it('should reject alt text over 125 chars', () => {
      const result = updateMediaSchema.safeParse({ alt_text: 'x'.repeat(126) });
      expect(result.success).toBe(false);
    });
  });
});
