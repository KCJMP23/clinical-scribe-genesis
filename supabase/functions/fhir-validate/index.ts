
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.1.0";

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ValidationRequest {
  resource: any;
  profile?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Edge function called: fhir-validate");
    const { resource, profile } = await req.json() as ValidationRequest;
    
    if (!resource || !resource.resourceType) {
      return new Response(
        JSON.stringify({ error: 'Invalid FHIR resource provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Validating ${resource.resourceType} resource`);
    
    // For simple validation, we'll check the required fields based on resourceType
    const validationResult = validateFhirResource(resource);
    
    if (!validationResult.valid) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          issues: validationResult.issues 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // If a profile is specified, we would validate against it
    // This would typically call a FHIR validator service
    if (profile) {
      console.log(`Validating against profile: ${profile}`);
      // Here we would call an external FHIR validator
      // For now, we'll just return success
    }
    
    return new Response(
      JSON.stringify({
        valid: true,
        message: `${resource.resourceType} resource is valid`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
      
  } catch (error) {
    console.error('Error in fhir-validate function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

/**
 * Basic FHIR resource validation
 */
function validateFhirResource(resource: any): { valid: boolean; issues?: any[] } {
  const issues: any[] = [];
  
  // All resources must have a resourceType
  if (!resource.resourceType) {
    issues.push({
      severity: 'error',
      code: 'structure',
      details: { text: 'Missing resourceType' }
    });
    return { valid: false, issues };
  }
  
  // Check required fields based on resourceType
  switch (resource.resourceType) {
    case 'Patient':
      // Patient should have identifier or name
      if (!resource.identifier?.length && !resource.name?.length) {
        issues.push({
          severity: 'error',
          code: 'required',
          details: { text: 'Patient must have at least one identifier or name' }
        });
      }
      break;
      
    case 'Observation':
      // Observation must have a status, code, and subject
      if (!resource.status) {
        issues.push({
          severity: 'error',
          code: 'required',
          details: { text: 'Observation must have a status' }
        });
      }
      if (!resource.code) {
        issues.push({
          severity: 'error',
          code: 'required',
          details: { text: 'Observation must have a code' }
        });
      }
      if (!resource.subject) {
        issues.push({
          severity: 'warning',
          code: 'required',
          details: { text: 'Observation should have a subject' }
        });
      }
      break;
      
    case 'Condition':
      // Condition should have a subject
      if (!resource.subject) {
        issues.push({
          severity: 'warning',
          code: 'required',
          details: { text: 'Condition should have a subject' }
        });
      }
      // Condition should have a code
      if (!resource.code) {
        issues.push({
          severity: 'warning',
          code: 'required',
          details: { text: 'Condition should have a code' }
        });
      }
      break;
      
    case 'MedicationStatement':
      // MedicationStatement should have a subject
      if (!resource.subject) {
        issues.push({
          severity: 'warning',
          code: 'required',
          details: { text: 'MedicationStatement should have a subject' }
        });
      }
      // MedicationStatement should have either medicationCodeableConcept or medicationReference
      if (!resource.medicationCodeableConcept && !resource.medicationReference) {
        issues.push({
          severity: 'error',
          code: 'required',
          details: { text: 'MedicationStatement must have either medicationCodeableConcept or medicationReference' }
        });
      }
      break;
      
    case 'Bundle':
      // Bundle must have a type
      if (!resource.type) {
        issues.push({
          severity: 'error',
          code: 'required',
          details: { text: 'Bundle must have a type' }
        });
      }
      // Bundle should have entries
      if (!resource.entry || !Array.isArray(resource.entry) || resource.entry.length === 0) {
        issues.push({
          severity: 'warning',
          code: 'structure',
          details: { text: 'Bundle should have at least one entry' }
        });
      }
      break;
  }
  
  return { 
    valid: !issues.some(issue => issue.severity === 'error'),
    issues: issues.length > 0 ? issues : undefined
  };
}
