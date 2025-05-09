
/**
 * Type definitions for note generation
 */

/**
 * Defines the structure of a note type with associated weight for distribution
 */
export interface NoteTypeWeight {
  name: string;
  weight: number;
}

/**
 * Defines the standard note types and their weights
 */
export const NOTE_TYPE_WEIGHTS: Record<string, number> = {
  "SOAP Note": 0.35,       // Most common
  "Progress Note": 0.35,
  "H&P": 0.15,
  "Consultation": 0.1,
  "Discharge Summary": 0.05 // Least common
};

/**
 * List of available note types
 */
export const NOTE_TYPES = Object.keys(NOTE_TYPE_WEIGHTS);

/**
 * Select a weighted random note type based on predefined weights
 */
export function selectNoteType(): string {
  const rand = Math.random();
  let cumulativeWeight = 0;
  
  for (const [type, weight] of Object.entries(NOTE_TYPE_WEIGHTS)) {
    cumulativeWeight += weight;
    if (rand <= cumulativeWeight) return type;
  }
  
  return NOTE_TYPES[0]; // Fallback
}
