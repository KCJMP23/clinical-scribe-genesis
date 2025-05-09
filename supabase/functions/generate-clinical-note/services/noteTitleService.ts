
/**
 * Service responsible for creating note titles
 */

/**
 * Create a title for the note with current date
 */
export function createNoteTitle(noteType: string) {
  const today = new Date();
  const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return `${noteType} - ${formattedDate}`;
}
