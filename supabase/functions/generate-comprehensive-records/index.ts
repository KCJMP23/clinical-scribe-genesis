
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { generateEnhancedRecords } from "./modules/recordGenerator.ts";
import { PatientRecord } from "./types/patient.ts";

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create a Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      {
        global: { headers: { Authorization: req.headers.get("Authorization")! } },
        auth: { persistSession: false },
      }
    );

    // Parse request body
    const { 
      patientIds, 
      recordRichness = 10, 
      dataSource = 'full',
      useRealWorldStats = true,
      location = 'Massachusetts',
      jobId = null
    } = await req.json();

    if (!patientIds || !Array.isArray(patientIds) || patientIds.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing or invalid patientIds parameter" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Function to update the job progress
    const updateJobProgress = async (progress: number, jobId: string | null) => {
      if (!jobId) return;

      try {
        await supabaseClient
          .from("generation_jobs")
          .update({ progress })
          .eq("id", jobId);
      } catch (error) {
        console.error("Error updating job progress:", error);
      }
    };

    // Process each patient
    const totalPatients = patientIds.length;
    const results = [];
    let currentPatient = 0;

    for (const patientId of patientIds) {
      currentPatient++;
      console.log(`Enhancing records for patient ID: ${patientId} (${currentPatient}/${totalPatients})`);
      
      // Calculate progress (50-90% range for record enhancement)
      const progressPercentage = 50 + Math.floor((currentPatient / totalPatients) * 40);
      
      // Update job progress if we have a job ID
      if (jobId) {
        await updateJobProgress(progressPercentage, jobId);
      }
      
      // Fetch patient data
      const { data: patientData, error: patientError } = await supabaseClient
        .from("patients")
        .select("*")
        .eq("id", patientId)
        .single();

      if (patientError || !patientData) {
        console.error(`Error fetching patient data: ${patientError?.message || "Patient not found"}`);
        results.push({
          patientId,
          success: false,
          error: patientError?.message || "Patient not found"
        });
        continue;
      }

      // Generate enhanced patient records with real-world statistics consideration
      const enhancedData = await generateEnhancedRecords(
        supabaseClient, 
        patientData as PatientRecord, 
        recordRichness, 
        dataSource,
        useRealWorldStats,
        location
      );
      
      results.push({
        patientId,
        success: true,
        patientName: `${patientData.first_name} ${patientData.last_name}`,
        addedData: enhancedData
      });
    }

    // Update to 95% when finishing patient processing
    if (jobId) {
      await updateJobProgress(95, jobId);
    }

    return new Response(
      JSON.stringify({ results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in comprehensive record generation:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
