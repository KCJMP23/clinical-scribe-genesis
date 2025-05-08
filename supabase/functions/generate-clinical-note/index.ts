
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.23.0";

import { calculateAge, corsHeaders, handleCorsOptions, createErrorResponse } from "./utils.ts";
import { generateSystemPrompt, generateUserMessage } from "./promptGenerator.ts";
import { generateNoteWithOpenAI } from "./openaiClient.ts";

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return handleCorsOptions();
  }

  try {
    const openAIKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIKey) {
      return createErrorResponse("OpenAI API key not configured", 500);
    }

    // Parse the request body
    const { patientId, noteType, detailLevel = "medium", customInstructions, template } = await req.json();

    if (!patientId) {
      return createErrorResponse("Patient ID is required", 400);
    }

    if (!noteType) {
      return createErrorResponse("Note type is required", 400);
    }

    // Create a Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch patient data
    console.log(`Fetching patient data for ID: ${patientId}`);
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    if (patientError) {
      console.error('Error fetching patient:', patientError);
      return createErrorResponse(`Error fetching patient: ${patientError.message}`, 500);
    }

    if (!patient) {
      return createErrorResponse("Patient not found", 404);
    }

    // Fetch patient conditions
    console.log(`Fetching conditions for patient ID: ${patientId}`);
    const { data: conditions, error: conditionsError } = await supabase
      .from('conditions')
      .select('*')
      .eq('patient_id', patientId);

    if (conditionsError) {
      console.error('Error fetching conditions:', conditionsError);
    }

    // Fetch patient medications
    console.log(`Fetching medications for patient ID: ${patientId}`);
    const { data: medications, error: medicationsError } = await supabase
      .from('medications')
      .select('*')
      .eq('patient_id', patientId);

    if (medicationsError) {
      console.error('Error fetching medications:', medicationsError);
    }

    // Fetch patient lab results
    console.log(`Fetching lab results for patient ID: ${patientId}`);
    const { data: labs, error: labsError } = await supabase
      .from('labs')
      .select('*')
      .eq('patient_id', patientId);

    if (labsError) {
      console.error('Error fetching lab results:', labsError);
    }

    // Format patient info for the prompt
    const fullName = `${patient.first_name} ${patient.last_name}`;
    const dateOfBirth = patient.date_of_birth;
    const age = calculateAge(dateOfBirth);
    const gender = patient.gender === "M" ? "Male" : patient.gender === "F" ? "Female" : patient.gender;

    // Format conditions for the prompt
    const conditionsList = conditions ? conditions.map(c => c.name).join(", ") : "None documented";

    // Format medications for the prompt
    const medicationsList = medications ? medications.map(m => `${m.name} ${m.dosage} ${m.frequency}`).join(", ") : "None documented";

    // Format lab results for the prompt
    const labsList = labs ? labs.map(l => `${l.test_name}: ${l.result}`).join(", ") : "None documented";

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
    console.log("System prompt:", systemPrompt);
    console.log("Patient context:", JSON.stringify(patientContext));

    // Call OpenAI API to generate the note
    console.log("Calling OpenAI API to generate note...");
    const generatedContent = await generateNoteWithOpenAI(systemPrompt, userMessage, openAIKey);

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
      return createErrorResponse(`Error saving note: ${noteError.message}`, 500);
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
    console.error('Unexpected error:', error);
    return createErrorResponse(`Unexpected error: ${error.message}`, 500);
  }
});
