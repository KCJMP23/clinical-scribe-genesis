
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
    const { content, summaryType = "standard", patientId } = await req.json();

    if (!content) {
      return new Response(
        JSON.stringify({ error: "Note content is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create a Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch patient data if patientId is provided
    let patientContext = "";
    if (patientId) {
      console.log(`Fetching patient data for ID: ${patientId}`);
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .select('first_name, last_name, gender, date_of_birth, mrn')
        .eq('id', patientId)
        .single();

      if (patientError) {
        console.error('Error fetching patient:', patientError);
      } else if (patient) {
        const gender = patient.gender === "M" ? "Male" : patient.gender === "F" ? "Female" : patient.gender;
        patientContext = `Patient information: ${patient.first_name} ${patient.last_name}, MRN: ${patient.mrn}, Gender: ${gender}, DOB: ${patient.date_of_birth}`;
      }
    }

    // Configure summary length based on summaryType
    let summaryInstructions = "Create a standard summary of the clinical note";
    if (summaryType === "brief") {
      summaryInstructions = "Create a very concise summary of the most important points in the clinical note (2-3 sentences maximum)";
    } else if (summaryType === "detailed") {
      summaryInstructions = "Create a comprehensive summary of the clinical note, capturing all key clinical information, assessments, and plans";
    }

    // Call OpenAI API to generate the summary
    console.log("Calling OpenAI API to generate summary...");
    const openAIResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openAIKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { 
            role: "system", 
            content: `You are an expert medical assistant that creates summaries of clinical notes. 
${summaryInstructions}.

Use professional medical language and maintain clinical accuracy. Focus on:
1. Key diagnoses and findings
2. Important changes in condition
3. Critical assessment points
4. Treatment and follow-up plans

Format the summary in a clear and structured manner. Maintain proper medical terminology and abbreviations.`
          },
          { 
            role: "user", 
            content: patientContext ? `${patientContext}\n\nClinical note to summarize:\n${content}` : content 
          }
        ],
        temperature: 0.5,
        max_tokens: summaryType === "brief" ? 100 : summaryType === "standard" ? 300 : 600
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

    const summary = openAIData.choices[0].message.content;

    return new Response(
      JSON.stringify({ summary }),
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
