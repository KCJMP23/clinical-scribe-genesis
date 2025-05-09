
import { format } from "date-fns";

export interface TemplateContext {
  // Patient data
  patient: {
    id: string;
    name: string;
    birthDate: string;
    gender: string;
    mrn?: string;
  };
  age?: number;
  // Vital signs
  vitals?: {
    bloodPressure?: string;
    heartRate?: string;
    respiratoryRate?: string;
    weight?: string;
    height?: string;
    temperature?: string;
    oxygenSaturation?: string;
  };
  // Clinical data
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  pastMedicalHistory?: string;
  pastSurgicalHistory?: string;
  medications?: string[];
  allergies?: string;
  familyHistory?: string;
  socialHistory?: string;
  reviewOfSystems?: string;
  physicalExam?: string;
  labResults?: string[];
  assessmentAndPlan?: string;
  // Hospital-specific
  admissionDate?: string;
  dischargeDate?: string;
  hospitalDay?: string;
  attendingPhysician?: string;
  overnightEvents?: string;
  io?: string;
  imaging?: string;
  subjective?: string;
  // Physical exam components
  general?: string;
  heent?: string;
  cardiovascular?: string; 
  respiratory?: string;
  gastrointestinal?: string;
  genitourinary?: string;
  musculoskeletal?: string;
  neurological?: string;
  skin?: string;
  // Procedures and findings
  principalDiagnosis?: string;
  secondaryDiagnoses?: string;
  consults?: string;
  procedures?: string;
  hospitalCourse?: string;
  dischargeExam?: string;
  dischargeLabs?: string;
  dischargeMedications?: string;
  followUp?: string;
  dischargeInstructions?: string;
  assessment?: string;
  plan?: string;
  // Radiology specific
  examType?: string;
  clinicalHistory?: string;
  technique?: string;
  comparison?: string;
  findings?: string;
  impression?: string;
  recommendations?: string;
  radiologist?: string;
  readDateTime?: string;
  // Echocardiogram specific
  indication?: string;
  sonographer?: string;
  interpreter?: string;
  quality?: string;
  lvedd?: string;
  lvesd?: string;
  ivs?: string;
  pw?: string;
  ef?: string;
  wallMotion?: string;
  la?: string;
  lavi?: string;
  tapse?: string;
  rvs?: string;
  rvsp?: string;
  aoRoot?: string;
  aoAsc?: string;
  description?: string;
  mitral?: string;
  aortic?: string;
  tricuspid?: string;
  pulmonic?: string;
  pericardium?: string;
  conclusion?: string;
  // Narrative note
  narrativeContent?: string;
  // Length of stay
  lengthOfStay?: string;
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
CC: "{{chiefComplaint}}"
HPI: {{historyOfPresentIllness}}
Meds: {{medications}}
Allergies: {{allergies}}
PMH: {{pastMedicalHistory}}

OBJECTIVE:
VS: BP {{vitals.bloodPressure}} | HR {{vitals.heartRate}} | RR {{vitals.respiratoryRate}} | T {{vitals.temperature}} | SpO2 {{vitals.oxygenSaturation}}
Wt: {{vitals.weight}} | Ht: {{vitals.height}}

PE:
Gen: {{general}}
HEENT: {{heent}}
CV: {{cardiovascular}}
Resp: {{respiratory}}
Abd: {{gastrointestinal}}
Ext: {{musculoskeletal}}
Neuro: {{neurological}}

ASSESSMENT:
{{assessment}}

PLAN:
{{plan}}`,
    defaultContext: {
      chiefComplaint: "SOB x3d",
      historyOfPresentIllness: "Pt c/o progressive DOE, worse w/ exertion. Denies CP, palps. Using rescue inhaler q4h w/ minimal relief.",
      pastMedicalHistory: "HTN, T2DM, Asthma, GERD",
      allergies: "NKDA",
      medications: ["Metformin 1000mg BID", "Lisinopril 20mg daily", "Advair 250/50 BID", "Albuterol prn"],
      vitals: {
        bloodPressure: "142/88",
        heartRate: "92",
        respiratoryRate: "20",
        temperature: "98.6°F",
        oxygenSaturation: "94% RA",
        weight: "82 kg",
        height: "175 cm"
      },
      general: "A&Ox3, mild resp distress",
      heent: "NCAT, PERRL, EOMI, MMM, OP clear",
      cardiovascular: "RRR, nl S1S2, no m/r/g",
      respiratory: "↓BS bilat bases, scattered wheezes, no rales/rhonchi",
      gastrointestinal: "Soft, NT/ND, +BS, no HSM",
      musculoskeletal: "No c/c/e, pulses 2+ throughout",
      neurological: "CN II-XII intact, strength 5/5 all extr",
      assessment: "1. Asthma exacerbation - likely triggered by recent URI\n2. HTN - elevated today, likely due to respiratory distress\n3. T2DM - stable",
      plan: "1. Increase Advair to 500/50 BID x2wks\n2. Prednisone taper 40mg x3d, 30mg x3d, 20mg x3d, 10mg x3d\n3. Azithromycin 500mg x1, then 250mg daily x4d\n4. Continue home meds\n5. F/u 1 wk, sooner PRN worsening symptoms"
    }
  },
  {
    id: "comprehensive",
    name: "Comprehensive Note",
    description: "Detailed clinical note with all sections",
    template: `Name: {{patient.name}}
DOB: {{patient.birthDate}}
Date: {{examDate}}

SUBJECTIVE:
CC: "{{chiefComplaint}}"
HPI: {{historyOfPresentIllness}}

PMH: {{pastMedicalHistory}}

MEDS:
{{medications}}

ALL: {{allergies}}

FHx: {{familyHistory}}

SHx: {{socialHistory}}

ROS: {{reviewOfSystems}}

OBJECTIVE:
VS: BP {{vitals.bloodPressure}} | HR {{vitals.heartRate}} | RR {{vitals.respiratoryRate}} | T {{vitals.temperature}} | SpO2 {{vitals.oxygenSaturation}}
Wt: {{vitals.weight}} | Ht: {{vitals.height}}

PE:
GEN: {{general}}
HEENT: {{heent}}
CV: {{cardiovascular}}
RESP: {{respiratory}}
ABD: {{gastrointestinal}}
GU: {{genitourinary}}
MSK: {{musculoskeletal}}
NEURO: {{neurological}}
SKIN: {{skin}}

LABS/STUDIES: 
{{labResults}}

A/P:
{{assessmentAndPlan}}`,
    defaultContext: {
      chiefComplaint: "Hand pain x3mo",
      historyOfPresentIllness: "58F w/ progressively worsening b/l hand pain x3mo. Pain worse in AM w/ stiffness ~1hr. Pt reports swelling of MCPs & PIPs. Pain 6/10, responds partially to ibuprofen 600mg TID. No trauma, recent illness, or new meds.",
      pastMedicalHistory: "T2DM (A1c 7.2, 2mo ago), Depression, HTN",
      medications: ["Metformin 1000mg BID", "Sertraline 50mg daily", "Lisinopril 10mg daily", "Ibuprofen 600mg TID prn pain"],
      allergies: "PCN (hives), Sulfa (rash)",
      familyHistory: "Father: MI @62, Mother: T2DM, RA",
      socialHistory: "Married, 2 adult children. Works as secretary. 30pk-yr smoking hx, quit 5yrs ago. Occ ETOH (1-2 glasses wine/wk). Denies illicit drugs.",
      reviewOfSystems: "Constitutional: Denies fever, chills, night sweats, unintended weight Δ\nMSK: As above. Also reports mild knee pain b/l\nSkin: Denies rashes\nNeuro: Denies numbness/tingling\nPsych: Mood stable on current med\nRest of ROS negative",
      vitals: {
        bloodPressure: "138/84",
        heartRate: "76",
        respiratoryRate: "16",
        temperature: "98.2°F",
        oxygenSaturation: "99% RA",
        weight: "78 kg",
        height: "165 cm"
      },
      general: "Well-appearing female in NAD",
      heent: "Normocephalic, PERRL, EOMI, TMs nl, oropharynx clear",
      cardiovascular: "RRR, normal S1/S2, no m/r/g",
      respiratory: "CTAB, no w/r/r",
      gastrointestinal: "Soft, NT/ND, nl BS, no HSM",
      genitourinary: "Deferred",
      musculoskeletal: "B/l hands w/ swelling & tenderness of MCPs, PIPs. Mild ulnar deviation seen. Full ROM of shoulders, elbows, knees. No knee effusion.",
      neurological: "A&O x3, CN II-XII intact, strength 5/5 except grip 4/5 b/l, sensation intact",
      skin: "No rashes or lesions. Mild synovial thickening b/l hands.",
      labResults: ["CBC: WNL", "CMP: WNL", "ESR: 42 (↑)", "CRP: 3.2 (↑)", "RF: Positive (68)", "anti-CCP: Pending"],
      assessmentAndPlan: "1. Inflammatory polyarthritis, suspect RA given h/o morning stiffness, symmetric involvement, + RF, ↑ inflammatory markers, & family hx\n- Order anti-CCP, ANA, X-rays hands/wrists\n- Start naproxen 500mg BID w/ food + PPI\n- Refer rheumatology (expedited)\n- Pt education re: disease course & treatment options\n\n2. T2DM - stable\n- Continue current meds\n- Home glucose monitoring review: readings WNL\n\n3. HTN - slightly elevated today\n- Continue lisinopril\n- Monitor BP at home\n- F/u 2 weeks"
    }
  },
  {
    id: "progress",
    name: "Progress Note",
    description: "Brief inpatient progress note",
    template: `DAILY PROGRESS NOTE 
Pt: {{patient.name}}
DOB: {{patient.birthDate}}
Date: {{examDate}}
Day #: {{hospitalDay}}

Overnight events: {{overnightEvents}}

Subjective: {{subjective}}

Objective:
VS: {{vitals.bloodPressure}} | {{vitals.heartRate}} | {{vitals.respiratoryRate}} | {{vitals.temperature}} | {{vitals.oxygenSaturation}}
I/O: {{io}}
PE: {{physicalExam}}

Labs:
{{labResults}}

Imaging/Studies:
{{imaging}}

Meds:
{{medications}}

A/P:
{{assessmentAndPlan}}`,
    defaultContext: {
      hospitalDay: "3",
      overnightEvents: "Pt c/o insomnia, given trazodone 50mg x1. No acute events overnight.",
      subjective: "Pt states \"breathing better today.\" Still w/ mild SOB w/ exertion. Pain well controlled.",
      vitals: {
        bloodPressure: "132/76",
        heartRate: "84",
        respiratoryRate: "18",
        temperature: "98.4°F",
        oxygenSaturation: "95% 2L NC"
      },
      io: "In: 1750 | Out: 1430 | +320",
      physicalExam: "GEN: A&Ox3, NAD\nLUNGS: Improved air entry, scattered rhonchi, ↓ crackles@bases\nCV: RRR, nl S1S2, no m/r/g\nABD: Soft, NT/ND, +BS\nEXT: Trace edema b/l ankles",
      labResults: ["WBC: 9.2 (↓ from 12.5)", "Hgb: 11.3", "BMP: Na 138, K 3.9, Cl 101, CO2 24, BUN 18, Cr 0.9", "BNP: 450 (↓ from 850)"],
      imaging: "CXR (yesterday): Improved pulmonary edema, small bilateral effusions",
      medications: ["Lasix 40mg IV BID", "Lisinopril 20mg daily", "Metoprolol 25mg BID", "Ceftriaxone 1g IV daily (day 3/5)", "Azithromycin 500mg IV daily (day 3/5)", "Duoneb q4h prn"],
      assessmentAndPlan: "1. Acute on chronic HF exacerbation - improved\n- Continue diuresis, goal -1L/day\n- ↓ O2 requirement, weaning to RA\n- Continue current med regimen\n\n2. CAP - improving\n- Continue abx course x5 days total\n- Incentive spirometry q1h while awake\n\n3. Discharge planning\n- Anticipate d/c in 2 days if continued improvement\n- Will need home O2 evaluation prior to d/c\n- Case mgmt consulted for home health"
    }
  },
  {
    id: "hp",
    name: "History & Physical",
    description: "Comprehensive History and Physical assessment",
    template: `HISTORY AND PHYSICAL
Patient: {{patient.name}}
DOB: {{patient.birthDate}}
MRN: {{patient.mrn}}
Adm Date: {{examDate}}
Att Phys: {{attendingPhysician}}

CC: {{chiefComplaint}}

HPI: {{historyOfPresentIllness}}

PMH:
{{pastMedicalHistory}}

PSH:
{{pastSurgicalHistory}}

MEDS:
{{medications}}

ALL:
{{allergies}}

FHx:
{{familyHistory}}

SHx:
{{socialHistory}}

ROS:
{{reviewOfSystems}}

PHYSICAL EXAMINATION:
VS: T {{vitals.temperature}}, BP {{vitals.bloodPressure}}, HR {{vitals.heartRate}}, RR {{vitals.respiratoryRate}}, SpO2 {{vitals.oxygenSaturation}}
Ht {{vitals.height}}, Wt {{vitals.weight}}

GEN: {{general}}
HEENT: {{heent}}
CV: {{cardiovascular}}
RESP: {{respiratory}}
ABD: {{gastrointestinal}}
GU: {{genitourinary}}
MSK: {{musculoskeletal}}
NEURO: {{neurological}}
SKIN: {{skin}}

LABS/DIAGNOSTICS:
{{labResults}}

ASSESSMENT:
{{assessment}}

PLAN:
{{plan}}`,
    defaultContext: {
      patient: {
        name: "James Wilson",
        birthDate: "1950-03-15",
        gender: "Male",
        mrn: "MR6294371"
      },
      chiefComplaint: "SOB, cough x5d",
      historyOfPresentIllness: "74M w/ h/o COPD (GOLD III), HTN, CAD s/p CABG (2016) p/w progressive DOE & productive cough x5d. Initially c/o clear sputum that became yellow-green x2d. Associated fever (Tmax 101.3F), chills, fatigue. No CP, orthopnea, LE edema, syncope. Ran out of ProAir 2wks ago, has been using neighbor's albuterol. O/P tried azithro 3d ago w/o improvement. In ED, SpO2 88% RA → 93% 2L NC. CXR w/ RLL infiltrate. Given ceftriaxone, azithro, duonebs, 40mg IV lasix, admitted for COPD exac + likely PNA.",
      pastMedicalHistory: "COPD (GOLD III, last exac 6mo ago)\nHTN\nCAD s/p CABG (2016)\nT2DM\nGERD\nBPH\n20pk-yr smoking hx (quit 2018)",
      pastSurgicalHistory: "CABG (2016)\nAppendectomy (1982)\nR knee arthroscopy (2009)",
      medications: ["Spiriva 18mcg daily", "Advair 250/50 BID", "ProAir HFA 2 puffs q4h prn", "Lisinopril 20mg daily", "Metoprolol XL 50mg daily", "ASA 81mg daily", "Atorvastatin 40mg qhs", "Metformin 1000mg BID", "Omeprazole 20mg daily", "Tamsulosin 0.4mg qhs"],
      allergies: "PCN (hives), Sulfa (rash)",
      attendingPhysician: "Dr. A. Smith",
      familyHistory: "Father: MI @60, deceased @72 (stroke)\nMother: T2DM, HTN, deceased @80 (cancer)\nBrother: CAD",
      socialHistory: "Retired factory worker. Widowed, lives alone in single-story home. Former smoker (20pk-yr, quit 2018). Rare ETOH, denies illicit drugs. Independent in ADLs. Son lives nearby, checks on pt weekly.",
      reviewOfSystems: "Constitutional: Pos fever, chills, fatigue. Neg weight loss.\nRespiratory: Pos SOB, cough, sputum. Neg hemoptysis.\nCardiac: Neg CP, palpitations, orthopnea, PND, LE edema.\nGI: Neg N/V/D, abdominal pain.\nGU: Pos nocturia x2. Neg dysuria, hematuria.\nNeuro: Neg HA, dizziness, sensory changes.\nPsych: Neg depression, anxiety.\nOthers: Neg sore throat, ear pain, joint pain.",
      vitals: {
        bloodPressure: "158/92",
        heartRate: "96",
        respiratoryRate: "22",
        temperature: "100.4°F",
        oxygenSaturation: "93% 2L NC",
        weight: "84 kg",
        height: "178 cm"
      },
      general: "Elderly male in mild respiratory distress, speaking in short sentences",
      heent: "NC/AT, PERRL, EOMI, MMM, OP clear w/o erythema or exudate",
      cardiovascular: "Tachycardic, RRR, normal S1/S2, no m/r/g, no JVD, no carotid bruits",
      respiratory: "↑ work of breathing, accessory muscle use, scattered rhonchi throughout, coarse crackles RLL, prolonged expiratory phase, no wheezes",
      gastrointestinal: "Soft, NT/ND, normal BS, no HSM, no CVA tenderness",
      genitourinary: "Deferred",
      musculoskeletal: "No c/c/e, FROM in all extremities",
      neurological: "A&O x3, CN II-XII intact, strength 5/5 throughout, sensation intact, no focal deficits",
      skin: "Warm, dry, no rashes or lesions. Old well-healed sternotomy scar.",
      labResults: ["WBC: 14.2 (↑), Hgb: 13.6, Plt: 245\nBMP: Na 138, K 3.7, Cl 104, CO2 28, BUN 24, Cr 1.1, Glu 162\nCBC: Neutrophils 82% (↑)\nABG: pH 7.36, pCO2 48, pO2 62, HCO3 28\nCXR: RLL infiltrate, hyperinflation, flattened diaphragms\nECG: NSR, old IWMI changes, no acute ischemic changes\nProcalcitonin: 0.8 (↑)"],
      assessment: "1. Acute COPD exacerbation\n2. Community-acquired pneumonia (RLL)\n3. Acute on chronic hypoxemic respiratory failure\n4. HTN - elevated today\n5. T2DM\n6. CAD - stable",
      plan: "1. COPD/PNA:\n- O2 to maintain SpO2 >90%\n- Ceftriaxone 1g IV q24h + Azithromycin 500mg IV daily\n- Methylprednisolone 40mg IV q8h x48h, then reassess\n- Duonebs q4h + Spiriva daily\n- Incentive spirometry q1h while awake\n- Monitor sputum production/character\n\n2. Respiratory failure:\n- Serial ABGs\n- Consider BIPAP if worsening\n- Pulmonology consult\n\n3. HTN:\n- Continue home meds\n- Hold if SBP <100 or symptomatic\n\n4. T2DM:\n- BG q6h, correctional insulin\n- Continue metformin\n\n5. DVT prophylaxis\n\n6. Ambulate with assistance\n\n7. Anticipate 5-7 day admission"
    }
  },
  {
    id: "discharge-summary",
    name: "Discharge Summary",
    description: "Hospital discharge summary",
    template: `DISCHARGE SUMMARY

Patient Name: {{patient.name}}
MRN: {{patient.mrn}}
DOB: {{patient.birthDate}}
Admission Date: {{admissionDate}}
Discharge Date: {{dischargeDate}}
LOS: {{lengthOfStay}} days

Attending Physician: {{attendingPhysician}}

DIAGNOSES:
Principal: {{principalDiagnosis}}
Secondary:
{{secondaryDiagnoses}}

CONSULTS:
{{consults}}

PROCEDURES:
{{procedures}}

BRIEF HOSPITAL COURSE:
{{hospitalCourse}}

DISCHARGE VITALS:
VS: T {{vitals.temperature}}, BP {{vitals.bloodPressure}}, HR {{vitals.heartRate}}, RR {{vitals.respiratoryRate}}, SpO2 {{vitals.oxygenSaturation}}

DISCHARGE PHYSICAL EXAM:
{{dischargeExam}}

DISCHARGE LABS:
{{dischargeLabs}}

DISCHARGE MEDICATIONS:
{{dischargeMedications}}

FOLLOW-UP:
{{followUp}}

DISCHARGE INSTRUCTIONS:
{{dischargeInstructions}}`,
    defaultContext: {
      patient: {
        name: "James Wilson",
        birthDate: "1950-03-15",
        gender: "Male",
        mrn: "MR7386294"
      },
      admissionDate: "05/01/2025",
      dischargeDate: "05/06/2025",
      lengthOfStay: "5",
      attendingPhysician: "Dr. R. Johnson",
      principalDiagnosis: "Acute COPD exacerbation with RLL pneumonia",
      secondaryDiagnoses: "1. Acute on chronic hypoxemic respiratory failure\n2. HTN\n3. T2DM\n4. CAD s/p CABG (2016)\n5. GERD\n6. BPH",
      consults: "Pulmonology (Dr. Adams) - 05/02/2025\nInfectious Disease (Dr. Lee) - 05/03/2025",
      procedures: "None",
      hospitalCourse: "74yo M w/ COPD GOLD III admitted w/ acute exacerbation + RLL PNA. Initial SpO2 88% RA → 2L NC. Treated w/ IV steroids (methylprednisolone 40mg IV q8h x48h → prednisone taper), bronchodilators (duonebs q4h → q6h), and antibiotics (ceftriaxone 1g IV daily + azithro 500mg IV daily). Sputum cx grew H. influenzae, sens to ceftriaxone. Blood cx neg. Initial elevated WBC 14.2 → 8.6 on DOD. O2 requirements improved to SpO2 94% RA by DOD. Completed 5d IV abx course. Discharged on oral ABX to complete 7d total. Pulm recommended adding LABA/ICS/LAMA (started Trelegy). Pt received vaccines (PPSV23, influenza) during admission.",
      vitals: {
        bloodPressure: "128/76",
        heartRate: "72",
        respiratoryRate: "16",
        temperature: "97.8°F",
        oxygenSaturation: "94% RA"
      },
      dischargeExam: "GEN: A&O x3, NAD\nLUNGS: Good air entry, scattered rhonchi, sig improved from admission\nCV: RRR, normal S1S2, no m/r/g\nABD: Soft, NT/ND, normal BS\nEXT: No edema",
      dischargeLabs: "WBC: 8.6 (improved from 14.2)\nHgb: 12.8\nBMP: WNL\nProc: <0.5 (normalized)",
      dischargeMedications: "NEW:\n1. Trelegy Ellipta 100/62.5/25 mcg 1 inhalation daily\n2. Amoxicillin-clavulanate 875-125mg PO BID x2 more days\n3. Prednisone 40mg PO daily x3d, then 20mg daily x3d, then 10mg daily x3d, then stop\n\nCONTINUED:\n1. Lisinopril 20mg daily\n2. Metoprolol XL 50mg daily\n3. ASA 81mg daily\n4. Atorvastatin 40mg qhs\n5. Metformin 1000mg BID\n6. Omeprazole 20mg daily\n7. Tamsulosin 0.4mg qhs\n\nDISCONTINUED:\n1. Spiriva\n2. Advair",
      followUp: "1. PCP: Dr. Smith in 1-2 weeks\n2. Pulmonology: Dr. Adams in 3-4 weeks\n\nPlease bring this summary to your follow-up appointments.",
      dischargeInstructions: "1. Take all medications as prescribed\n2. Continue incentive spirometry exercises 10x q2h while awake\n3. Call your doctor if you notice:\n   - Increased shortness of breath\n   - Fever > 100.5°F\n   - Worsening cough or change in sputum color\n   - Chest pain or palpitations\n4. Smoking cessation - resources provided\n5. Complete antibiotic course\n6. Home O2 not required at this time\n7. Diet: Low sodium, diabetic diet\n8. Activity: As tolerated, gradually increase daily activity"
    }
  },
  {
    id: "radiology",
    name: "Radiology Report",
    description: "Standard Radiology report format",
    template: `RADIOLOGY REPORT

EXAM: {{examType}}
DATE: {{examDate}}

CLINICAL HISTORY: {{clinicalHistory}}

TECHNIQUE: {{technique}}

COMPARISON: {{comparison}}

FINDINGS:
{{findings}}

IMPRESSION:
{{impression}}

RECOMMENDATIONS:
{{recommendations}}

Radiologist: {{radiologist}}
Read Date/Time: {{readDateTime}}`,
    defaultContext: {
      examType: "CT Chest with IV Contrast",
      clinicalHistory: "62yo M w/ h/o smoking, hemoptysis. R/O malignancy.",
      technique: "Non-ionic contrast (100 mL Omnipaque 350) was administered IV. Contiguous axial images were obtained through the chest with 1.25 mm collimation. Coronal and sagittal reformations were created.",
      comparison: "CXR from 2wks ago that showed RUL nodule",
      findings: "LUNGS: There is a 2.8 x 3.1 cm spiculated mass in the right upper lobe (series 2, image 42). No additional pulmonary nodules. No pneumothorax. Small bilateral pleural effusions, R>L.\n\nMEDIASTINUM: Multiple enlarged hilar and mediastinal lymph nodes, largest measuring 1.8 cm in short axis (precarinal, series 2, image 56). No pericardial effusion.\n\nPLEURA: Small right pleural effusion without pleural masses or thickening.\n\nVASCULAR: Normal caliber pulmonary arteries without filling defects. Normal caliber ascending and descending thoracic aorta.\n\nBONES: No evidence of osseous metastatic disease. Degenerative changes of the thoracic spine.",
      impression: "1. 2.8 x 3.1 cm spiculated RUL mass concerning for primary lung malignancy (T1c)\n2. Multiple enlarged hilar and mediastinal lymph nodes suspicious for nodal metastases (N2)\n3. Small bilateral pleural effusions, R>L\n4. No evidence of distant metastasis in the visualized structures",
      recommendations: "1. PET/CT scan for staging\n2. Consider CT-guided or bronchoscopic biopsy\n3. Pulmonary and oncology consultations recommended",
      radiologist: "Jane Smith, MD",
      readDateTime: "05/08/2025, 14:32"
    }
  },
  {
    id: "echo",
    name: "Echocardiogram Report",
    description: "Cardiac echo report with standard measurements",
    template: `ECHOCARDIOGRAM REPORT

PATIENT: {{patient.name}}
DOB: {{patient.birthDate}}
DATE: {{examDate}}
INDICATION: {{indication}}
SONOGRAPHER: {{sonographer}}
INTERPRETING PHYSICIAN: {{interpreter}}

TECHNICAL QUALITY: {{quality}}

MEASUREMENTS:
LV dimensions:
- LVEDD: {{lvedd}} cm (N: 3.5-5.6)
- LVESD: {{lvesd}} cm (N: 2.3-3.8)
- IVS: {{ivs}} cm (N: 0.6-1.0)
- PW: {{pw}} cm (N: 0.6-1.0)

LV systolic function:
- EF: {{ef}}% (N: ≥55%)
- Regional wall motion: {{wallMotion}}

LA dimension:
- LA diameter: {{la}} cm (N: 2.7-3.8)
- LA volume index: {{lavi}} mL/m² (N: ≤34)

RV function:
- TAPSE: {{tapse}} cm (N: ≥1.7)
- RV S': {{rvs}} cm/s (N: ≥9.5)
- RVSP: {{rvsp}} mmHg (N: ≤35)

Aorta:
- Aortic root: {{aoRoot}} cm (N: 2.0-3.7)
- Ascending aorta: {{aoAsc}} cm (N: ≤3.7)

DESCRIPTION:
{{description}}

VALVES:
Mitral valve: {{mitral}}
Aortic valve: {{aortic}}
Tricuspid valve: {{tricuspid}}
Pulmonic valve: {{pulmonic}}

PERICARDIUM:
{{pericardium}}

CONCLUSION:
{{conclusion}}`,
    defaultContext: {
      indication: "Dyspnea on exertion, h/o HTN",
      sonographer: "T. Reynolds, RDCS",
      interpreter: "A. Cardoso, MD",
      quality: "Good technical quality study",
      lvedd: "4.9",
      lvesd: "3.2",
      ivs: "1.2",
      pw: "1.1",
      ef: "55",
      wallMotion: "Normal, no regional wall motion abnormalities",
      la: "4.2",
      lavi: "42",
      tapse: "2.1",
      rvs: "12",
      rvsp: "32",
      aoRoot: "3.4",
      aoAsc: "3.6",
      description: "The left ventricle is normal in size with mild concentric LVH. LV systolic function is preserved with LVEF est at 55%. No regional wall motion abnormalities. The left atrium is mildly dilated. The right ventricle is normal in size with preserved systolic function. The right atrium is normal in size.",
      mitral: "Mild MR, mild MVP. No MS. E/A ratio 0.8, e' septal 6 cm/s, e' lateral 8 cm/s, E/e' avg 12 (consistent with grade I diastolic dysfunction)",
      aortic: "Mild calcification of leaflets with good opening. Mild AR, no AS. AV peak vel 1.4 m/s, mean gradient 4 mmHg",
      tricuspid: "Trace TR. No TS.",
      pulmonic: "Normal appearing pulmonic valve with trivial PR",
      pericardium: "No pericardial effusion",
      conclusion: "1. Preserved LV systolic function, EF 55%\n2. Mild concentric LVH, likely due to long-standing HTN\n3. Grade I LV diastolic dysfunction\n4. Mild LA enlargement\n5. Mild MR\n6. Mild AR\n7. No significant valvular stenosis\n8. No wall motion abnormalities\n9. No pericardial effusion"
    }
  },
  {
    id: "narrative",
    name: "Narrative Note",
    description: "Flowing narrative clinical documentation",
    template: `CLINICAL NOTE

Patient: {{patient.name}} ({{patient.gender}}, {{age}}y)
DOB: {{patient.birthDate}}
Date: {{examDate}}

{{narrativeContent}}`,
    defaultContext: {
      age: "68",
      narrativeContent: "Mr. Johnson presents today for f/u of CHF, last seen 3mo ago. Pt missed his lasix for 3d last week as he \"ran out and couldn't get to the pharmacy.\" Now c/o worsening SOB x5d, especially when climbing stairs to his bedroom. Was able to sleep with 2 pillows until last night when he needed to use recliner. Denies CP, but notes increased ankle swelling and +2lb wt gain. Last admission for CHF exac was 4mo ago when he similarly missed doses.\n\nReports good compliance with other meds incl. metoprolol, lisinopril. Diet compliance has been \"mostly good\" but admits to eating Chinese food \"with lots of soy sauce\" 2x last week. Has been using rescue inh 1-2x/day, up from occasional use. Home O2 sats have been running low 90s, dipping to 88% with activity per pt's home pulse ox.\n\nOn exam, appears mildly short of breath during conversation but in no acute distress. VS notable for BP 148/92, up from 132/78 3mo ago. Lung exam reveals faint crackles at bases bilaterally. +JVD to 8cm. Cardiac exam with irregularly irregular rate, consistent with known a-fib. S1, S2 normal, +S3 gallop. +2 pitting edema b/l ankles, R>L.\n\nReview of recent labs from 2d ago shows stable Cr 1.3 (baseline), K+ 3.8, BNP elevated at 780 (up from 425 3mo ago). CXR shows mild pulmonary vascular congestion, small bilat effusions.\n\nI explained to pt that he's having a mild CHF exac, likely precipitated by medication non-adherence and dietary indiscretion. We discussed importance of not missing doses and calling office when he's running low on meds. Will increase lasix from 40mg daily to 80mg daily x5d then return to 40mg. Arranged for home health to set up med box weekly. Pt verbalized understanding and agreed to call if symptoms worsen or weight increases further."
    }
  },
  {
    id: "operative",
    name: "Operative Report",
    description: "Detailed surgical procedure report",
    template: `OPERATIVE REPORT

Patient: {{patient.name}}
MRN: {{patient.mrn}}
DOB: {{patient.birthDate}}
Date of Surgery: {{examDate}}
Surgeon: {{attendingPhysician}}
Assistant: {{assistant}}
Anesthesia: {{anesthesia}}

PRE-OPERATIVE DIAGNOSIS:
{{preOpDiagnosis}}

POST-OPERATIVE DIAGNOSIS:
{{postOpDiagnosis}}

PROCEDURE PERFORMED:
{{procedurePerformed}}

INDICATION:
{{indication}}

ANESTHESIA:
{{anesthesia}}

ESTIMATED BLOOD LOSS:
{{bloodLoss}}

SPECIMENS:
{{specimens}}

COMPLICATIONS:
{{complications}}

FINDINGS:
{{findings}}

PROCEDURE IN DETAIL:
{{procedureDetail}}

DISPOSITION:
{{disposition}}`,
    defaultContext: {
      patient: {
        name: "Sarah Johnson",
        birthDate: "1965-08-22",
        gender: "Female",
        mrn: "MR8293401"
      },
      attendingPhysician: "Dr. Robert Chen",
      assistant: "Dr. Maria Garcia",
      anesthesia: "General endotracheal anesthesia",
      preOpDiagnosis: "Right knee osteoarthritis, medial compartment predominant",
      postOpDiagnosis: "Right knee osteoarthritis, medial compartment predominant, with chondral damage grade IV medial femoral condyle",
      procedurePerformed: "Right total knee arthroplasty",
      indication: "Progressive right knee pain refractory to conservative management including physical therapy, NSAIDs, intra-articular injections, and activity modification.",
      bloodLoss: "150 mL",
      specimens: "Femoral and tibial bone cuts, meniscal remnants",
      complications: "None",
      findings: "Grade IV chondral damage of medial femoral condyle and medial tibial plateau. Moderate patellofemoral arthritis. Synovial hypertrophy. Varus deformity 7 degrees.",
      procedureDetail: "After obtaining informed consent, the patient was brought to the operating room and placed supine on the table. Following induction of general anesthesia, sequential compression devices were placed on both lower extremities. The right lower extremity was prepped and draped in standard sterile fashion.\n\nA straight midline incision was made, and a medial parapatellar arthrotomy was performed. The knee was flexed, and the patella was everted laterally. Hypertrophic synovium was debrided. The medial and lateral menisci were excised. The ACL and PCL were resected.\n\nA distal femoral cut was made perpendicular to the mechanical axis using an intramedullary alignment guide. Appropriate femoral sizing was performed, and anterior, posterior, and chamfer cuts were made. The proximal tibia was cut with a posterior slope of 3 degrees using an extramedullary alignment guide.\n\nTrial components were placed, and range of motion, stability, and patellar tracking were assessed. Soft tissue balancing was performed with release of the posteromedial capsule to correct the varus deformity.\n\nThe final components were then implanted with cement fixation: a size 6 femoral component, size 5 tibial component, and 10 mm polyethylene insert. The patella was resurfaced with a 32 mm dome patellar component.\n\nAfter the cement hardened, the knee was taken through a full range of motion with excellent stability in flexion and extension. The wound was copiously irrigated with antibiotic solution. A medium Hemovac drain was placed. The arthrotomy was closed with #1 Vicryl, subcutaneous tissue with 2-0 Vicryl, and the skin with staples. Sterile dressings were applied. The patient tolerated the procedure well and was transferred to PACU in stable condition.",
      disposition: "Patient transferred to PACU in stable condition with neurovascular status intact distally. Post-operative plan includes early mobilization, DVT prophylaxis, pain control, and physical therapy."
    }
  },
  {
    id: "consult",
    name: "Consultation Note",
    description: "Specialist consultation report",
    template: `CONSULTATION NOTE

PATIENT: {{patient.name}}
MRN: {{patient.mrn}}
DOB: {{patient.birthDate}}
DATE: {{examDate}}
CONSULTING SERVICE: {{consultingService}}
REQUESTING PROVIDER: {{requestingProvider}}

REASON FOR CONSULTATION:
{{consultReason}}

HISTORY OF PRESENT ILLNESS:
{{historyOfPresentIllness}}

PAST MEDICAL HISTORY:
{{pastMedicalHistory}}

MEDICATIONS:
{{medications}}

ALLERGIES:
{{allergies}}

SOCIAL HISTORY:
{{socialHistory}}

FAMILY HISTORY:
{{familyHistory}}

REVIEW OF SYSTEMS:
{{reviewOfSystems}}

PHYSICAL EXAMINATION:
VS: T {{vitals.temperature}}, BP {{vitals.bloodPressure}}, HR {{vitals.heartRate}}, RR {{vitals.respiratoryRate}}, SpO2 {{vitals.oxygenSaturation}}

{{physicalExam}}

LABORATORY/DIAGNOSTIC STUDIES:
{{labResults}}

ASSESSMENT:
{{assessment}}

RECOMMENDATIONS:
{{recommendations}}

Thank you for this consultation. I am available for any questions or follow-up.

{{consultantName}}, {{credentials}}
{{consultingService}}`,
    defaultContext: {
      patient: {
        name: "Michael Robinson",
        birthDate: "1972-04-10",
        gender: "Male",
        mrn: "MR5629401"
      },
      consultingService: "Cardiology",
      requestingProvider: "Dr. Thomas White",
      consultReason: "Evaluation of new-onset chest pain and abnormal stress test",
      historyOfPresentIllness: "53-year-old male with history of hypertension, hyperlipidemia, and type 2 diabetes who presented to his PCP with 3 episodes of exertional chest pressure in the past 2 weeks. The pain is described as a pressure sensation in the mid-chest that radiates to the left arm, lasting 3-5 minutes and resolving with rest. The patient underwent a stress echo which showed reduced exercise capacity (7 METS), chest pain at peak exercise, and inferolateral wall motion abnormalities. The patient denies prior history of coronary artery disease, MI, or heart failure.",
      pastMedicalHistory: "Hypertension (diagnosed 2012)\nHyperlipidemia (diagnosed 2014)\nType 2 Diabetes Mellitus (diagnosed 2018)\nGastroesophageal reflux disease",
      medications: ["Lisinopril 20mg daily", "Atorvastatin 40mg daily", "Metformin 1000mg BID", "Aspirin 81mg daily", "Omeprazole 20mg daily"],
      allergies: "No known drug allergies",
      socialHistory: "Works as an accountant. Former smoker (15 pack-years), quit 5 years ago. Occasional alcohol use (2-3 drinks/week). Exercises 1-2 times per week. Married with 2 children.",
      familyHistory: "Father with MI at age 58, mother with HTN. Sister with type 2 diabetes.",
      reviewOfSystems: "Cardiac: As above, denies orthopnea, PND, syncope, palpitations.\nRespiratory: No dyspnea at rest, no cough.\nGI: No nausea, vomiting, or abdominal pain.\nNeuro: No dizziness, headache, or focal weakness.\nEndocrine: No polyuria, polydipsia.",
      vitals: {
        temperature: "98.2°F",
        bloodPressure: "148/88",
        heartRate: "76",
        respiratoryRate: "16",
        oxygenSaturation: "97% RA"
      },
      physicalExam: "General: Well-appearing male in no acute distress.\nCardiovascular: RRR, normal S1 and S2, no murmurs, rubs, or gallops. No JVD. Pulses 2+ throughout.\nPulmonary: Clear to auscultation bilaterally. No wheezes or crackles.\nAbdomen: Soft, non-tender, non-distended. Normal bowel sounds.\nExtremities: No edema. No cyanosis.",
      labResults: "CBC: Within normal limits\nBMP: Na 138, K 4.2, Cl 101, CO2 24, BUN 18, Cr 1.0, Glucose 142\nLipid panel: Total cholesterol 185, LDL 110, HDL 42, TG 165\nHbA1c: 7.2%\nTroponin: <0.01 (x3, negative)\nECG: NSR, no ST-T changes\nStress Echo: Achieved 7 METS, chest pain at peak exercise, EF 55%, inferolateral wall motion abnormalities during stress",
      assessment: "1. Stable angina with positive stress test suggestive of inferolateral ischemia\n2. Multiple cardiovascular risk factors: HTN, hyperlipidemia, T2DM, former smoker\n3. Suboptimal medical management of risk factors (BP and lipids)",
      recommendations: "1. Coronary angiography to evaluate for obstructive CAD, given symptoms and positive stress test\n2. Add metoprolol 25mg BID for angina and BP control\n3. Increase atorvastatin to 80mg daily\n4. Continue aspirin 81mg daily\n5. Add sublingual nitroglycerin 0.4mg PRN chest pain with instructions for use\n6. Aggressive risk factor modification including diet, exercise, and tighter glycemic control\n7. Will discuss findings with patient and primary team following angiography",
      consultantName: "Dr. Elizabeth Chen",
      credentials: "MD, FACC"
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

