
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

    // Add rate limiting for large batch requests
    if (payload.patientIds.length > 50) {
      throw new ValidationError("Batch size cannot exceed 50 patients per request");
    }
  }

  // Validate template if provided
  if (payload.template && (!payload.template.id || !payload.template.name)) {
    throw new ValidationError("Template must include id and name properties");
  }

  // Validate saveToDatabase option - this is flexible to allow API-only usage
  if (payload.saveToDatabase !== undefined && typeof payload.saveToDatabase !== 'boolean') {
    throw new ValidationError("saveToDatabase must be a boolean value if provided");
  }
  
  // Validate clinical style options if provided
  if (payload.clinicalStyle && !['standard', 'telegraphic', 'detailed', 'concise'].includes(payload.clinicalStyle)) {
    throw new ValidationError("Clinical style must be one of: standard, telegraphic, detailed, concise");
  }
  
  // Validate abbreviation level if provided
  if (payload.abbreviationLevel && !['minimal', 'moderate', 'extensive'].includes(payload.abbreviationLevel)) {
    throw new ValidationError("Abbreviation level must be one of: minimal, moderate, extensive");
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

/**
 * Format API response with success data
 */
export function createSuccessResponse(data: any) {
  return new Response(
    JSON.stringify({ 
      success: true, 
      ...data
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

/**
 * Generate sample vital signs with normal ranges and slight variations
 */
export function generateSampleVitalSigns() {
  const systolic = Math.floor(Math.random() * 30 + 110); // 110-140
  const diastolic = Math.floor(Math.random() * 20 + 70); // 70-90
  const hr = Math.floor(Math.random() * 25 + 60); // 60-85
  const rr = Math.floor(Math.random() * 6 + 12); // 12-18
  const temp = (Math.random() * 1 + 97.6).toFixed(1); // 97.6-98.6
  const o2 = Math.floor(Math.random() * 3 + 97); // 97-99
  
  return {
    bp: `${systolic}/${diastolic}`,
    hr: `${hr}`,
    rr: `${rr}`,
    temp: `${temp}°F`,
    o2: `${o2}%`
  };
}

/**
 * Format medication in clinical style
 */
export function formatMedication(name: string, dosage: string, frequency: string): string {
  // Convert to standard clinical formatting
  const routeMap: Record<string, string> = {
    'by mouth': 'PO',
    'oral': 'PO',
    'subcutaneous': 'SC',
    'intravenous': 'IV',
    'intramuscular': 'IM',
    'sublingual': 'SL'
  };
  
  const frequencyMap: Record<string, string> = {
    'once daily': 'daily',
    'twice daily': 'BID',
    'three times daily': 'TID',
    'four times daily': 'QID',
    'every 4 hours': 'q4h',
    'every 6 hours': 'q6h',
    'every 8 hours': 'q8h',
    'every 12 hours': 'q12h',
    'as needed': 'PRN'
  };
  
  // Extract route if present in dosage
  let route = 'PO'; // Default to oral
  let cleanDosage = dosage;
  
  for (const [routeName, routeAbbr] of Object.entries(routeMap)) {
    if (dosage.toLowerCase().includes(routeName)) {
      route = routeAbbr;
      cleanDosage = dosage.replace(new RegExp(routeName, 'i'), '').trim();
      break;
    }
  }
  
  // Process frequency
  let formattedFreq = frequency;
  for (const [freqName, freqAbbr] of Object.entries(frequencyMap)) {
    if (frequency.toLowerCase().includes(freqName)) {
      formattedFreq = freqAbbr;
      break;
    }
  }
  
  return `${name} ${cleanDosage} ${route} ${formattedFreq}`;
}
