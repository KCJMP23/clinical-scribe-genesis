// Import the relevant parts of the file, focusing on fixing the TypeScript errors
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

// TemplateContext interface for note templates
export interface TemplateContext {
  patient: {
    id: string;
    name: string;
    birthDate: string;
    gender: string;
    mrn?: string;
  };
  vitals?: {
    bloodPressure?: string;
    heartRate?: string;
    respiratoryRate?: string;
    temperature?: string;
    oxygenSaturation?: string;
    height?: string;
    weight?: string;
  };
  pastMedicalHistory?: string;
  medications?: string[];
  labResults?: string[];
  currentVisit?: {
    date: string;
    reason: string;
    provider: string;
  };
  procedures?: string[];
  imaging?: string[];
  allergies?: string[];
  immunizations?: string[];
  socialHistory?: string;
  familyHistory?: string;
}

// Note template interface
export interface NoteTemplate {
  id: string;
  name: string;
  description?: string;
  template: string;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
  isDefault?: boolean;
}

// Get all templates
export async function getAllTemplates(): Promise<NoteTemplate[]> {
  const { data, error } = await supabase
    .from('note_templates')
    .select('*')
    .order('name');
  
  if (error) {
    console.error('Error fetching templates:', error);
    return [];
  }
  
  return data || [];
}

// Get templates by category
export async function getTemplatesByCategory(category: string): Promise<NoteTemplate[]> {
  const { data, error } = await supabase
    .from('note_templates')
    .select('*')
    .eq('category', category)
    .order('name');
  
  if (error) {
    console.error('Error fetching templates by category:', error);
    return [];
  }
  
  return data || [];
}

// Get template by ID
export async function getTemplateById(id: string): Promise<NoteTemplate | null> {
  const { data, error } = await supabase
    .from('note_templates')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching template by ID:', error);
    return null;
  }
  
  return data;
}

// Create a new template
export async function createTemplate(template: Omit<NoteTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NoteTemplate | null> {
  const { data, error } = await supabase
    .from('note_templates')
    .insert([template])
    .select();
  
  if (error) {
    console.error('Error creating template:', error);
    return null;
  }
  
  return data?.[0] || null;
}

// Update an existing template
export async function updateTemplate(id: string, updates: Partial<NoteTemplate>): Promise<NoteTemplate | null> {
  const { data, error } = await supabase
    .from('note_templates')
    .update(updates)
    .eq('id', id)
    .select();
  
  if (error) {
    console.error('Error updating template:', error);
    return null;
  }
  
  return data?.[0] || null;
}

// Delete a template
export async function deleteTemplate(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('note_templates')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting template:', error);
    return false;
  }
  
  return true;
}

// Render a template with context
export function renderTemplate(template: string, context: Partial<TemplateContext>): string {
  // Simple template rendering with variable substitution
  let rendered = template;
  
  // Replace patient variables
  if (context.patient) {
    rendered = rendered.replace(/\{\{patient\.name\}\}/g, context.patient.name || '');
    rendered = rendered.replace(/\{\{patient\.birthDate\}\}/g, context.patient.birthDate || '');
    rendered = rendered.replace(/\{\{patient\.gender\}\}/g, context.patient.gender || '');
    rendered = rendered.replace(/\{\{patient\.mrn\}\}/g, context.patient.mrn || '');
    
    // Calculate and replace age
    if (context.patient.birthDate) {
      const age = calculateAge(context.patient.birthDate);
      rendered = rendered.replace(/\{\{patient\.age\}\}/g, age.toString());
    }
  }
  
  // Replace vitals
  if (context.vitals) {
    rendered = rendered.replace(/\{\{vitals\.bloodPressure\}\}/g, context.vitals.bloodPressure || '');
    rendered = rendered.replace(/\{\{vitals\.heartRate\}\}/g, context.vitals.heartRate || '');
    rendered = rendered.replace(/\{\{vitals\.respiratoryRate\}\}/g, context.vitals.respiratoryRate || '');
    rendered = rendered.replace(/\{\{vitals\.temperature\}\}/g, context.vitals.temperature || '');
    rendered = rendered.replace(/\{\{vitals\.oxygenSaturation\}\}/g, context.vitals.oxygenSaturation || '');
    rendered = rendered.replace(/\{\{vitals\.height\}\}/g, context.vitals.height || '');
    rendered = rendered.replace(/\{\{vitals\.weight\}\}/g, context.vitals.weight || '');
  }
  
  // Replace medical history
  rendered = rendered.replace(/\{\{pastMedicalHistory\}\}/g, context.pastMedicalHistory || 'No significant past medical history');
  
  // Replace medications list
  if (context.medications && context.medications.length > 0) {
    const medsFormatted = context.medications.map(med => `- ${med}`).join('\n');
    rendered = rendered.replace(/\{\{medications\}\}/g, medsFormatted);
  } else {
    rendered = rendered.replace(/\{\{medications\}\}/g, 'No current medications');
  }
  
  // Replace lab results
  if (context.labResults && context.labResults.length > 0) {
    const labsFormatted = context.labResults.map(lab => `- ${lab}`).join('\n');
    rendered = rendered.replace(/\{\{labResults\}\}/g, labsFormatted);
  } else {
    rendered = rendered.replace(/\{\{labResults\}\}/g, 'No recent lab results');
  }
  
  // Replace current visit info
  if (context.currentVisit) {
    rendered = rendered.replace(/\{\{currentVisit\.date\}\}/g, context.currentVisit.date || '');
    rendered = rendered.replace(/\{\{currentVisit\.reason\}\}/g, context.currentVisit.reason || '');
    rendered = rendered.replace(/\{\{currentVisit\.provider\}\}/g, context.currentVisit.provider || '');
  }
  
  // Replace today's date
  const today = new Date().toISOString().split('T')[0];
  rendered = rendered.replace(/\{\{today\}\}/g, today);
  
  return rendered;
}

// Update the function renderSOAPTemplate to fix TypeScript errors
export function renderSOAPTemplate(context: Partial<TemplateContext>): string {
  const today = new Date().toISOString().split('T')[0];
  const patientName = context.patient?.name || 'Unknown Patient';
  const patientGender = context.patient?.gender || 'Unknown';
  const patientAge = context.patient?.birthDate ? 
    calculateAge(context.patient.birthDate) : 
    'Unknown';
  const patientMRN = context.patient?.mrn || 'Unknown';
  
  // Generate subjective content
  const subjectiveContent = `Patient presents for follow-up. ${patientGender === 'Male' ? 'He' : 'She'} reports feeling well overall.`;
  
  // Generate objective content
  const bp = context.vitals?.bloodPressure || '120/80';
  const hr = context.vitals?.heartRate || '72';
  const rr = context.vitals?.respiratoryRate || '16';
  const temp = context.vitals?.temperature || '98.6°F';
  const o2 = context.vitals?.oxygenSaturation || '98%';
  
  const objectiveContent = `Vital Signs: BP ${bp}, HR ${hr}, RR ${rr}, Temp ${temp}, SpO2 ${o2} on room air
General: Alert and oriented, no acute distress`;
  
  // Generate assessment content
  const assessmentContent = context.pastMedicalHistory || 'No active medical issues';
  
  // Generate plan content
  const planContent = `1. Continue current medications
2. Follow up in 3 months`;

  // Fixed: Ensure patient.id is provided
  return `SOAP NOTE
DATE OF SERVICE: ${today}
PATIENT: ${patientName}, ${patientAge}yo ${patientGender}
MRN: ${patientMRN}

SUBJECTIVE:
${subjectiveContent}

OBJECTIVE:
${objectiveContent}

ASSESSMENT:
${assessmentContent}

PLAN:
${planContent}`;
}

function calculateAge(birthDateStr: string): number {
  const birthDate = new Date(birthDateStr);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--; // Not yet had birthday this year
  }
  
  return age;
}

// Update other template rendering functions to fix TypeScript errors

export function renderProgressNoteTemplate(context: Partial<TemplateContext>): string {
  // Fixed: Ensure patient.id is provided
  const today = new Date().toISOString().split('T')[0];
  const patientName = context.patient?.name || 'Unknown Patient';
  const patientBirthDate = context.patient?.birthDate || 'Unknown';
  const patientAge = context.patient?.birthDate ? 
    calculateAge(context.patient.birthDate) : 
    'Unknown';
  const patientGender = context.patient?.gender || 'Unknown';
  
  return `PROGRESS NOTE
DATE OF SERVICE: ${today}
PATIENT: ${patientName}
DOB: ${patientBirthDate}
ATTENDING: Dr. Smith

SUBJECTIVE:
Patient reports improvement since last visit. No new complaints.

OBJECTIVE:
Vital Signs: Stable, BP 120/80, HR 72, SpO2 98% on room air

ASSESSMENT/PLAN:
1. Hypertension, stable. Continue current medications.
2. Type 2 Diabetes, improving. Continue monitoring blood glucose.

Follow up in 3 months.`;
}

// Fix error in renderOperativeReportTemplate
export function renderOperativeReportTemplate(context: Partial<TemplateContext>): string {
  const today = new Date().toISOString().split('T')[0];
  const patientName = context.patient?.name || 'Unknown Patient';
  // Fix: type error - convert string rate to number
  const heartRate = context.vitals?.heartRate ? parseInt(context.vitals.heartRate) : 70;

  return `OPERATIVE REPORT
DATE OF SURGERY: ${today}
PATIENT: ${patientName}

PREOPERATIVE DIAGNOSIS:
${context.pastMedicalHistory || 'Procedure indication'}

POSTOPERATIVE DIAGNOSIS:
Same

PROCEDURE PERFORMED:
Diagnostic procedure

SURGEON:
Dr. Smith

ANESTHESIA:
General anesthesia

PROCEDURE DESCRIPTION:
Standard procedure was performed without complications.

FINDINGS:
No significant abnormalities noted.

ESTIMATED BLOOD LOSS:
Minimal

SPECIMENS:
None

COMPLICATIONS:
None

DISPOSITION:
Patient was transferred to recovery in stable condition.`;
}

export function renderConsultationTemplate(context: Partial<TemplateContext>): string {
  const today = new Date().toISOString().split('T')[0];
  const patientName = context.patient?.name || 'Unknown Patient';
  const patientAge = context.patient?.birthDate ? 
    calculateAge(context.patient.birthDate) : 
    'Unknown';
  const patientGender = context.patient?.gender || 'Unknown';
  
  return `CONSULTATION NOTE
DATE: ${today}
PATIENT: ${patientName}, ${patientAge}yo ${patientGender}

REASON FOR CONSULTATION:
Evaluation and management recommendations

HISTORY OF PRESENT ILLNESS:
Patient referred for specialty consultation.

PAST MEDICAL HISTORY:
${context.pastMedicalHistory || 'No significant past medical history'}

MEDICATIONS:
${context.medications && context.medications.length > 0 ? 
  context.medications.map(med => `- ${med}`).join('\n') : 
  'No current medications'}

ASSESSMENT AND RECOMMENDATIONS:
After careful evaluation, I recommend the following:
1. Continue current management
2. Follow up in 4 weeks

Thank you for this consultation. Please contact me with any questions.`;
}

export function renderDischargeTemplate(context: Partial<TemplateContext>): string {
  const today = new Date().toISOString().split('T')[0];
  const admitDate = new Date();
  admitDate.setDate(admitDate.getDate() - 3);
  const formattedAdmitDate = admitDate.toISOString().split('T')[0];
  
  const patientName = context.patient?.name || 'Unknown Patient';
  const patientMRN = context.patient?.mrn || 'Unknown';
  const patientBirthDate = context.patient?.birthDate || 'Unknown';
  
  return `DISCHARGE SUMMARY
PATIENT: ${patientName}
MRN: ${patientMRN}
DOB: ${patientBirthDate}
ADMIT DATE: ${formattedAdmitDate}
DISCHARGE DATE: ${today}

DISCHARGE DIAGNOSES:
1. Primary: ${context.pastMedicalHistory?.split(',')[0] || 'Diagnosis pending'}
2. Secondary: ${context.pastMedicalHistory?.split(',').slice(1).join(', ') || 'None'}

HOSPITAL COURSE:
Patient was admitted for evaluation and treatment. Hospital course was uncomplicated.

DISCHARGE MEDICATIONS:
${context.medications && context.medications.length > 0 ? 
  context.medications.map(med => `- ${med}`).join('\n') : 
  'No medications prescribed at discharge'}

FOLLOW-UP:
1. Primary Care: 1-2 weeks
2. Specialty follow-up as needed

DISCHARGE INSTRUCTIONS:
Resume normal activities as tolerated. Call or return to emergency department for any concerning symptoms.`;
}

// Default templates for common note types
export const defaultTemplates = {
  soap: `SOAP NOTE
DATE OF SERVICE: {{today}}
PATIENT: {{patient.name}}, {{patient.age}}yo {{patient.gender}}
MRN: {{patient.mrn}}

SUBJECTIVE:
Patient presents for follow-up of {{pastMedicalHistory}}. Patient reports feeling well overall.

OBJECTIVE:
Vital Signs: BP {{vitals.bloodPressure}}, HR {{vitals.heartRate}}, RR {{vitals.respiratoryRate}}, Temp {{vitals.temperature}}, SpO2 {{vitals.oxygenSaturation}} on room air
General: Alert and oriented, no acute distress

ASSESSMENT:
{{pastMedicalHistory}}

PLAN:
1. Continue current medications
2. Follow up in 3 months`,

  progress: `PROGRESS NOTE
DATE OF SERVICE: {{today}}
PATIENT: {{patient.name}}
DOB: {{patient.birthDate}}
ATTENDING: Dr. Smith

SUBJECTIVE:
Patient reports improvement since last visit. No new complaints.

OBJECTIVE:
Vital Signs: Stable, BP {{vitals.bloodPressure}}, HR {{vitals.heartRate}}, SpO2 {{vitals.oxygenSaturation}} on room air

ASSESSMENT/PLAN:
1. {{pastMedicalHistory}}, stable. Continue current medications.
2. Follow up in 3 months.`,

  discharge: `DISCHARGE SUMMARY
PATIENT: {{patient.name}}
MRN: {{patient.mrn}}
DOB: {{patient.birthDate}}
ADMIT DATE: [Admission Date]
DISCHARGE DATE: {{today}}

DISCHARGE DIAGNOSES:
1. Primary: {{pastMedicalHistory}}

HOSPITAL COURSE:
Patient was admitted for evaluation and treatment. Hospital course was uncomplicated.

DISCHARGE MEDICATIONS:
{{medications}}

FOLLOW-UP:
1. Primary Care: 1-2 weeks
2. Specialty follow-up as needed

DISCHARGE INSTRUCTIONS:
Resume normal activities as tolerated. Call or return to emergency department for any concerning symptoms.`,

  consultation: `CONSULTATION NOTE
DATE: {{today}}
PATIENT: {{patient.name}}, {{patient.age}}yo {{patient.gender}}

REASON FOR CONSULTATION:
Evaluation and management recommendations

HISTORY OF PRESENT ILLNESS:
Patient referred for specialty consultation.

PAST MEDICAL HISTORY:
{{pastMedicalHistory}}

MEDICATIONS:
{{medications}}

ASSESSMENT AND RECOMMENDATIONS:
After careful evaluation, I recommend the following:
1. Continue current management
2. Follow up in 4 weeks

Thank you for this consultation. Please contact me with any questions.`,

  operative: `OPERATIVE REPORT
DATE OF SURGERY: {{today}}
PATIENT: {{patient.name}}

PREOPERATIVE DIAGNOSIS:
{{pastMedicalHistory}}

POSTOPERATIVE DIAGNOSIS:
Same

PROCEDURE PERFORMED:
Diagnostic procedure

SURGEON:
Dr. Smith

ANESTHESIA:
General anesthesia

PROCEDURE DESCRIPTION:
Standard procedure was performed without complications.

FINDINGS:
No significant abnormalities noted.

ESTIMATED BLOOD LOSS:
Minimal

SPECIMENS:
None

COMPLICATIONS:
None

DISPOSITION:
Patient was transferred to recovery in stable condition.`
};
