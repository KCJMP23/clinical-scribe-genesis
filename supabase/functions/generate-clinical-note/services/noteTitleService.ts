
/**
 * Service responsible for creating note titles
 */
import { formatDateYYYYMMDD } from "./formatDateService";

/**
 * Create a title for the note with current date
 */
export function createNoteTitle(noteType: string) {
  const today = new Date();
  const formattedDate = formatDateYYYYMMDD(today);
  return `${noteType} - ${formattedDate}`;
}
