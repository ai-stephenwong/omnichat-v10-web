import fs from 'fs';
import { fromFile } from 'file-type';

/**
 * Map of MIME types that can be detected via magic bytes.
 * SVG is XML-based and has no magic bytes — it requires content inspection.
 */
const MAGIC_BYTE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'video/mp4',
]);

/**
 * Validates that a file's actual content (magic bytes) matches the claimed MIME type.
 *
 * For binary formats (JPEG, PNG, WebP, GIF, PDF, MP4), reads magic bytes via `file-type`.
 * For SVG (XML-based, no magic bytes), inspects content for an `<svg` root element
 * and rejects files containing `<script` tags or event handler attributes.
 *
 * @param filePath - Absolute path to the uploaded file on disk
 * @param claimedMime - The MIME type reported by the client (from Content-Type / Multer)
 * @returns true if the file content matches the claimed MIME type, false otherwise
 */
export async function validateFileMagicBytes(filePath: string, claimedMime: string): Promise<boolean> {
  // SVG is text/XML-based — no magic bytes to detect
  if (claimedMime === 'image/svg+xml') {
    return validateSvgContent(filePath);
  }

  // For all binary formats, detect via magic bytes
  if (MAGIC_BYTE_MIME_TYPES.has(claimedMime)) {
    const detected = await fromFile(filePath);
    if (!detected) return false;
    return detected.mime === claimedMime;
  }

  // Unknown MIME type — reject by default
  return false;
}

/**
 * Basic SVG content validation:
 * - Must contain `<svg` tag
 * - Must NOT contain `<script` tags or on* event handler attributes
 */
async function validateSvgContent(filePath: string): Promise<boolean> {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lower = content.toLowerCase();

  // Must be an SVG file
  if (!lower.includes('<svg')) return false;

  // Reject embedded scripts and event handlers (XSS vectors)
  if (lower.includes('<script')) return false;
  if (/\bon\w+\s*=/i.test(content)) return false;

  return true;
}
