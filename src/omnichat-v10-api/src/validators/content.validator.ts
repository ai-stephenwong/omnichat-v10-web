import { z } from 'zod';

const LOCALE_CODES = ['en', 'en-hk', 'en-sea', 'zh-hk', 'zh-tw', 'zh-cn', 'ja'] as const;

export const createPageSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  page_group: z.string().min(1),
  template: z.string().optional(),
  meta_title_default: z.string().max(60).optional(),
  meta_description_default: z.string().max(155).optional(),
});

export const updatePageSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  page_group: z.string().optional(),
  template: z.string().optional(),
  meta_title_default: z.string().max(60).optional(),
  meta_description_default: z.string().max(155).optional(),
});

export const fieldInputSchema = z.object({
  field_id: z.string(),
  value: z.string().nullable(),
});

export const updateTranslationSchema = z.object({
  meta_title: z.string().max(60).optional(),
  meta_description: z.string().max(155).optional(),
  sections: z.array(z.object({
    id: z.string().uuid().optional(),
    fields: z.array(fieldInputSchema).optional(),
  })).optional(),
});

export const addSectionSchema = z.object({
  widget_type: z.string().min(1),
  position: z.number().int().min(0),
  fields: z.array(fieldInputSchema).optional(),
});

export const updateSectionSchema = z.object({
  fields: z.array(fieldInputSchema).optional(),
});

export const reorderSectionsSchema = z.object({
  section_ids: z.array(z.string().uuid()),
});

export const rejectSchema = z.object({
  comment: z.string().min(1).max(2000),
});

export const scheduleSchema = z.object({
  action_type: z.enum(['publish', 'unpublish']),
  scheduled_at: z.string().datetime(),
});

export const batchOperationSchema = z.object({
  operation: z.enum(['submit', 'approve', 'reject', 'publish']),
  items: z.array(z.object({
    page_id: z.string().uuid(),
    locale: z.enum(LOCALE_CODES),
  })).min(1).max(100),
  comment: z.string().min(1).max(2000).optional(),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;
export type UpdateTranslationInput = z.infer<typeof updateTranslationSchema>;
export type AddSectionInput = z.infer<typeof addSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
export type ReorderSectionsInput = z.infer<typeof reorderSectionsSchema>;
export type RejectInput = z.infer<typeof rejectSchema>;
export type ScheduleInput = z.infer<typeof scheduleSchema>;
export type BatchOperationInput = z.infer<typeof batchOperationSchema>;
