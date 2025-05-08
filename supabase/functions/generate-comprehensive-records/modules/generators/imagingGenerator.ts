
import { PatientRecord, DataSource } from "../../types/patient.ts";

/**
 * Generate imaging studies for a patient
 */
export async function generateImaging(supabase: any, patient: PatientRecord, count: number, dataSource: DataSource) {
  const imagingStudies = [
    {
      type: "Chest X-Ray",
      descriptions: [
        "No acute cardiopulmonary process. Heart size and pulmonary vascularity appear within normal limits. No focal consolidation, pneumothorax, or pleural effusion.",
        "Clear lungs bilaterally. No focal consolidation, pneumothorax, or pleural effusion. Heart size and pulmonary vascularity within normal limits.",
        "Borderline cardiomegaly. No focal consolidation, pneumothorax, or pleural effusion. Pulmonary vascularity appears normal."
      ]
    },
    {
      type: "Abdominal X-Ray",
      descriptions: [
        "Normal bowel gas pattern. No evidence of obstruction or free air. No abnormal calcifications.",
        "Moderate amount of stool throughout the colon. No evidence of bowel obstruction or free air.",
        "Nonspecific gas pattern. No definite evidence of obstruction or free air. Mild degenerative changes of the lumbar spine."
      ]
    },
    {
      type: "CT Head",
      descriptions: [
        "No acute intracranial hemorrhage, mass effect, or midline shift. No evidence of acute infarction. Ventricles and sulci are normal in size and configuration.",
        "No evidence of acute intracranial hemorrhage, mass effect, or infarction. Age-appropriate involutional changes. Paranasal sinuses and mastoid air cells are clear.",
        "No acute intracranial hemorrhage or mass effect. Mild periventricular white matter hypodensity, likely representing chronic small vessel ischemic changes."
      ]
    },
    {
      type: "CT Chest",
      descriptions: [
        "Clear lungs bilaterally with no focal consolidation, pneumothorax, or pleural effusion. No enlargement of hilar or mediastinal lymph nodes. No pulmonary nodules.",
        "No pulmonary nodules, masses, or areas of consolidation. No pleural effusion or pneumothorax. Mediastinal and hilar structures appear normal.",
        "Small calcified granuloma in the right upper lobe, measuring 4mm, unchanged from prior. No other pulmonary nodules or masses. No pleural effusion or pneumothorax."
      ]
    },
    {
      type: "CT Abdomen/Pelvis",
      descriptions: [
        "Liver, spleen, pancreas, adrenal glands, and kidneys appear normal. No free fluid or free air. No concerning lymphadenopathy. Visualized bowel appears normal.",
        "Mild hepatic steatosis. No intra or extrahepatic biliary ductal dilatation. Gallbladder, pancreas, spleen, adrenals, and kidneys appear normal. No free fluid or lymphadenopathy.",
        "Small, non-obstructing bilateral renal stones, largest measuring 3mm in the left lower pole. No hydronephrosis. Liver, spleen, pancreas, and adrenal glands appear normal."
      ]
    },
    {
      type: "MRI Brain",
      descriptions: [
        "No acute infarction, intracranial hemorrhage, or mass lesion. No abnormal enhancement. Ventricles and sulci are normal in size and configuration.",
        "Scattered nonspecific foci of T2/FLAIR hyperintensity in the cerebral white matter, nonspecific but may reflect chronic microvascular ischemic changes. No acute infarction or mass lesion.",
        "No evidence of acute infarction, mass, or hemorrhage. Age-appropriate volume loss. Mild chronic small vessel ischemic changes in the periventricular white matter."
      ]
    },
    {
      type: "MRI Lumbar Spine",
      descriptions: [
        "Mild degenerative disc disease at L4-L5 and L5-S1 with mild disc bulges. No significant central canal stenosis or neural foraminal narrowing.",
        "Moderate disc degeneration and left paracentral disc protrusion at L5-S1 causing mild left lateral recess stenosis with potential impingement of the descending left S1 nerve root.",
        "Multilevel degenerative disc disease, most pronounced at L4-L5 and L5-S1. Moderate central canal stenosis at L4-L5 due to disc bulge and facet hypertrophy."
      ]
    },
    {
      type: "Ultrasound Abdomen",
      descriptions: [
        "Liver normal in size and echogenicity. No focal lesions. Gallbladder, bile ducts, pancreas, kidneys, and spleen appear normal.",
        "Mild hepatic steatosis. Normal-appearing gallbladder with no stones or wall thickening. No intra or extrahepatic biliary ductal dilatation. Kidneys and spleen appear normal.",
        "Multiple small gallstones noted without gallbladder wall thickening or pericholecystic fluid. No intra or extrahepatic biliary ductal dilatation. Liver, pancreas, kidneys, and spleen appear normal."
      ]
    },
    {
      type: "DEXA Scan",
      descriptions: [
        "Bone mineral density within normal limits at the lumbar spine and femoral neck. T-scores: L1-L4: -0.8, Femoral neck: -0.5.",
        "Bone mineral density consistent with osteopenia at the lumbar spine and femoral neck. T-scores: L1-L4: -1.8, Femoral neck: -2.0.",
        "Bone mineral density consistent with osteoporosis at the lumbar spine and osteopenia at the femoral neck. T-scores: L1-L4: -2.7, Femoral neck: -1.9."
      ]
    },
    {
      type: "Mammogram",
      descriptions: [
        "Bilateral breast tissue is heterogeneously dense, which may obscure small masses. No suspicious masses, architectural distortion, or concerning calcifications. BI-RADS 1: Negative.",
        "Scattered fibroglandular densities. No suspicious masses, architectural distortion, or concerning calcifications. BI-RADS 2: Benign findings.",
        "Heterogeneously dense breast tissue. New small cluster of punctate calcifications in the right upper outer quadrant. Recommend 6-month follow-up magnification views. BI-RADS 3: Probably benign."
      ]
    }
  ];

  // Function to generate a random date within the past 5 years
  const generateImagingDate = () => {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 365 * 5); // 0-5 years
    const imagingDate = new Date(now);
    imagingDate.setDate(now.getDate() - daysAgo);
    return imagingDate.toISOString().split('T')[0];
  };

  // Shuffle the array
  for (let i = imagingStudies.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [imagingStudies[i], imagingStudies[j]] = [imagingStudies[j], imagingStudies[i]];
  }

  // Generate imaging studies
  const generatedCount = Math.min(count, imagingStudies.length);
  
  for (let i = 0; i < generatedCount; i++) {
    const imaging = imagingStudies[i];
    const description = imaging.descriptions[Math.floor(Math.random() * imaging.descriptions.length)];
    const performedDate = generateImagingDate();
    
    const { error } = await supabase
      .from("imaging")
      .insert({
        patient_id: patient.id,
        type: imaging.type,
        description: description,
        performed_date: performedDate,
        image_url: null // No actual image, just the report
      });

    if (error) console.error(`Error creating imaging: ${error.message}`);
  }
}
