import { z } from 'zod';

const LOCALE_CODES = ['en', 'en-hk', 'en-sea', 'zh-hk', 'zh-tw', 'zh-cn', 'ja'] as const;
const USER_ROLES = ['super_admin', 'admin', 'normal_user'] as const;

export const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  isActive: z.boolean().optional(),
});

export const updatePermissionsSchema = z.object({
  allowed_locales: z.array(z.enum(LOCALE_CODES)),
  allowed_page_groups: z.array(z.string()),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdatePermissionsInput = z.infer<typeof updatePermissionsSchema>;
