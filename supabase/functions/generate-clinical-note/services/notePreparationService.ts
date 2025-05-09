
/**
 * Re-export functions from note preparation modules
 * This file serves as the main entry point for note preparation services
 */
import { preparePatientContext } from "./contextPreparationService";
import { createNoteTitle } from "./noteTitleService";

export {
  preparePatientContext,
  createNoteTitle
};
