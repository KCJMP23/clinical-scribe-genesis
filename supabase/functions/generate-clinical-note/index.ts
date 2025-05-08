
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

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return handleCorsOptions();
  }

  try {
    // Get request payload and validate early
    const payload = await req.json();
    
    try {
      validateRequest(payload);
    } catch (error) {
      if (error instanceof ValidationError) {
        return createErrorResponse(error, 400);
      }
      throw error;
    }
    
    const { patientId, noteType, detailLevel = "medium", customInstructions, template } = payload;
    console.log(`Processing note generation for patient ID: ${patientId}, note type: ${noteType}`);

    // Check OpenAI API key early
    const openAIKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIKey) {
      return createErrorResponse("OpenAI API key not configured", 500);
    }

    // Create a Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch patient data first - we need this before proceeding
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

    // Save the note to the database
    console.log("Saving note to database...");
    const { data: noteData, error: noteError } = await supabase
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

    return new Response(
      JSON.stringify({ 
        success: true, 
        note: noteData[0] 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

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
