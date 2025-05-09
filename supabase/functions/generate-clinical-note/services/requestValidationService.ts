
import { ValidationError } from "../utils.ts";

/**
 * Service responsible for validating request payload
 */
export function validateNoteGenerationRequest(payload: any) {
  if (!payload) {
    throw new ValidationError("Request payload is missing");
  }
  
  if (!payload.patientId) {
    throw new ValidationError("Patient ID is required");
  }

  if (!payload.noteType) {
    throw new ValidationError("Note type is required");
  }

  // Validate detailLevel if provided
  if (payload.detailLevel && !['low', 'medium', 'high'].includes(payload.detailLevel)) {
    throw new ValidationError("Detail level must be one of: low, medium, high");
  }
  
  // Extract and return the validated data
  const { patientId, noteType, detailLevel = "medium", customInstructions, template } = payload;
  
  return {
    patientId,
    noteType,
    detailLevel,
    customInstructions,
    template
  };
}
