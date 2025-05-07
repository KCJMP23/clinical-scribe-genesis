
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.1.0";
import { sanitize } from "https://esm.sh/isomorphic-dompurify@1.11.0";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NoteGenerationRequest {
  patientId?: string;
  patientIds?: string[];
  noteType: string;
  templateData?: {
    conditions?: string[];
    medications?: string[];
    vitals?: Record<string, string>;
    labResults?: Record<string, string>;
  };
  detailLevel?: 'low' | 'medium' | 'high';
  customInstructions?: string;
  saveToDatabase?: boolean;
  batch?: boolean;
}

// Medical terminology and synonyms for more varied language
const MEDICAL_SYNONYMS = {
  "heart failure": ["cardiac failure", "congestive heart failure", "CHF", "left ventricular failure"],
  "diabetes": ["diabetes mellitus", "DM", "hyperglycemia"],
  "hypertension": ["high blood pressure", "HTN", "elevated BP"],
  "myocardial infarction": ["heart attack", "MI", "cardiac infarction", "STEMI", "NSTEMI"],
  "kidney disease": ["renal disease", "nephropathy", "CKD", "chronic kidney disease"],
  "prescribed": ["ordered", "started on", "initiated", "recommended", "continued on"],
  "discontinued": ["stopped", "held", "discontinued", "ceased"],
  "improved": ["ameliorated", "resolved", "better", "decreased", "diminished"],
  "worsened": ["deteriorated", "increased", "exacerbated", "aggravated"],
  "normal": ["unremarkable", "within normal limits", "WNL", "unchanged"],
  "elevated": ["increased", "high", "above reference range", "abnormally high"],
  "management": ["treatment", "therapy", "care plan", "approach", "intervention"],
};

// Rating scales by condition for more specific language
const CONDITION_SPECIFIC_LANGUAGE = {
  "heart failure": {
    "classifications": ["NYHA Class I", "NYHA Class II", "NYHA Class III", "NYHA Class IV"],
    "symptoms": ["dyspnea on exertion", "orthopnea", "paroxysmal nocturnal dyspnea", "peripheral edema", "jugular venous distention"],
    "medications": ["ACE inhibitor", "beta blocker", "loop diuretic", "aldosterone antagonist", "ARNI"],
    "tests": ["echocardiogram", "BNP", "NT-proBNP", "chest x-ray", "6-minute walk test"],
    "parameters": ["ejection fraction", "E/A ratio", "pulmonary artery pressure", "JVP"]
  },
  "diabetes": {
    "classifications": ["Type 1", "Type 2", "Gestational", "LADA", "MODY"],
    "symptoms": ["polyuria", "polydipsia", "polyphagia", "weight loss", "fatigue"],
    "medications": ["insulin", "metformin", "SGLT2 inhibitor", "GLP-1 agonist", "DPP-4 inhibitor"],
    "tests": ["A1C", "fasting glucose", "glucose tolerance test", "continuous glucose monitoring"],
    "parameters": ["blood glucose", "A1C", "microalbumin", "ketones"]
  },
  "hypertension": {
    "classifications": ["Stage 1", "Stage 2", "Resistant", "White coat", "Masked"],
    "symptoms": ["headache", "dizziness", "visual changes", "chest pain", "shortness of breath"],
    "medications": ["ACE inhibitor", "ARB", "calcium channel blocker", "thiazide diuretic", "beta blocker"],
    "tests": ["ambulatory blood pressure monitoring", "echocardiogram", "renal function panel"],
    "parameters": ["systolic pressure", "diastolic pressure", "mean arterial pressure"]
  }
};

// Rate limiting setup
const RATE_LIMIT = 10; // requests per minute
const rateLimit = new Map<string, number[]>();

// Helper to check rate limit for an IP
function checkRateLimit(clientIP: string): boolean {
  const now = Date.now();
  const windowStart = now - 60000; // 1 minute window
  
  // Initialize or clean up old entries
  if (!rateLimit.has(clientIP)) {
    rateLimit.set(clientIP, [now]);
    return true;
  }
  
  // Filter timestamps within the current window
  const clientTimestamps = rateLimit.get(clientIP)!.filter(time => time > windowStart);
  
  // If under limit, add current timestamp
  if (clientTimestamps.length < RATE_LIMIT) {
    clientTimestamps.push(now);
    rateLimit.set(clientIP, clientTimestamps);
    return true;
  }
  
  return false; // Rate limit exceeded
}

// Input validation
function validateNoteRequest(data: any): { valid: boolean, error?: string } {
  if (!data) {
    return { valid: false, error: "Missing request data" };
  }
  
  // Using FHIR bundle
  if (data.fhirBundle) {
    if (!data.noteType || typeof data.noteType !== 'string') {
      return { valid: false, error: "Missing or invalid noteType" };
    }
    
    if (!data.fhirBundle.entry || !Array.isArray(data.fhirBundle.entry)) {
      return { valid: false, error: "Invalid FHIR bundle structure" };
    }
    
    const patientEntry = data.fhirBundle.entry.find(
      (e: any) => e.resource?.resourceType === 'Patient'
    );
    
    if (!patientEntry) {
      return { valid: false, error: "No Patient resource found in FHIR bundle" };
    }
    
    return { valid: true };
  }
  
  // Using patient ID(s) - single or batch
  if (data.batch && data.patientIds) {
    // Batch mode validation
    if (!Array.isArray(data.patientIds) || data.patientIds.length === 0) {
      return { valid: false, error: "Missing or invalid patientIds array" };
    }
    
    if (!data.noteType || typeof data.noteType !== 'string') {
      return { valid: false, error: "Missing or invalid noteType" };
    }
    
    return { valid: true };
  }
  
  // Single patient mode
  if (!data.patientId || typeof data.patientId !== 'string' || data.patientId.length < 5) {
    return { valid: false, error: "Missing or invalid patientId" };
  }
  
  if (!data.noteType || typeof data.noteType !== 'string') {
    return { valid: false, error: "Missing or invalid noteType" };
  }
  
  // Validate templateData if provided
  if (data.templateData) {
    if (typeof data.templateData !== 'object') {
      return { valid: false, error: "templateData must be an object" };
    }
    
    if (data.templateData.conditions && !Array.isArray(data.templateData.conditions)) {
      return { valid: false, error: "conditions must be an array" };
    }
    
    if (data.templateData.medications && !Array.isArray(data.templateData.medications)) {
      return { valid: false, error: "medications must be an array" };
    }
  }
  
  return { valid: true };
}

// Authentication check
async function authenticateRequest(req: Request): Promise<{ authenticated: boolean, userId?: string, error?: string }> {
  const authHeader = req.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authenticated: false, error: "Missing or invalid authorization header" };
  }
  
  const token = authHeader.replace('Bearer ', '');
  
  try {
    // Create a Supabase client using the service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Verify the token and get user
    const { data, error } = await supabase.auth.getUser(token);
    
    if (error || !data.user) {
      return { authenticated: false, error: "Invalid authentication token" };
    }
    
    return { authenticated: true, userId: data.user.id };
  } catch (error) {
    return { authenticated: false, error: "Authentication error: " + (error as Error).message };
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Get client IP for rate limiting
  const clientIP = req.headers.get('x-forwarded-for') || 'unknown';
  if (!checkRateLimit(clientIP)) {
    return new Response(
      JSON.stringify({ error: 'Rate limit exceeded. Try again later.' }),
      { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Check if we have the OpenAI API key
  if (!openAIApiKey) {
    return new Response(
      JSON.stringify({ error: 'OpenAI API key is not configured' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    console.log("Edge function called: generate-clinical-note");
    
    // Authenticate the request
    const auth = await authenticateRequest(req);
    if (!auth.authenticated) {
      return new Response(
        JSON.stringify({ error: auth.error }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Parse and validate request data
    const requestData = await req.json();
    const validation = validateNoteRequest(requestData);
    
    if (!validation.valid) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Handle direct FHIR input if provided
    if (requestData.fhirBundle) {
      return await handleFhirBundleRequest(requestData, req, auth.userId);
    }
    
    // Create a Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Handle batch mode
    if (requestData.batch && requestData.patientIds) {
      console.log("Processing batch note generation request");
      return await handleBatchNoteGeneration(requestData, supabase, auth.userId);
    }
    
    // Continue with standard single-patient request handling
    const noteRequest = requestData as NoteGenerationRequest;
    const { patientId, noteType, templateData, detailLevel = "medium", customInstructions, saveToDatabase = true } = noteRequest;
    
    console.log(`Generating note of type: ${noteType} for patient: ${patientId}`);
    
    // Fetch patient details
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();
    
    if (patientError) {
      console.error('Error fetching patient:', patientError);
      return new Response(
        JSON.stringify({ error: `Failed to fetch patient: ${patientError.message}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Patient found: ${patient.first_name} ${patient.last_name}`);

    // Generate and return note
    const noteResult = await generateNoteForPatient(patient, noteType, templateData, detailLevel, customInstructions, saveToDatabase, auth.userId, supabase);
    
    return new Response(
      JSON.stringify(noteResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-clinical-note function:', error);
    return new Response(
      JSON.stringify({ error: (error as Error).message || 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

/**
 * Handle batch note generation for multiple patients
 */
async function handleBatchNoteGeneration(requestData: NoteGenerationRequest, supabase: any, userId: string) {
  try {
    const { patientIds, noteType, templateData, detailLevel = "medium", customInstructions, saveToDatabase = true } = requestData;
    
    if (!patientIds || patientIds.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No patient IDs provided for batch generation' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    console.log(`Batch generating ${noteType} notes for ${patientIds.length} patients`);
    
    // Fetch all patients at once
    const { data: patients, error: patientsError } = await supabase
      .from('patients')
      .select('*')
      .in('id', patientIds);
    
    if (patientsError) {
      console.error('Error fetching patients for batch:', patientsError);
      return new Response(
        JSON.stringify({ error: `Failed to fetch patients: ${patientsError.message}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    console.log(`Found ${patients.length} patients for batch processing`);
    
    // Process each patient and collect results
    const results = [];
    
    for (const patient of patients) {
      try {
        console.log(`Processing patient: ${patient.first_name} ${patient.last_name}`);
        const result = await generateNoteForPatient(
          patient, 
          noteType, 
          templateData, 
          detailLevel,
          customInstructions,
          saveToDatabase, 
          userId, 
          supabase
        );
        
        results.push({
          patientId: patient.id,
          success: result.success,
          noteId: result.note?.id || null,
          error: result.error || null
        });
        
      } catch (error) {
        console.error(`Error generating note for patient ${patient.id}:`, error);
        results.push({
          patientId: patient.id,
          success: false,
          noteId: null,
          error: (error as Error).message || 'Unknown error'
        });
      }
    }
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        results,
        totalProcessed: results.length,
        successfulNotes: results.filter((r: any) => r.success).length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    console.error('Error in batch note generation:', error);
    return new Response(
      JSON.stringify({ error: (error as Error).message || 'An unknown error occurred during batch processing' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

/**
 * Generate a clinical note for a single patient
 */
async function generateNoteForPatient(
  patient: any, 
  noteType: string, 
  templateData: any, 
  detailLevel: string,
  customInstructions: string | undefined,
  saveToDatabase: boolean, 
  userId: string, 
  supabase: any
) {
  try {
    // Fetch patient's encounters to get accurate dates for notes
    const { data: encounters } = await supabase
      .from('encounters')
      .select('*')
      .eq('patient_id', patient.id)
      .order('encounter_date', { ascending: false })
      .limit(5);
    
    // Use most recent encounter date if available, otherwise use current date
    const noteDate = encounters && encounters.length > 0 ? 
      new Date(encounters[0].encounter_date) : new Date();
    
    // Format note date
    const formattedNoteDate = noteDate.toISOString().split('T')[0];
    
    // Fetch conditions if not provided
    let conditions = templateData?.conditions || [];
    if (conditions.length === 0) {
      const { data: conditionsData } = await supabase
        .from('conditions')
        .select('name, status, onset_date')
        .eq('patient_id', patient.id);
      
      conditions = conditionsData?.map((c: any) => {
        const onsetDateStr = c.onset_date ? ` (onset: ${c.onset_date})` : '';
        return `${c.name} (${c.status})${onsetDateStr}`;
      }) || [];
    }

    // Check for condition-specific language needs
    const conditionKeywords = Object.keys(CONDITION_SPECIFIC_LANGUAGE);
    const patientConditions = conditions.map((c: string) => c.toLowerCase());
    const specificConditions = conditionKeywords.filter(condition => 
      patientConditions.some(pc => pc.includes(condition))
    );

    // Fetch medications if not provided
    let medications = templateData?.medications || [];
    if (medications.length === 0) {
      const { data: medicationsData } = await supabase
        .from('medications')
        .select('name, dosage, frequency, active')
        .eq('patient_id', patient.id);
      
      medications = medicationsData?.map((m: any) => `${m.name} ${m.dosage} ${m.frequency}${m.active ? '' : ' (inactive)'}`) || [];
    }

    // Fetch recent lab results
    const { data: labsData } = await supabase
      .from('labs')
      .select('*')
      .eq('patient_id', patient.id)
      .order('test_date', { ascending: false })
      .limit(5);
    
    const labResults = labsData?.map((lab: any) => `${lab.test_name}: ${lab.result}${lab.reference_range ? ` (ref: ${lab.reference_range})` : ''}`) || [];

    // Calculate patient age
    const birthDate = new Date(patient.date_of_birth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear() - 
      (today.getMonth() < birthDate.getMonth() || 
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate()) ? 1 : 0);
    
    // Format patient info for prompting
    const patientInfo = {
      name: `${patient.first_name} ${patient.last_name}`,
      age,
      gender: patient.gender,
      dateOfBirth: patient.date_of_birth,
      conditions,
      medications,
      recentEncounters: encounters || [],
      labResults: labResults,
      specificConditionDetails: {} as Record<string, any>,
      noteDate: formattedNoteDate,
      vitals: templateData?.vitals || {
        "BP": "120/80",
        "HR": "72",
        "RR": "16",
        "Temp": "98.6°F",
        "SpO2": "98%"
      }
    };
    
    // Add condition-specific details if relevant
    specificConditions.forEach(condition => {
      const details = CONDITION_SPECIFIC_LANGUAGE[condition as keyof typeof CONDITION_SPECIFIC_LANGUAGE];
      patientInfo.specificConditionDetails[condition] = details;
    });

    // Create the system prompt based on note type and detail level
    const systemPrompt = getSystemPromptForNoteType(noteType, patientInfo, detailLevel, customInstructions);
    
    // Generate the note using OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a realistic ${noteType} for ${patientInfo.name} dated ${formattedNoteDate}.` }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      return { 
        success: false, 
        error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}` 
      };
    }

    const data = await response.json();
    const generatedNote = sanitize(data.choices[0].message.content);

    // Create a title for the note with the actual note date
    let title = `${noteType} - ${formattedNoteDate}`;
    
    if (noteType === 'Discharge Summary') {
      title = `Discharge Summary - ${patientInfo.name} - ${formattedNoteDate}`;
    } else if (noteType === 'Radiology Report') {
      const imagingTypes = ['Chest X-ray', 'MRI Brain', 'CT Abdomen', 'Ultrasound'];
      title = `${imagingTypes[Math.floor(Math.random() * imagingTypes.length)]} Report - ${formattedNoteDate}`;
    } else if (noteType === 'Operative Report') {
      const procedures = ['Appendectomy', 'Cholecystectomy', 'Hernia Repair', 'Knee Arthroscopy'];
      title = `${procedures[Math.floor(Math.random() * procedures.length)]} - Op Report - ${formattedNoteDate}`;
    }

    // Prepare the response object with the generated note
    const noteObject = {
      patient_id: patient.id,
      type: noteType,
      title: sanitize(title),
      content: generatedNote,
      created_at: formattedNoteDate, // Use the encounter date for more realism
      author_id: userId, // Add the authenticated user as the author
    };

    // Only store the note in the database if requested
    if (saveToDatabase) {
      // Store the generated note in the database
      const { data: noteData, error: noteError } = await supabase
        .from('medical_notes')
        .insert(noteObject)
        .select()
        .single();

      if (noteError) {
        console.error('Error saving note to database:', noteError);
        return { 
          success: false,
          error: `Note generated but failed to save to database: ${noteError.message}`,
          generatedNote
        };
      }

      return { success: true, note: noteData };
    } else {
      // Return the generated note without saving to database
      return { success: true, note: noteObject };
    }
    
  } catch (error) {
    console.error('Error generating note for patient:', error);
    return { 
      success: false,
      error: (error as Error).message || 'An unknown error occurred'
    };
  }
}

/**
 * Handle FHIR bundle input for note generation
 */
async function handleFhirBundleRequest(requestData: any, req: Request, userId?: string) {
  try {
    const { fhirBundle, noteType, saveToDatabase = false, detailLevel = "medium", customInstructions } = requestData;
    
    // Extract patient information from FHIR bundle
    const patientResource = fhirBundle.entry?.find((e: any) => e.resource?.resourceType === 'Patient')?.resource;
    
    if (!patientResource) {
      return new Response(
        JSON.stringify({ error: 'No Patient resource found in FHIR bundle' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Extract basic patient info
    const firstName = patientResource.name?.[0]?.given?.[0] || '';
    const lastName = patientResource.name?.[0]?.family || '';
    const gender = patientResource.gender || 'unknown';
    const birthDate = patientResource.birthDate;
    
    // Calculate age from birthDate
    const birthDateObj = new Date(birthDate);
    const today = new Date();
    const age = today.getFullYear() - birthDateObj.getFullYear() - 
      (today.getMonth() < birthDateObj.getMonth() || 
      (today.getMonth() === birthDateObj.getMonth() && today.getDate() < birthDateObj.getDate()) ? 1 : 0);
    
    // Extract conditions from FHIR bundle
    const conditionResources = fhirBundle.entry?.filter((e: any) => e.resource?.resourceType === 'Condition') || [];
    const conditions = conditionResources.map((e: any) => {
      const condition = e.resource;
      return `${condition.code?.text || condition.code?.coding?.[0]?.display || 'Unknown condition'} (${condition.clinicalStatus?.coding?.[0]?.code || 'active'})`;
    });

    // Check for condition-specific language needs
    const conditionKeywords = Object.keys(CONDITION_SPECIFIC_LANGUAGE);
    const patientConditions = conditions.map((c: string) => c.toLowerCase());
    const specificConditions = conditionKeywords.filter(condition => 
      patientConditions.some(pc => pc.includes(condition))
    );
    
    // Extract medications from FHIR bundle
    const medicationResources = fhirBundle.entry?.filter((e: any) => 
      e.resource?.resourceType === 'MedicationRequest' || 
      e.resource?.resourceType === 'MedicationStatement'
    ) || [];
    
    const medications = medicationResources.map((e: any) => {
      const med = e.resource;
      const name = med.medicationCodeableConcept?.text || 
                   med.medicationCodeableConcept?.coding?.[0]?.display || 
                   med.medicationReference?.display ||
                   'Unknown medication';
      const dosage = med.dosageInstruction?.[0]?.text || '';
      const timing = med.dosageInstruction?.[0]?.timing?.code?.text || 
                     med.dosageInstruction?.[0]?.timing?.code?.coding?.[0]?.display || '';
      return `${name} ${dosage} ${timing}`.trim();
    });

    // Extract encounters from FHIR bundle for temporal consistency
    const encounterResources = fhirBundle.entry?.filter((e: any) => e.resource?.resourceType === 'Encounter') || [];
    const encounters = encounterResources.map((e: any) => {
      const enc = e.resource;
      return {
        date: enc.period?.start || today.toISOString(),
        type: enc.type?.[0]?.coding?.[0]?.display || 'Office Visit',
        status: enc.status || 'finished'
      };
    }).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Use most recent encounter date if available, otherwise use current date
    const noteDate = encounters && encounters.length > 0 ? 
      new Date(encounters[0].date) : today;
    
    // Format note date
    const formattedNoteDate = noteDate.toISOString().split('T')[0];
    
    // Extract vitals from Observation resources
    const vitalResources = fhirBundle.entry?.filter((e: any) => 
      e.resource?.resourceType === 'Observation' && 
      e.resource?.category?.some((c: any) => c.coding?.some((code: any) => code.code === 'vital-signs'))
    ) || [];
    
    const vitals = {
      "BP": "120/80", // Default values
      "HR": "72",
      "RR": "16",
      "Temp": "98.6°F",
      "SpO2": "98%"
    };
    
    // Update vitals with actual values from FHIR if available
    vitalResources.forEach((v: any) => {
      const vital = v.resource;
      const code = vital.code?.coding?.[0]?.code;
      const value = vital.valueQuantity?.value;
      const unit = vital.valueQuantity?.unit;
      
      if (code && value) {
        // Map LOINC codes to common vital names
        if (code === '8867-4') vitals["HR"] = `${value} ${unit || 'bpm'}`;
        else if (code === '8310-5') vitals["Temp"] = `${value} ${unit || '°F'}`;
        else if (code === '9279-1') vitals["RR"] = `${value} ${unit || '/min'}`;
        else if (code === '2708-6') vitals["SpO2"] = `${value} ${unit || '%'}`;
        else if (code === '85354-9') {
          // Blood pressure
          const systolic = vital.component?.find((c: any) => c.code?.coding?.[0]?.code === '8480-6')?.valueQuantity?.value;
          const diastolic = vital.component?.find((c: any) => c.code?.coding?.[0]?.code === '8462-4')?.valueQuantity?.value;
          if (systolic && diastolic) {
            vitals["BP"] = `${systolic}/${diastolic}`;
          }
        }
      }
    });
    
    // Format patient info for prompting
    const patientInfo = {
      name: `${firstName} ${lastName}`,
      age,
      gender,
      dateOfBirth: birthDate,
      conditions,
      medications,
      recentEncounters: encounters || [],
      vitals,
      specificConditionDetails: {} as Record<string, any>,
      noteDate: formattedNoteDate,
      labResults: {}
    };
    
    // Add condition-specific details if relevant
    specificConditions.forEach(condition => {
      const details = CONDITION_SPECIFIC_LANGUAGE[condition as keyof typeof CONDITION_SPECIFIC_LANGUAGE];
      patientInfo.specificConditionDetails[condition] = details;
    });
    
    // Extract lab results from Observation resources
    const labResources = fhirBundle.entry?.filter((e: any) => 
      e.resource?.resourceType === 'Observation' && 
      e.resource?.category?.some((c: any) => c.coding?.some((code: any) => code.code === 'laboratory'))
    ) || [];
    
    if (labResources.length > 0) {
      const labResults: Record<string, string> = {};
      labResources.forEach((lab: any) => {
        const labObs = lab.resource;
        const name = labObs.code?.text || labObs.code?.coding?.[0]?.display || 'Unknown test';
        const value = labObs.valueQuantity ? 
          `${labObs.valueQuantity.value} ${labObs.valueQuantity.unit || ''}` : 
          labObs.valueString || labObs.valueCodeableConcept?.text || 'No result';
        
        labResults[name] = value;
      });
      patientInfo.labResults = labResults;
    }
    
    console.log("Patient data extracted from FHIR bundle", JSON.stringify(patientInfo));
    
    // Create the system prompt based on note type
    const systemPrompt = getSystemPromptForNoteType(noteType, patientInfo, detailLevel, customInstructions);
    
    console.log("Sending request to OpenAI");
    
    // Generate the note using OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a realistic ${noteType} for ${patientInfo.name} dated ${formattedNoteDate}.` }
        ],
        temperature: 0.7,
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      return new Response(
        JSON.stringify({ error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}` }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const data = await response.json();
    console.log("Received response from OpenAI");
    
    const generatedNote = sanitize(data.choices[0].message.content);
    
    // Create a title for the note with the actual note date
    let title = `${noteType} - ${formattedNoteDate}`;
    
    if (noteType === 'Discharge Summary') {
      title = `Discharge Summary - ${patientInfo.name} - ${formattedNoteDate}`;
    } else if (noteType === 'Radiology Report') {
      const imagingTypes = ['Chest X-ray', 'MRI Brain', 'CT Abdomen', 'Ultrasound'];
      title = `${imagingTypes[Math.floor(Math.random() * imagingTypes.length)]} Report - ${formattedNoteDate}`;
    } else if (noteType === 'Operative Report') {
      const procedures = ['Appendectomy', 'Cholecystectomy', 'Hernia Repair', 'Knee Arthroscopy'];
      title = `${procedures[Math.floor(Math.random() * procedures.length)]} - Op Report - ${formattedNoteDate}`;
    }
    
    // Prepare the response object with the generated note
    const noteObject = {
      type: noteType,
      title: sanitize(title),
      content: generatedNote,
      fhir_patient_id: patientResource.id,
      author_id: userId, // Add the authenticated user as the author
      created_at: formattedNoteDate, // Use the encounter date for more realism
    };
    
    // Save to database if requested and we have Supabase access
    if (saveToDatabase && supabaseUrl && supabaseServiceKey) {
      console.log("Saving FHIR-generated note to database");
      
      // Create a Supabase client for saving
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      
      // Check if patient exists or needs to be created
      let patientId;
      const { data: existingPatient } = await supabase
        .from('patients')
        .select('id')
        .eq('mrn', patientResource.id)
        .maybeSingle();
      
      if (existingPatient) {
        patientId = existingPatient.id;
      } else {
        // Create new patient record with sanitized input
        const { data: newPatient, error: patientError } = await supabase
          .from('patients')
          .insert({
            first_name: sanitize(firstName),
            last_name: sanitize(lastName),
            gender: sanitize(gender),
            date_of_birth: birthDate, // Date doesn't need sanitization
            mrn: sanitize(patientResource.id)
          })
          .select()
          .single();
        
        if (patientError) {
          console.error('Error creating patient record:', patientError);
          return new Response(
            JSON.stringify({ 
              error: `Note generated but failed to create patient: ${patientError.message}`,
              generatedNote, // Return the note anyway
              noteObject
            }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        patientId = newPatient.id;
      }
      
      // Store the generated note with the patient ID
      const { data: noteData, error: noteError } = await supabase
        .from('medical_notes')
        .insert({
          ...noteObject,
          patient_id: patientId
        })
        .select()
        .single();
      
      if (noteError) {
        console.error('Error saving note to database:', noteError);
        return new Response(
          JSON.stringify({ 
            error: `Note generated but failed to save to database: ${noteError.message}`,
            generatedNote,  // Return the note anyway so it's not lost
            noteObject
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      console.log("Note successfully created and saved to database");
      return new Response(
        JSON.stringify({ success: true, note: noteData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      // Return the generated note without saving to database
      console.log("Note generated from FHIR but not saved to database");
      return new Response(
        JSON.stringify({ success: true, note: noteObject }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
  } catch (error) {
    console.error('Error processing FHIR bundle:', error);
    return new Response(
      JSON.stringify({ error: (error as Error).message || 'An error occurred processing the FHIR bundle' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

/**
 * Get an enhanced system prompt for note generation
 */
function getSystemPromptForNoteType(
  noteType: string, 
  patientInfo: any,
  detailLevel: string = "medium",
  customInstructions?: string
): string {
  // Base instructions that apply to all note types
  const commonInstructions = `
  You are an experienced healthcare provider writing clinical notes. Your task is to generate a realistic, detailed ${noteType} for a patient named ${patientInfo.name}, a ${patientInfo.age}-year-old ${patientInfo.gender.toLowerCase()}.

  Patient information:
  - Date of Birth: ${patientInfo.dateOfBirth}
  - Conditions: ${patientInfo.conditions.join(', ') || 'None documented'}
  - Current medications: ${patientInfo.medications.join(', ') || 'None'}
  - Recent vitals: ${Object.entries(patientInfo.vitals).map(([key, value]) => `${key}: ${value}`).join(', ')}
  ${Object.keys(patientInfo.labResults).length > 0 ? `- Recent labs: ${Object.entries(patientInfo.labResults).map(([key, value]) => `${key}: ${value}`).join(', ')}` : ''}
  - Note date: ${patientInfo.noteDate}

  Write this note AS IF IT WERE WRITTEN ON ${patientInfo.noteDate}.

  Please:
  - Use appropriate medical abbreviations (pt, c/o, Dx, Rx, etc.) and telegraphic style as clinically appropriate
  - Include realistic details and complaints that would be written by a busy clinician
  - Vary thoroughness and writing style as if written by real clinical staff
  - Make it look authentic with occasional typos or common shorthand
  - Include appropriate timestamps, dates, and time references
  `;

  // Add condition-specific language for any relevant conditions
  let conditionSpecificInstructions = '';
  if (Object.keys(patientInfo.specificConditionDetails).length > 0) {
    conditionSpecificInstructions = '\nFor this patient with their specific conditions, include appropriate condition-specific language:\n';
    
    Object.entries(patientInfo.specificConditionDetails).forEach(([condition, details]) => {
      conditionSpecificInstructions += `- For ${condition}: Use terminology like ${(details as any).classifications.join(', ')}, symptoms like ${(details as any).symptoms.join(', ')}, and medications such as ${(details as any).medications.join(', ')}.\n`;
    });
  }

  // Add instructions for variety in medical terminology
  const synonymInstructions = `
  Vary your medical terminology and phrasing by using synonyms and alternative phrasings. 
  For example, use terms like "${MEDICAL_SYNONYMS['prescribed'].join('", "')}" interchangeably when discussing treatments.
  `;

  // Detail level adjustments
  let detailLevelInstructions = '';
  switch (detailLevel) {
    case 'low':
      detailLevelInstructions = 'Keep the note concise and focused on only the most essential information. Use more abbreviations and shorter sentences.';
      break;
    case 'high':
      detailLevelInstructions = 'Make the note comprehensive and highly detailed. Include thorough assessments, specific measurements, detailed reasoning for clinical decisions, and rich contextual information.';
      break;
    default: // 'medium' is default
      detailLevelInstructions = 'Provide a balanced amount of detail, focusing on clinically relevant information without excessive verbosity.';
  }

  // Note type specific instructions
  let noteTypeSpecificInstructions = '';

  switch (noteType) {
    case 'SOAP Note':
      noteTypeSpecificInstructions = `
      Structure your note with the following sections:
      - S (Subjective): Patient's reported symptoms, concerns, and history
      - O (Objective): Vital signs, physical exam findings, lab/test results
      - A (Assessment): Diagnosis or differential diagnoses 
      - P (Plan): Treatment plan, medications, follow-up instructions

      Be concise but thorough, as if you're documenting a routine follow-up visit.`;
      break;

    case 'Progress Note':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Brief patient identification and reason for visit
      - Subjective: Current symptoms and patient's statements
      - Objective: Current vital signs, exam findings, lab results
      - Assessment: Current status of diagnoses
      - Plan: Next steps in treatment

      Keep it brief and focused on changes in the patient's condition since the last visit.`;
      break;

    case 'H&P':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Chief Complaint (CC): Brief statement of the reason for visit
      - History of Present Illness (HPI): Detailed chronological description
      - Past Medical History (PMH)
      - Past Surgical History (PSH)
      - Medications
      - Allergies
      - Social History
      - Family History
      - Review of Systems (ROS): Comprehensive review
      - Physical Examination: Detailed findings by body system
      - Assessment/Impression
      - Plan

      This should be a comprehensive initial evaluation document.`;
      break;

    case 'Discharge Summary':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Date of Admission and Discharge
      - Admission Diagnosis
      - Discharge Diagnosis
      - Brief History and Hospital Course
      - Significant Findings
      - Procedures Performed
      - Consultations
      - Discharge Medications
      - Discharge Instructions
      - Follow-up Care

      This document should summarize the entire hospital stay.`;
      break;

    case 'Radiology Report':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Clinical History/Indication
      - Technique
      - Findings: Detailed description of observations
      - Impression: Summary assessment of findings

      Be precise and use appropriate anatomical terminology. Include measurements where appropriate.`;
      break;

    case 'Operative Report':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Preoperative Diagnosis
      - Postoperative Diagnosis
      - Procedure Performed
      - Surgeon and Assistants
      - Anesthesia
      - Estimated Blood Loss
      - Specimens
      - Complications
      - Detailed Description of Procedure
      - Disposition

      Use technical surgical terminology and describe the procedure step by step.`;
      break;

    case 'Consultation Note':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Reason for Consultation
      - History of Present Illness
      - Relevant Past Medical History
      - Findings on Examination
      - Results of Additional Testing
      - Assessment/Impression
      - Recommendations

      Be thorough in your assessment and clear in your recommendations to the referring provider.`;
      break;

    case 'Echocardiogram Report':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Indication
      - Technical Quality
      - Left Ventricle: Size, wall thickness, systolic function (include EF%)
      - Right Ventricle: Size and function
      - Atrial Sizes
      - Valves: Mitral, Aortic, Tricuspid, Pulmonic (structure and function)
      - Great Vessels
      - Pericardium
      - Impression

      Include appropriate measurements and use standard cardiac terminology.`;
      break;
      
    case 'Pathology Report':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Clinical Information
      - Specimen Received
      - Gross Description
      - Microscopic Description
      - Diagnosis/Impression
      - Additional Comments or Recommendations
      - Pathologist signature

      Use precise pathologic terminology and classification systems.`;
      break;
      
    case 'Neurology Consult':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Chief Complaint
      - History of Present Illness
      - Neurological Review of Systems
      - Past Medical/Surgical History
      - Medications and Allergies
      - Social History
      - Family History
      - Detailed Neurological Examination (including mental status, cranial nerves, motor, sensory, reflexes, coordination, gait)
      - Assessment with localization
      - Plan/Recommendations

      Include appropriate neurological terminology and assessment of neurological function.`;
      break;
      
    case 'Emergency Department Note':
      noteTypeSpecificInstructions = `
      Structure your note to include:
      - Chief Complaint
      - Triage Information
      - History of Present Illness
      - Review of Systems
      - Physical Examination
      - Diagnostic Studies
      - ED Course
      - Medical Decision Making
      - Diagnosis
      - Disposition and Follow-up Plan

      Focus on time-stamps and the progression of care in the emergency setting.`;
      break;

    default:
      noteTypeSpecificInstructions = `
      Structure your note in a clinically appropriate format for a ${noteType}, with clear sections for history, findings, assessment, and plan.
      Include date, time, and appropriate identifiers.`;
      break;
  }

  // Combine all instructions, adding any custom instructions if provided
  let finalPrompt = commonInstructions + conditionSpecificInstructions + synonymInstructions + 
                    '\n\n' + detailLevelInstructions + '\n\n' + noteTypeSpecificInstructions;
                    
  // Add custom instructions if provided
  if (customInstructions) {
    finalPrompt += '\n\n' + 'Additional specific instructions:' + '\n' + customInstructions;
  }

  return finalPrompt;
}
