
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

    // Get style guidance based on note type
    const styleGuidance = getNoteStyleGuidance(noteType);

    // Build the AI prompt
    let systemPrompt = `You are an expert medical scribe creating a ${noteType} for a medical provider. 
Generate a detailed, realistic, and medically accurate ${noteType} based on the patient information provided.
Use formal medical terminology and structure the note appropriately for a ${noteType}.

${styleGuidance}

Use realistic clinical language with appropriate medical abbreviations and jargon that would be found in an actual EHR system like Epic:
- Include common abbreviations and acronyms (e.g., Pt for patient, c/o for complains of, Hx for history)
- Use both telegraphic phrases and complete sentences as appropriate for the section
- Employ standard medical notation for vitals (e.g., BP, HR, RR, T)
- Include section headers where appropriate (CC, HPI, ROS, PE, A/P)
- Vary the writing style based on the note section - be concise in some areas and more detailed in others
- Incorporate realistic clinical reasoning and decision-making
- Reference previous medical history, meds, and labs in assessment and plan

Pick a specific clinician writing style and maintain it throughout the note (could be detailed, concise, etc.).`;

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

    // Build the user message based on note type
    const userMessage = generateUserMessage(noteType, fullName, patient.mrn, age, gender, dateOfBirth, conditionsList, medicationsList, labsList, template);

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
          { role: "user", content: userMessage }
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

// Get style guidance based on note type
function getNoteStyleGuidance(noteType: string): string {
  switch (noteType) {
    case "SOAP Note":
      return `Structure this as a SOAP Note with distinct sections:
- Subjective: Include CC (chief complaint) and HPI (history of present illness) with patient quotes. Use abbreviations (c/o, +, -, etc.) and telegraphic style.
- Objective: Document VS (BP, HR, RR, T, SpO2), PE findings in system-based format. Use medical shorthand (WNL, PERRLA, etc.)
- Assessment: List problems with assessment in numbered format
- Plan: Document specific plans for each problem using numbered format matching assessment`;
    
    case "H&P":
      return `Create a comprehensive History & Physical with clear sections:
- CC: Brief statement of patient's presenting problem
- HPI: Detailed narrative of present illness with OLDCARTS framework
- PMH, PSH, Meds, Allergies, FH, SH: Use lists with appropriate abbreviations
- ROS: Complete system-based review with positive/negative findings
- PE: Thorough physical exam with standard abbreviations (HEENT, CV, Resp, Abd, etc.)
- Labs/Studies: Include relevant results with reference ranges
- Assessment/Plan: Problem-based assessment with clear diagnostic reasoning and plan`;
    
    case "Progress Note":
      return `Format as a focused hospital Progress Note:
- Interval History: Brief update since last note with subjective data
- Objective Data: Include updated VS and focused exam findings, new labs/studies
- Assessment: Numbered problem list with brief status update for each
- Plan: Concise action items organized by problem
Use a more telegraphic style with many abbreviations (pt, cont, d/c, etc.)`;
    
    case "Discharge Summary":
      return `Create a comprehensive Discharge Summary with:
- Admission/Discharge dates
- Diagnoses (primary and secondary)
- Brief Hospital Course: Major events, separated by dates or services
- Procedures/Consultations with dates
- Discharge Vitals and Physical Exam
- Discharge Condition
- Discharge medications with reconciliation notes
- Follow-up instructions and appointments
- Use a mix of complete sentences and lists`;
    
    case "Radiology Report":
      return `Structure as a standard Radiology Report:
- Indication: Brief clinical reason for study
- Technique: Technical details of imaging (can include contrast use)
- Findings: Detailed observations in anatomic order
- Impression: Numbered list of conclusions
Use standard radiologic terminology and measurements`;
    
    case "Echocardiogram Report":
      return `Format as a structured Echo Report:
- Indication: Brief reason for study
- Technical Quality: Comment on study quality
- Chambers: LV/RV size and function with measurements (EF, etc.)
- Valves: Assessment of all valves with measurements
- Other structures: Pericardium, great vessels, etc.
- Impression: Key findings and conclusions
Use precise cardiac measurements and terminology`;
    
    case "Narrative Note":
      return `Create a narrative-style clinical documentation that tells the patient's story in a flowing format:
- Begin with patient identification and reason for visit/admission
- Weave together patient history, timeline of symptoms, clinical observations
- Include direct quotes from patient when appropriate
- Integrate past medical events and their relevance to current situation
- Mix telegraphic phrases with complete sentences
- Include clinical reasoning interspersed with findings
- End with current assessment and recommendations
- Use a natural storytelling approach that maintains clinical precision`;
    
    default:
      return `Structure the note appropriately for a ${noteType} with standard medical terminology and format. 
Use a mix of medical abbreviations and full medical terminology. 
Include appropriate section headers and follow standard documentation conventions for this note type.`;
  }
}

// Generate a tailored user message based on note type
function generateUserMessage(
  noteType: string, 
  fullName: string, 
  mrn: string, 
  age: number, 
  gender: string, 
  dateOfBirth: string,
  conditionsList: string,
  medicationsList: string,
  labsList: string,
  template: any
): string {
  let basePrompt = `Generate a ${noteType} for the following patient:
            
Patient Name: ${fullName}
MRN: ${mrn}
Age: ${age}
Gender: ${gender}
Date of Birth: ${dateOfBirth}

Conditions: ${conditionsList}
Medications: ${medicationsList}
Lab Results: ${labsList}

Please generate a complete ${noteType} that would be found in an electronic health record.`;

  if (template) {
    basePrompt += ` Follow the ${template.name} format.`;
  }

  // Add note-specific extensions
  switch (noteType) {
    case "SOAP Note":
      basePrompt += `\n\nEnsure the note follows SOAP format with clear Subjective, Objective, Assessment, and Plan sections. Use appropriate abbreviations like "Pt c/o" for patient complaints, "+ for positive findings", "- for negative findings". Include vital signs in the format "VS: BP 120/80, HR 72, RR 16, T 98.6F, SpO2 98% RA".`;
      break;
    
    case "Progress Note":
      basePrompt += `\n\nCreate a realistic inpatient progress note for this patient. Include a 24-hour interval update, current medications, overnight events, new findings, updated labs, and adjusted plan. Use the format typically seen in daily rounds documentation.`;
      break;
    
    case "Narrative Note":
      basePrompt += `\n\nCreate a narrative-style note that tells the patient's story in a flowing format. Include details about symptom progression, patient behaviors, relevant social factors, and clinical observations woven together. Mix telegraphic phrases with complete sentences in a way that mimics a clinician's storytelling documentation style. Reference missed medications or appointments if relevant to the patient's conditions.`;
      break;
    
    case "Discharge Summary":
      basePrompt += `\n\nCreate a comprehensive discharge summary including admission date (use today's date minus 3-5 days), discharge date (today), principal diagnosis, secondary diagnoses, brief hospital course highlighting key events by date, procedures performed, consultations, discharge medications with instructions, follow-up appointments, and discharge instructions.`;
      break;
  }

  return basePrompt;
}
