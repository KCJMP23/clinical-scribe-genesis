
// Just update the CORS headers and OPTIONS handler at the top of the file
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.23.0";

import { 
  calculateAge, 
  corsHeaders, 
  handleCorsOptions, 
  createErrorResponse,
  validateRequest, 
  ValidationError,
  DataFetchError,
  OpenAIError
} from "./utils.ts";
import { generateSystemPrompt, generateUserMessage } from "./promptGenerator.ts";
import { generateNoteWithOpenAI } from "./openaiClient.ts";

// Define CORS headers for REST API access
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

// Enhanced function to handle OPTIONS requests
function handleCorsOptions() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders
  });
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return handleCorsOptions();
  }

  try {
    // Get request payload
    const payload = await req.json();
    
    // Determine the request type
    const isDirectFhirRequest = !!payload.fhirBundle;
    const isBatchRequest = !!payload.patientIds && payload.batch;
    const isSinglePatientRequest = !!payload.patientId && !isBatchRequest;
    
    // Check OpenAI API key early
    const openAIKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIKey) {
      return createErrorResponse("OpenAI API key not configured", 500);
    }

    // Create a Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Handle different request types
    if (isBatchRequest) {
      return await handleBatchRequest(payload, supabase, openAIKey);
    } else if (isDirectFhirRequest) {
      return await handleFhirBundleRequest(payload, openAIKey);
    } else if (isSinglePatientRequest) {
      return await handleSinglePatientRequest(payload, supabase, openAIKey);
    } else {
      return createErrorResponse(
        new ValidationError("Invalid request format. Provide either patientId, patientIds (with batch=true), or fhirBundle"), 
        400
      );
    }
  } catch (error) {
    console.error('Unhandled error:', error);
    if (error instanceof ValidationError) {
      return createErrorResponse(error, 400);
    } else if (error instanceof DataFetchError) {
      return createErrorResponse(error, 500);
    } else if (error instanceof OpenAIError) {
      return createErrorResponse(error, 502);
    }
    return createErrorResponse(`Unexpected error: ${error.message}`, 500);
  }
});

/**
 * Handle a request for a single patient
 */
async function handleSinglePatientRequest(payload, supabase, openAIKey) {
  try {
    validateRequest(payload);
    
    const { patientId, noteType, detailLevel = "medium", customInstructions, template, saveToDatabase = true } = payload;
    console.log(`Processing note generation for patient ID: ${patientId}, note type: ${noteType}`);

    // Fetch patient data
    console.log(`Fetching patient data for ID: ${patientId}`);
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    if (patientError) {
      console.error('Error fetching patient:', patientError);
      throw new DataFetchError(`Error fetching patient: ${patientError.message}`);
    }

    if (!patient) {
      return createErrorResponse(new ValidationError("Patient not found"), 404);
    }

    // Parallel fetch patient conditions, medications, and lab results
    console.log(`Starting parallel data fetching for patient ID: ${patientId}`);
    const [conditionsResult, medicationsResult, labsResult] = await Promise.all([
      supabase.from('conditions').select('*').eq('patient_id', patientId),
      supabase.from('medications').select('*').eq('patient_id', patientId),
      supabase.from('labs').select('*').eq('patient_id', patientId)
    ]);

    // Process conditions
    let conditions = [];
    if (conditionsResult.error) {
      console.error('Error fetching conditions:', conditionsResult.error);
      // Non-blocking error, continue with empty conditions
    } else {
      conditions = conditionsResult.data || [];
    }
    
    // Process medications
    let medications = [];
    if (medicationsResult.error) {
      console.error('Error fetching medications:', medicationsResult.error);
      // Non-blocking error, continue with empty medications
    } else {
      medications = medicationsResult.data || [];
    }
    
    // Process labs
    let labs = [];
    if (labsResult.error) {
      console.error('Error fetching lab results:', labsResult.error);
      // Non-blocking error, continue with empty labs
    } else {
      labs = labsResult.data || [];
    }

    // Format patient info for the prompt
    const fullName = `${patient.first_name} ${patient.last_name}`;
    const dateOfBirth = patient.date_of_birth;
    const age = calculateAge(dateOfBirth);
    const gender = patient.gender === "M" ? "Male" : patient.gender === "F" ? "Female" : patient.gender;

    // Format conditions, medications and labs for the prompt
    const conditionsList = conditions.length > 0 ? conditions.map(c => c.name).join(", ") : "None documented";
    const medicationsList = medications.length > 0 ? medications.map(m => `${m.name} ${m.dosage} ${m.frequency}`).join(", ") : "None documented";
    const labsList = labs.length > 0 ? labs.map(l => `${l.test_name}: ${l.result}`).join(", ") : "None documented";

    // Generate prompts
    const systemPrompt = generateSystemPrompt(noteType, detailLevel, customInstructions, template);
    const userMessage = generateUserMessage(
      noteType, 
      fullName, 
      patient.mrn, 
      age, 
      gender, 
      dateOfBirth, 
      conditionsList, 
      medicationsList, 
      labsList, 
      template
    );

    const patientContext = {
      patient_name: fullName,
      mrn: patient.mrn,
      gender,
      age,
      date_of_birth: dateOfBirth,
      conditions: conditionsList,
      medications: medicationsList,
      lab_results: labsList,
      note_type: noteType,
      template_type: template ? template.name : null
    };

    // Log for debugging
    console.log("Patient context:", JSON.stringify(patientContext));
    console.log("Calling OpenAI API to generate note...");

    // Call OpenAI API to generate the note
    let generatedContent;
    try {
      generatedContent = await generateNoteWithOpenAI(systemPrompt, userMessage, openAIKey);
    } catch (error) {
      if (error instanceof OpenAIError) {
        return createErrorResponse(error, 502); // Gateway error for OpenAI issues
      }
      throw error;
    }

    // Create a title for the note
    const today = new Date();
    const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const title = `${noteType} - ${formattedDate}`;

    let noteData = null;
    // Save the note to the database if requested
    if (saveToDatabase) {
      console.log("Saving note to database...");
      const { data: savedNote, error: noteError } = await supabase
        .from('medical_notes')
        .insert([
          {
            patient_id: patientId,
            type: noteType,
            title: title,
            content: generatedContent
          }
        ])
        .select();

      if (noteError) {
        console.error('Error saving note:', noteError);
        throw new DataFetchError(`Error saving note: ${noteError.message}`);
      }

      console.log("Note saved successfully!");
      noteData = savedNote[0];
    } else {
      // For API calls that don't want to save to DB, create a response object
      noteData = {
        type: noteType,
        title: title,
        content: generatedContent,
        created_at: new Date().toISOString()
      };
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        note: noteData 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error('Error in handleSinglePatientRequest:', error);
    throw error; // Let the main handler deal with it
  }
}

/**
 * Handle a request with direct FHIR bundle data
 */
async function handleFhirBundleRequest(payload, openAIKey) {
  try {
    const { fhirBundle, noteType, detailLevel = "medium", customInstructions, template } = payload;
    
    if (!fhirBundle || !fhirBundle.entry || !Array.isArray(fhirBundle.entry)) {
      return createErrorResponse(new ValidationError("Invalid FHIR bundle format"), 400);
    }

    if (!noteType) {
      return createErrorResponse(new ValidationError("Note type is required"), 400);
    }

    // Extract patient resource
    const patientResource = fhirBundle.entry.find(entry => 
      entry.resource && entry.resource.resourceType === 'Patient'
    )?.resource;

    if (!patientResource) {
      return createErrorResponse(new ValidationError("Patient resource not found in FHIR bundle"), 400);
    }

    // Extract patient info
    const patientName = patientResource.name && patientResource.name[0];
    const fullName = patientName ? 
      `${patientName.given ? patientName.given.join(' ') : ''} ${patientName.family || ''}` : 
      'Unknown Patient';
    
    const dateOfBirth = patientResource.birthDate || '';
    const age = dateOfBirth ? calculateAge(dateOfBirth) : 0;
    const gender = patientResource.gender === "male" ? "Male" : 
                  patientResource.gender === "female" ? "Female" : 
                  patientResource.gender || "Unknown";
    const mrn = patientResource.identifier?.find(id => id.system?.includes('mrn'))?.value || 'Unknown';

    // Extract conditions, medications and observations
    const conditions = fhirBundle.entry
      .filter(entry => entry.resource?.resourceType === 'Condition')
      .map(entry => entry.resource?.code?.text || entry.resource?.code?.coding?.[0]?.display || 'Unnamed condition');

    const medications = fhirBundle.entry
      .filter(entry => entry.resource?.resourceType === 'MedicationStatement' || entry.resource?.resourceType === 'MedicationRequest')
      .map(entry => {
        const med = entry.resource?.medicationCodeableConcept?.text || 
                   entry.resource?.medicationCodeableConcept?.coding?.[0]?.display || 
                   'Unnamed medication';
        const dosage = entry.resource?.dosage?.[0]?.text || 
                     entry.resource?.dosageInstruction?.[0]?.text || '';
        
        return dosage ? `${med} ${dosage}` : med;
      });

    const labs = fhirBundle.entry
      .filter(entry => entry.resource?.resourceType === 'Observation')
      .map(entry => {
        const name = entry.resource?.code?.text || 
                   entry.resource?.code?.coding?.[0]?.display || 
                   'Unnamed test';
        const value = entry.resource?.valueQuantity ? 
                    `${entry.resource.valueQuantity.value} ${entry.resource.valueQuantity.unit || ''}` : 
                    entry.resource?.valueString || 
                    entry.resource?.valueCodeableConcept?.text || 
                    'No value';
        
        return `${name}: ${value}`;
      });

    // Format conditions, medications and labs for the prompt
    const conditionsList = conditions.length > 0 ? conditions.join(", ") : "None documented";
    const medicationsList = medications.length > 0 ? medications.join(", ") : "None documented";
    const labsList = labs.length > 0 ? labs.join(", ") : "None documented";

    // Generate prompts
    const systemPrompt = generateSystemPrompt(noteType, detailLevel, customInstructions, template);
    const userMessage = generateUserMessage(
      noteType, 
      fullName, 
      mrn, 
      age, 
      gender, 
      dateOfBirth, 
      conditionsList, 
      medicationsList, 
      labsList, 
      template
    );

    // Call OpenAI API to generate the note
    let generatedContent;
    try {
      generatedContent = await generateNoteWithOpenAI(systemPrompt, userMessage, openAIKey);
    } catch (error) {
      if (error instanceof OpenAIError) {
        return createErrorResponse(error, 502);
      }
      throw error;
    }

    // Create a title for the note
    const today = new Date();
    const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const title = `${noteType} - ${formattedDate}`;

    // Create the response object
    const noteData = {
      type: noteType,
      title: title,
      content: generatedContent,
      created_at: new Date().toISOString()
    };

    return new Response(
      JSON.stringify({ 
        success: true, 
        note: noteData 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error('Error in handleFhirBundleRequest:', error);
    throw error; // Let the main handler deal with it
  }
}

/**
 * Handle a batch request for multiple patients
 */
async function handleBatchRequest(payload, supabase, openAIKey) {
  try {
    const { patientIds, noteType, detailLevel = "medium", template, saveToDatabase = true } = payload;
    
    if (!Array.isArray(patientIds) || patientIds.length === 0) {
      return createErrorResponse(new ValidationError("patientIds must be a non-empty array"), 400);
    }

    if (!noteType) {
      return createErrorResponse(new ValidationError("Note type is required"), 400);
    }

    console.log(`Processing batch note generation for ${patientIds.length} patients`);

    const results = [];
    let successfulNotes = 0;

    for (const patientId of patientIds) {
      try {
        // Create a single patient request
        const singleRequest = {
          patientId,
          noteType,
          detailLevel,
          template,
          saveToDatabase
        };

        // Handle each patient individually
        const response = await handleSinglePatientRequest(singleRequest, supabase, openAIKey);
        const responseData = await response.json();
        
        if (response.status === 200) {
          results.push({
            patientId,
            success: true,
            noteId: responseData.note?.id,
            error: null
          });
          successfulNotes++;
        } else {
          results.push({
            patientId,
            success: false,
            noteId: null,
            error: responseData.error
          });
        }
      } catch (error) {
        results.push({
          patientId,
          success: false,
          noteId: null,
          error: error.message
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        results,
        totalProcessed: patientIds.length,
        successfulNotes
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error('Error in handleBatchRequest:', error);
    throw error; // Let the main handler deal with it
  }
}
