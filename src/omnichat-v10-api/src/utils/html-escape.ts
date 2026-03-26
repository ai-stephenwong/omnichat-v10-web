/**
 * Escapes HTML special characters to prevent XSS when interpolating
 * user-supplied values into HTML templates (e.g., email bodies).
 *
 * Escapes: & < > " '
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
