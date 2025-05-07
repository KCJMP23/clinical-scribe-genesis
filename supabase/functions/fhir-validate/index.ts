
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { resource, resourceType } = await req.json();
    
    if (!resource || !resourceType) {
      throw new Error("Missing required parameters: resource and resourceType");
    }

    // Here we would typically validate the FHIR resource against the appropriate schema
    // For this example, we'll perform some basic validation
    const validationResults = validateFhirResource(resource, resourceType);
    
    return new Response(
      JSON.stringify({
        valid: validationResults.valid,
        issues: validationResults.issues
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error validating FHIR resource:", error);
    
    return new Response(
      JSON.stringify({
        error: error.message || "An unexpected error occurred",
        valid: false
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});

function validateFhirResource(resource: any, resourceType: string) {
  const issues = [];
  let valid = true;
  
  // Check that the resourceType in the resource matches the expected resourceType
  if (resource.resourceType !== resourceType) {
    issues.push({
      severity: "error",
      code: "invalid",
      details: {
        text: `Resource type mismatch: expected ${resourceType}, got ${resource.resourceType}`
      },
      location: ["resourceType"]
    });
    valid = false;
  }
  
  // Basic validation for common FHIR resources
  switch (resourceType) {
    case "Patient":
      if (!resource.name || resource.name.length === 0) {
        issues.push({
          severity: "error",
          code: "required",
          details: {
            text: "Patient resource must have at least one name"
          },
          location: ["name"]
        });
        valid = false;
      }
      break;
      
    case "Observation":
      if (!resource.code) {
        issues.push({
          severity: "error",
          code: "required",
          details: {
            text: "Observation resource must have a code"
          },
          location: ["code"]
        });
        valid = false;
      }
      
      if (!resource.status) {
        issues.push({
          severity: "error",
          code: "required",
          details: {
            text: "Observation resource must have a status"
          },
          location: ["status"]
        });
        valid = false;
      }
      break;
      
    case "MedicationStatement":
      if (!resource.medicationCodeableConcept && !resource.medicationReference) {
        issues.push({
          severity: "error",
          code: "required",
          details: {
            text: "MedicationStatement resource must have either medicationCodeableConcept or medicationReference"
          },
          location: ["medication"]
        });
        valid = false;
      }
      break;
      
    case "Condition":
      if (!resource.code) {
        issues.push({
          severity: "error",
          code: "required",
          details: {
            text: "Condition resource must have a code"
          },
          location: ["code"]
        });
        valid = false;
      }
      break;
      
    // Add other resource types as needed
  }
  
  return {
    valid,
    issues
  };
}
