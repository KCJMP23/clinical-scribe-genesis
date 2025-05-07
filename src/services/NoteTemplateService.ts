
import { format } from "date-fns";

export interface TemplateContext {
  patient: {
    id: string;
    name: string;
    birthDate: string;
    gender: string;
  };
  vitals?: {
    bloodPressure?: string;
    heartRate?: string;
    respiratoryRate?: string;
    weight?: string;
    height?: string;
    temperature?: string;
    oxygenSaturation?: string;
  };
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  pastMedicalHistory?: string;
  medications?: string[];
  familyHistory?: string;
  socialHistory?: string;
  reviewOfSystems?: string;
  physicalExam?: string;
  labResults?: string[];
  assessmentAndPlan?: string;
}

export interface NoteTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  defaultContext: Partial<TemplateContext>;
}

// List of predefined templates
export const TEMPLATES: NoteTemplate[] = [
  {
    id: "soap",
    name: "SOAP Note",
    description: "Standard SOAP format for clinical documentation",
    template: `Name: {{patient.name}} | DOB: {{patient.birthDate}} | Date of Visit: {{examDate}}

SUBJECTIVE:
Chief Complaint: "{{chiefComplaint}}"
History of Present Illness: {{historyOfPresentIllness}}

OBJECTIVE:
Vitals: BP: {{vitals.bloodPressure}} | HR: {{vitals.heartRate}} | RR: {{vitals.respiratoryRate}} | Temp: {{vitals.temperature}} | SpO2: {{vitals.oxygenSaturation}}
Weight: {{vitals.weight}} | Height: {{vitals.height}}

Physical Examination:
{{physicalExam}}

ASSESSMENT:
{{assessment}}

PLAN:
{{plan}}`,
    defaultContext: {
      chiefComplaint: "Patient presents with...",
      historyOfPresentIllness: "Patient reports onset of symptoms...",
      vitals: {
        bloodPressure: "120/80",
        heartRate: "72",
        respiratoryRate: "16",
        temperature: "98.6°F",
        oxygenSaturation: "98%",
        weight: "170 lbs",
        height: "5'10\""
      },
      physicalExam: "General: Alert and oriented...",
      assessmentAndPlan: "1. Assessment:\n2. Plan:"
    }
  },
  {
    id: "comprehensive",
    name: "Comprehensive Note",
    description: "Detailed clinical note with all sections",
    template: `Name: {{patient.name}}
Date of Birth: {{patient.birthDate}}
Exam Date: {{examDate}}

SUBJECTIVE:
CHIEF COMPLAINT: "{{chiefComplaint}}"
HISTORY OF PRESENT ILLNESS: {{historyOfPresentIllness}}

PAST MEDICAL HISTORY: {{pastMedicalHistory}}

MEDICATIONS:
{{medications}}

FAMILY HISTORY: {{familyHistory}}

SOCIAL HISTORY: {{socialHistory}}

REVIEW OF SYSTEMS: {{reviewOfSystems}}

OBJECTIVE:
VITAL SIGNS: BP: {{vitals.bloodPressure}} | HR: {{vitals.heartRate}} | RR: {{vitals.respiratoryRate}} | Weight: {{vitals.weight}}

PHYSICAL EXAM: {{physicalExam}}

LABS: 
{{labResults}}

ASSESSMENT AND PLAN: {{assessmentAndPlan}}`,
    defaultContext: {
      chiefComplaint: "Hand pain",
      historyOfPresentIllness: "Patient reports worsening hand pain...",
      pastMedicalHistory: "Type 2 Diabetes, Depression, Osteoarthritis",
      medications: ["Metformin 1000 mg", "Prozac 40 mg", "Meloxicam 15 mg"],
      familyHistory: "Father: Heart condition, Mother: Diabetes",
      socialHistory: "Works as housekeeper, exercises occasionally",
      reviewOfSystems: "Denies other systemic symptoms",
      vitals: {
        bloodPressure: "130/85",
        heartRate: "70",
        respiratoryRate: "15",
        weight: "200 lbs"
      },
      physicalExam: "Mild swelling in hands, normal heart sounds",
      labResults: ["HbA1c: 7.1", "ESR/CRP: Elevated"],
      assessmentAndPlan: "Osteoarthritis suspected, prescribe Voltaren gel, PT referral"
    }
  },
  {
    id: "progress",
    name: "Progress Note",
    description: "Brief follow-up progress note",
    template: `PROGRESS NOTE
Patient: {{patient.name}}
DOB: {{patient.birthDate}}
Date: {{examDate}}

SUBJECTIVE: 
{{chiefComplaint}}
{{historyOfPresentIllness}}

OBJECTIVE:
Vitals: {{vitals.bloodPressure}} | {{vitals.heartRate}} | {{vitals.weight}}
Exam: {{physicalExam}}

ASSESSMENT:
{{assessment}}

PLAN:
{{plan}}`,
    defaultContext: {
      chiefComplaint: "Follow-up visit",
      historyOfPresentIllness: "Patient reports improvement since last visit...",
      vitals: {
        bloodPressure: "118/78",
        heartRate: "68",
        weight: "195 lbs"
      },
      physicalExam: "Decreased swelling, improved range of motion",
      assessmentAndPlan: "Improving. Continue current treatment plan."
    }
  },
  {
    id: "hp",
    name: "History & Physical",
    description: "Comprehensive History and Physical assessment",
    template: `HISTORY AND PHYSICAL
Patient Name: {{patient.name}}
Date of Birth: {{patient.birthDate}}
Date of Admission: {{examDate}}

CHIEF COMPLAINT: {{chiefComplaint}}

HISTORY OF PRESENT ILLNESS: 
{{historyOfPresentIllness}}

PAST MEDICAL HISTORY:
{{pastMedicalHistory}}

MEDICATIONS:
{{medications}}

ALLERGIES:
{{allergies}}

FAMILY HISTORY:
{{familyHistory}}

SOCIAL HISTORY:
{{socialHistory}}

REVIEW OF SYSTEMS:
{{reviewOfSystems}}

PHYSICAL EXAMINATION:
Vitals: BP {{vitals.bloodPressure}}, HR {{vitals.heartRate}}, RR {{vitals.respiratoryRate}}, T {{vitals.temperature}}, O2 Sat {{vitals.oxygenSaturation}}
General: {{general}}
HEENT: {{heent}}
Cardiovascular: {{cardiovascular}}
Respiratory: {{respiratory}}
Gastrointestinal: {{gastrointestinal}}
Genitourinary: {{genitourinary}}
Musculoskeletal: {{musculoskeletal}}
Neurological: {{neurological}}
Skin: {{skin}}

DIAGNOSTIC STUDIES:
{{diagnosticStudies}}

ASSESSMENT:
{{assessment}}

PLAN:
{{plan}}`,
    defaultContext: {
      chiefComplaint: "Shortness of breath",
      historyOfPresentIllness: "Patient presents with progressive dyspnea...",
      pastMedicalHistory: "COPD, Hypertension, Type 2 Diabetes",
      medications: ["Albuterol", "Lisinopril", "Metformin"],
      allergies: "Penicillin (hives)",
      familyHistory: "Father: MI at 60, Mother: Breast cancer",
      socialHistory: "20 pack-year smoking history, quit 5 years ago",
      reviewOfSystems: "Positive for dyspnea, cough. Negative for fever, chest pain.",
      vitals: {
        bloodPressure: "142/88",
        heartRate: "88",
        respiratoryRate: "22",
        temperature: "98.8°F",
        oxygenSaturation: "94% on RA"
      },
      general: "Alert, mild respiratory distress",
      heent: "Normocephalic, atraumatic",
      cardiovascular: "RRR without murmurs",
      respiratory: "Diminished breath sounds, scattered wheezing",
      gastrointestinal: "Soft, non-tender, non-distended",
      genitourinary: "Deferred",
      musculoskeletal: "Normal ROM, no edema",
      neurological: "Alert and oriented x3, CN II-XII intact",
      skin: "No rashes or lesions",
      diagnosticStudies: "CXR: Hyperinflation\nABG: pH 7.38, pCO2 48, pO2 85",
      assessment: "COPD exacerbation",
      plan: "1. Increase albuterol\n2. Start prednisone taper\n3. Add azithromycin"
    }
  }
];

/**
 * Render a template with the provided context
 */
export const renderTemplate = (templateString: string, context: Partial<TemplateContext>): string => {
  // Add current date as exam date if not provided
  const examDate = format(new Date(), 'MM/dd/yyyy');
  
  // Replace template variables with values from context
  let rendered = templateString.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const keys = path.trim().split('.');
    let value: any = { ...context, examDate };
    
    for (const key of keys) {
      if (value && value[key] !== undefined) {
        value = value[key];
      } else {
        return match; // Keep the placeholder if value not found
      }
    }
    
    // Handle array values (like medications or lab results)
    if (Array.isArray(value)) {
      return value.join('\n');
    }
    
    return value !== null && value !== undefined ? value.toString() : match;
  });
  
  return rendered;
};

/**
 * Generate a note based on a template ID and context
 */
export const generateNote = (templateId: string, context: Partial<TemplateContext>): string => {
  const template = TEMPLATES.find(t => t.id === templateId);
  
  if (!template) {
    throw new Error(`Template with ID "${templateId}" not found`);
  }
  
  // Merge default context with provided context
  const mergedContext = {
    ...template.defaultContext,
    ...context
  };
  
  return renderTemplate(template.template, mergedContext);
};

/**
 * Get all available templates
 */
export const getTemplates = (): NoteTemplate[] => {
  return TEMPLATES;
};

/**
 * Get a template by ID
 */
export const getTemplateById = (id: string): NoteTemplate | undefined => {
  return TEMPLATES.find(t => t.id === id);
};
