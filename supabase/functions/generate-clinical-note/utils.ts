
/**
 * Helper utilities for the clinical note generation
 */

/**
 * Custom error classes for better error handling
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class DataFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DataFetchError';
  }
}

export class OpenAIError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OpenAIError';
  }
}

/**
 * Calculate age from date of birth
 */
export function calculateAge(dateOfBirth: string): number {
  if (!dateOfBirth) return 0;
  
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * Validate request payload early
 */
export function validateRequest(payload: any): void {
  if (!payload) {
    throw new ValidationError("Request payload is missing");
  }
  
  // Single patient request validation
  if (payload.patientId) {
    if (!payload.noteType) {
      throw new ValidationError("Note type is required");
    }

    // Validate detailLevel if provided
    if (payload.detailLevel && !['low', 'medium', 'high'].includes(payload.detailLevel)) {
      throw new ValidationError("Detail level must be one of: low, medium, high");
    }
  }
  
  // FHIR bundle request validation
  if (payload.fhirBundle) {
    if (!payload.noteType) {
      throw new ValidationError("Note type is required");
    }
    
    if (!payload.fhirBundle.entry || !Array.isArray(payload.fhirBundle.entry)) {
      throw new ValidationError("Invalid FHIR bundle format");
    }
  }
  
  // Batch request validation
  if (payload.batch) {
    if (!Array.isArray(payload.patientIds) || payload.patientIds.length === 0) {
      throw new ValidationError("patientIds must be a non-empty array for batch requests");
    }
    
    if (!payload.noteType) {
      throw new ValidationError("Note type is required");
    }
  }
}

/**
 * Standard CORS headers for Edge Functions
 */
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Handle OPTIONS requests for CORS preflight
 */
export function handleCorsOptions() {
  return new Response(null, { headers: corsHeaders });
}

/**
 * Create formatted error response
 */
export function createErrorResponse(error: Error | string, status: number = 500) {
  const message = error instanceof Error ? error.message : error;
  const errorType = error instanceof Error ? error.name : "GeneralError";
  
  console.error(`${errorType}: ${message}`);
  
  return new Response(
    JSON.stringify({ error: message, type: errorType }),
    { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}
