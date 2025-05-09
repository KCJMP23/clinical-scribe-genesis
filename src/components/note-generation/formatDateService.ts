
/**
 * Service responsible for date formatting functions
 */

/**
 * Format a date to YYYY-MM-DD
 */
export function formatDateYYYYMMDD(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
