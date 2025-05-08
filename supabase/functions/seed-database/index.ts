
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type SeedConfig = {
  patientCount?: number;
  notesPerPatient?: number;
  dataSource?: 'full' | 'templates' | 'ai';
}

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
    const { patientCount = 1, notesPerPatient = 5, dataSource = 'full' } = await req.json() as SeedConfig;
    
    // Validate inputs
    if (patientCount <= 0 || notesPerPatient <= 0 || patientCount > 10 || notesPerPatient > 10) {
      return new Response(
        JSON.stringify({ 
          error: "Invalid parameters. Please provide values between 1-10." 
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" }, 
          status: 400 
        }
      );
    }
    
    // Sample note types and templates
    const noteTypes = ["SOAP NOTE", "H&P", "PROGRESS NOTE", "DISCHARGE SUMMARY", "CONSULTATION"];
    
    const noteTemplates = {
      "SOAP NOTE": {
        title: "SOAP Note",
        content: (patientName: string) => `SUBJECTIVE:
Patient ${patientName} presents with complaints of fatigue and headaches that have been ongoing for the past week. Reports sleeping 6-7 hours per night but waking up unrefreshed. Headaches are described as dull, bilateral pressure, rating 4/10 on pain scale. No nausea or visual disturbances. Patient denies fever, chills, or recent illness.

OBJECTIVE:
Vital Signs: BP 125/82, HR 78, Temp 98.6°F, RR 16, O2 Sat 98% on room air
General: Alert and oriented x3, in no acute distress
HEENT: Normocephalic, atraumatic, pupils equal, round, and reactive to light, extraocular movements intact
CV: Regular rate and rhythm, no murmurs, gallops, or rubs
Respiratory: Clear to auscultation bilaterally, no wheezes or crackles
Neurologic: CN II-XII intact, strength 5/5 in all extremities

ASSESSMENT:
1. Tension headache, likely related to stress and poor sleep hygiene
2. Fatigue, multifactorial

PLAN:
1. Recommended OTC analgesics (acetaminophen or ibuprofen) as needed for headaches
2. Sleep hygiene education provided, including regular sleep schedule, limiting screen time before bed
3. Stress management techniques discussed
4. Return in 2 weeks if symptoms persist or worsen
5. Lab work including CBC, CMP, and TSH ordered to rule out other causes of fatigue`
      },
      "H&P": {
        title: "History & Physical",
        content: (patientName: string) => `HISTORY OF PRESENT ILLNESS:
${patientName} is a [AGE]-year-old [GENDER] with a history of hypertension and hyperlipidemia who presents to the emergency department with acute onset chest pain that began approximately 3 hours prior to arrival. The pain is described as pressure-like, substernal, radiating to the left arm, rated 8/10 in severity. Associated symptoms include diaphoresis, nausea, and shortness of breath. Pain is not relieved by rest or position change.

PAST MEDICAL HISTORY:
1. Hypertension, diagnosed 5 years ago
2. Hyperlipidemia, diagnosed 3 years ago
3. Type 2 diabetes mellitus, diagnosed 7 years ago

MEDICATIONS:
1. Lisinopril 10mg daily
2. Atorvastatin 20mg daily
3. Metformin 500mg twice daily
4. Aspirin 81mg daily

ALLERGIES:
NKDA

SOCIAL HISTORY:
Former smoker, quit 2 years ago after 20 pack-year history. Occasional alcohol use. Lives with spouse.

FAMILY HISTORY:
Father with MI at age 58, Mother with hypertension. Brother with type 2 diabetes.

REVIEW OF SYSTEMS:
Constitutional: Denies fever, chills, or recent weight changes.
Cardiovascular: As described in HPI. No history of prior MI, arrhythmia, or heart failure.
Respiratory: Shortness of breath with exertion. No cough, wheezing, or hemoptysis.
Gastrointestinal: Nausea without vomiting. No abdominal pain or change in bowel habits.
All other systems negative or noncontributory.

PHYSICAL EXAMINATION:
Vital Signs: BP 162/94, HR 96, RR 20, Temp 98.4°F, SpO2 95% on room air
General: Alert, anxious-appearing, in moderate distress
HEENT: Normocephalic, atraumatic, moist mucous membranes
Cardiovascular: Tachycardic, regular rhythm, no murmurs, rubs, or gallops
Respiratory: Clear to auscultation bilaterally without wheezes or crackles
Abdomen: Soft, nontender, nondistended
Extremities: No edema, pulses 2+ throughout

ASSESSMENT AND PLAN:
1. Acute coronary syndrome, highly suspected based on presentation and risk factors
   - Obtain ECG immediately
   - Cardiac enzymes q3h x 3
   - Aspirin 325mg given in ED
   - Initiate heparin drip
   - Cardiology consult
   - Admit to CCU for further monitoring and management
2. Hypertension, poorly controlled
   - Continue home medications
   - Add metoprolol 25mg BID
3. Type 2 diabetes mellitus
   - Hold metformin due to pending cardiac studies
   - Initiate sliding scale insulin protocol`
      },
      "PROGRESS NOTE": {
        title: "Progress Note",
        content: (patientName: string) => `DATE OF SERVICE: ${new Date().toISOString().split('T')[0]}
PATIENT: ${patientName}
MRN: [MRN]
DOB: [DOB]
ATTENDING: Dr. Sarah Johnson

SUBJECTIVE:
Patient reports improved breathing today compared to yesterday. States pain has decreased from 7/10 to 4/10. Still having some shortness of breath with exertion but able to ambulate to bathroom without significant dyspnea. Appetite improving. No new complaints.

OBJECTIVE:
Vital Signs: Temp 98.2°F, BP 124/76, HR 82, RR 16, SpO2 96% on 2L NC
General: Alert and oriented, in no acute distress
Respiratory: Diminished breath sounds at bases bilaterally, improved from yesterday. No wheezes.
Cardiovascular: Regular rate and rhythm, no murmurs
Abdomen: Soft, nontender, active bowel sounds
Extremities: Trace bilateral lower extremity edema, improved from admission

LABORATORY/RESULTS:
- WBC: 9.2 (down from 12.4)
- Hgb: 13.1, Hct: 39.2%
- Platelet: 267
- BNP: 425 (down from 768)
- CXR: Persistent but improved bilateral pulmonary edema compared to admission

ASSESSMENT/PLAN:
1. Acute on chronic heart failure, improving
   - Continue furosemide 40mg IV BID
   - Continue ACE inhibitor
   - Daily weights show 3 lb loss since admission
   - Continue fluid restriction to 1.5L/day
2. Hypertension, well controlled
   - Continue home medications
3. Discharge planning
   - Anticipate discharge in 1-2 days if continued improvement
   - Care coordination notified for home oxygen evaluation
   - Will schedule follow-up with cardiology within 1 week of discharge`
      },
      "DISCHARGE SUMMARY": {
        title: "Discharge Summary",
        content: (patientName: string) => `PATIENT: ${patientName}
MRN: [MRN]
DOB: [DOB]
ADMIT DATE: ${new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
DISCHARGE DATE: ${new Date().toISOString().split('T')[0]}
ATTENDING PHYSICIAN: Dr. Robert Williams

ADMISSION DIAGNOSIS:
1. Community-acquired pneumonia, left lower lobe
2. Acute hypoxemic respiratory failure
3. Exacerbation of COPD

DISCHARGE DIAGNOSIS:
1. Resolved community-acquired pneumonia
2. Resolved hypoxemic respiratory failure
3. Stable COPD

BRIEF HISTORY:
${patientName} is a [AGE]-year-old [GENDER] with a history of COPD who presented with 5 days of productive cough, fever, and increased shortness of breath. On admission, the patient was hypoxic with an O2 saturation of 88% on room air and had left lower lobe crackles on examination. Chest X-ray confirmed left lower lobe infiltrate consistent with pneumonia.

HOSPITAL COURSE:
The patient was started on ceftriaxone and azithromycin for community-acquired pneumonia. Supplemental oxygen, nebulizer treatments, and IV steroids were provided for respiratory support. By hospital day 3, the patient's oxygen requirements decreased, and fever resolved. Blood cultures remained negative. Repeat chest X-ray on day 5 showed significant improvement in the infiltrate. The patient was transitioned to oral antibiotics and tapered off supplemental oxygen.

PROCEDURES/CONSULTATIONS:
- Pulmonology consult on hospital day 2
- No invasive procedures performed

DISCHARGE MEDICATIONS:
1. Amoxicillin-clavulanate 875-125mg PO BID x 5 more days
2. Prednisone 40mg daily x 3 days, then 20mg daily x 3 days, then stop
3. Tiotropium bromide inhaler 2.5mcg, 2 puffs daily
4. Albuterol inhaler 90mcg, 2 puffs q4-6h PRN shortness of breath
5. Fluticasone-salmeterol 250-50mcg inhaler, 1 puff BID

DISCHARGE CONDITION: Stable

FOLLOW-UP:
1. Primary Care Physician: Dr. Jennifer Lee, within 1 week
2. Pulmonology: Dr. Michael Chen, in 2 weeks

DISCHARGE INSTRUCTIONS:
1. Complete full course of antibiotics
2. Use oxygen PRN, titrate to keep SpO2 > 92%
3. Follow steroid taper as prescribed
4. Call or return to ED for worsening shortness of breath, fever > 101.5°F, or increased sputum production
5. Smoking cessation strongly encouraged; resources provided`
      },
      "CONSULTATION": {
        title: "Consultation Note",
        content: (patientName: string) => `CONSULTATION TYPE: Cardiology
REQUESTING PHYSICIAN: Dr. James Miller
CONSULTANT: Dr. Elizabeth Taylor
PATIENT: ${patientName}
MRN: [MRN]
DOB: [DOB]
DATE OF CONSULTATION: ${new Date().toISOString().split('T')[0]}

REASON FOR CONSULTATION:
Evaluation of new-onset atrial fibrillation and management recommendations.

HISTORY OF PRESENT ILLNESS:
${patientName} is a [AGE]-year-old [GENDER] admitted yesterday for pneumonia who developed new-onset atrial fibrillation with rapid ventricular response (heart rate 140-160s) on hospital day 1. The patient reports palpitations and mild lightheadedness but denies chest pain, syncope, or severe dyspnea. No prior history of arrhythmias.

PAST MEDICAL HISTORY:
1. Hypertension, well-controlled
2. Obstructive sleep apnea, on CPAP
3. Hypothyroidism
4. Type 2 diabetes mellitus

MEDICATIONS:
1. Lisinopril 20mg daily
2. Levothyroxine 75mcg daily
3. Metformin 1000mg BID
4. Atorvastatin 40mg daily

ALLERGIES:
Penicillin (rash)

SOCIAL HISTORY:
Former smoker (30 pack-years), quit 5 years ago. Occasional alcohol use.

FAMILY HISTORY:
Father with CAD, s/p CABG at age 65. Mother with hypertension.

PHYSICAL EXAMINATION:
Vital Signs: BP 138/90, HR 142 (irregular), RR 18, Temp 99.2°F, SpO2 94% on 2L NC
General: Alert, oriented, in no acute distress
Cardiovascular: Irregularly irregular rhythm, tachycardic, no murmurs/rubs/gallops
Respiratory: Bibasilar crackles, right > left
Neurological: No focal deficits

LABORATORY DATA AND IMAGING:
- ECG: Atrial fibrillation with RVR, rate ~145, no ST-T wave changes
- CBC: WBC 12.4, Hgb 13.2, Plt 210
- BMP: Na 138, K 4.2, Cl 101, CO2 25, BUN 18, Cr 0.9, Glucose 162
- TSH: 2.1 (normal)
- Troponin: Negative x 2
- CXR: Right lower lobe infiltrate, no cardiomegaly

ASSESSMENT AND PLAN:
1. New-onset atrial fibrillation with RVR, likely precipitated by acute pneumonia and inflammatory state
   - Rate control with metoprolol 5mg IV, then 25mg PO BID
   - Monitor telemetry for 24 hours after rate control achieved
   - Check TTE to evaluate for structural heart disease
   - CHA2DS2-VASc score 2, recommend anticoagulation with apixaban 5mg BID
   - Consider cardioversion if remains in AF after pneumonia resolves

2. Community-acquired pneumonia
   - Continue current antibiotic regimen
   - AF likely to resolve with treatment of underlying infection

3. Hypertension
   - Resume home medications
   - Target SBP < 130 mmHg

RECOMMENDATIONS:
1. Start metoprolol 25mg PO BID for rate control
2. Initiate apixaban 5mg BID for stroke prevention
3. Obtain TTE to evaluate cardiac structure and function
4. Cardiology follow-up in 2 weeks after discharge
5. Reassess for cardioversion if still in AF after pneumonia resolves

Thank you for this consultation. I am happy to provide ongoing management during hospitalization. Please contact me with any further questions or concerns.`
      }
    };

    // Generate random patient data
    const patients = [];
    for (let i = 0; i < patientCount; i++) {
      const gender = Math.random() > 0.5 ? "Male" : "Female";
      const firstName = gender === "Male" 
        ? ["James", "John", "Robert", "Michael", "William", "David", "Thomas", "Christopher", "Joseph", "Daniel"][Math.floor(Math.random() * 10)]
        : ["Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Margaret", "Jessica", "Sarah"][Math.floor(Math.random() * 10)];
      
      const lastName = ["Smith", "Johnson", "Williams", "Jones", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson", "Thomas", "Jackson", "White", "Harris"][Math.floor(Math.random() * 15)];
      
      // Random date between 20-80 years ago for more variety
      const now = new Date();
      const year = now.getFullYear() - Math.floor(Math.random() * 60 + 20);
      const month = Math.floor(Math.random() * 12) + 1;
      const day = Math.floor(Math.random() * 28) + 1;
      const dob = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      
      // Generate MRN
      const mrn = Math.floor(Math.random() * 900000 + 100000).toString();
      
      // Create patient
      const { data: patient, error: patientError } = await supabaseClient
        .from('patients')
        .insert({
          first_name: firstName,
          last_name: lastName,
          date_of_birth: dob,
          gender: gender === "Male" ? "M" : "F",
          mrn
        })
        .select()
        .single();
        
      if (patientError) {
        console.error("Error creating patient:", patientError);
        continue;
      }
      
      patients.push({
        id: patient.id,
        name: `${firstName} ${lastName}`,
        gender: gender === "Male" ? "M" : "F",
        age: now.getFullYear() - year,
        mrn
      });
      
      // If using the basic seeding method, create initial notes
      if (notesPerPatient > 0) {
        for (let j = 0; j < notesPerPatient; j++) {
          const noteType = noteTypes[Math.floor(Math.random() * noteTypes.length)];
          const template = noteTemplates[noteType as keyof typeof noteTemplates];
          
          // Create note with randomized date within the last year
          const noteDate = new Date();
          noteDate.setDate(noteDate.getDate() - Math.floor(Math.random() * 365));
          
          // Create note
          const { error: noteError } = await supabaseClient
            .from('medical_notes')
            .insert({
              patient_id: patient.id,
              type: noteType,
              title: `${template.title} - ${noteDate.toISOString().split('T')[0]}`,
              content: template.content(`${firstName} ${lastName}`).replace('[AGE]', (now.getFullYear() - year).toString()).replace('[GENDER]', gender.toLowerCase()).replace('[MRN]', mrn).replace('[DOB]', dob),
              created_at: noteDate.toISOString(),
              updated_at: noteDate.toISOString()
            });
            
          if (noteError) {
            console.error("Error creating note:", noteError);
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Created ${patientCount} patients with ${notesPerPatient} initial notes each.`,
        patients
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error seeding database:", error);
    return new Response(
      JSON.stringify({ success: false, error: String(error) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
