import { z } from 'zod';

export const updateMediaSchema = z.object({
  alt_text: z.string().min(1).max(125),
});

export type UpdateMediaInput = z.infer<typeof updateMediaSchema>;

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/gif',
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
