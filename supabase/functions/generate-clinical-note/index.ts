
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.23.0";

import { 
  corsHeaders, 
  handleCorsOptions, 
  createErrorResponse,
  ValidationError,
  DataFetchError,
  OpenAIError
} from "./utils.ts";
import { generateSystemPrompt, generateUserMessage } from "./promptGenerator.ts";
import { generateNoteWithOpenAI } from "./openaiClient.ts";
import { validateNoteGenerationRequest } from "./services/requestValidationService.ts";
import { fetchPatientDetails, fetchPatientRelatedData, saveNoteToDatabase } from "./services/patientDataService.ts";
import { preparePatientContext, createNoteTitle } from "./services/notePreparationService.ts";

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return handleCorsOptions();
  }

  try {
    // Get request payload and validate early
    const payload = await req.json();
    
    let validatedRequest;
    try {
      validatedRequest = validateNoteGenerationRequest(payload);
    } catch (error) {
      if (error instanceof ValidationError) {
        return createErrorResponse(error, 400);
      }
      throw error;
    }
    
    const { patientId, noteType, detailLevel, customInstructions, template } = validatedRequest;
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
    const patient = await fetchPatientDetails(supabase, patientId);

    if (!patient) {
      return createErrorResponse(new ValidationError("Patient not found"), 404);
    }

    // Fetch and process patient conditions, medications, and lab results
    const { conditions, medications, labs } = await fetchPatientRelatedData(supabase, patientId);

    // Prepare patient context for note generation
    const patientContext = preparePatientContext(
      patient, 
      conditions, 
      medications, 
      labs, 
      noteType, 
      template
    );

    // Log for debugging
    console.log("Patient context:", JSON.stringify(patientContext));
    console.log("Calling OpenAI API to generate note...");

    // Generate prompts
    const systemPrompt = generateSystemPrompt(noteType, detailLevel, customInstructions, template);
    const userMessage = generateUserMessage(
      noteType, 
      patientContext.fullName, 
      patient.mrn, 
      patientContext.age, 
      patientContext.gender, 
      patient.date_of_birth, 
      patientContext.conditionsList, 
      patientContext.medicationsList, 
      patientContext.labsList, 
      template
    );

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

    // Create a title and save the note
    const title = createNoteTitle(noteType);
    const savedNote = await saveNoteToDatabase(supabase, patientId, noteType, title, generatedContent);

    return new Response(
      JSON.stringify({ 
        success: true, 
        note: savedNote 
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
