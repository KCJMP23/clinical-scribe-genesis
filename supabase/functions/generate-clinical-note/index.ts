
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.23.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const openAIKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIKey) {
      return new Response(
        JSON.stringify({ error: "OpenAI API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse the request body
    const { patientId, noteType, detailLevel = "medium", customInstructions, template } = await req.json();

    if (!patientId) {
      return new Response(
        JSON.stringify({ error: "Patient ID is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!noteType) {
      return new Response(
        JSON.stringify({ error: "Note type is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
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
      return new Response(
        JSON.stringify({ error: `Error fetching patient: ${patientError.message}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!patient) {
      return new Response(
        JSON.stringify({ error: "Patient not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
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

    // Build the AI prompt
    let systemPrompt = `You are an expert medical scribe creating a ${noteType} for a medical provider. 
Generate a detailed, realistic, and medically accurate ${noteType} based on the patient information provided.
Use formal medical terminology and structure the note appropriately for a ${noteType}.`;

    // Add detail level instructions
    if (detailLevel === "high") {
      systemPrompt += " Create a very comprehensive and detailed note with extensive information in each section.";
    } else if (detailLevel === "low") {
      systemPrompt += " Create a concise and focused note covering only the most essential information.";
    } else {
      systemPrompt += " Create a moderately detailed note with a balanced amount of information.";
    }

    // Add template instructions if provided
    if (template) {
      systemPrompt += `\nUse the following template format: "${template.name}". Structure your response to match this template format.`;
    }

    // Add custom instructions if provided
    if (customInstructions) {
      systemPrompt += `\nAdditional instructions: ${customInstructions}`;
    }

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

    // Log the generated prompt for debugging
    console.log("System prompt:", systemPrompt);
    console.log("Patient context:", JSON.stringify(patientContext));

    // Call OpenAI API to generate the note
    console.log("Calling OpenAI API to generate note...");
    const openAIResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openAIKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate a ${noteType} for the following patient:
            
Patient Name: ${fullName}
MRN: ${patient.mrn}
Age: ${age}
Gender: ${gender}
Date of Birth: ${dateOfBirth}

Conditions: ${conditionsList}
Medications: ${medicationsList}
Lab Results: ${labsList}

Please generate a complete ${noteType} that would be found in an electronic health record. ${template ? `Follow the ${template.name} format.` : ''}`}
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!openAIResponse.ok) {
      const errorText = await openAIResponse.text();
      console.error('OpenAI API error:', errorText);
      return new Response(
        JSON.stringify({ error: `OpenAI API error: ${errorText}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const openAIData = await openAIResponse.json();
    console.log("OpenAI response received");

    if (!openAIData.choices || !openAIData.choices[0] || !openAIData.choices[0].message) {
      console.error('Unexpected OpenAI response format:', openAIData);
      return new Response(
        JSON.stringify({ error: "Unexpected response format from OpenAI" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const generatedContent = openAIData.choices[0].message.content;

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
      return new Response(
        JSON.stringify({ error: `Error saving note: ${noteError.message}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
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
    return new Response(
      JSON.stringify({ error: `Unexpected error: ${error.message}` }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

// Helper function to calculate age from date of birth
function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}
