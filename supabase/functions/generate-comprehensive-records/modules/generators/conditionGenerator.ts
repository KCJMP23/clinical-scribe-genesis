
import { PatientRecord, DataSource } from "../../types/patient.ts";

/**
 * Generate realistic conditions for a patient
 */
export async function generateConditions(supabase: any, patient: PatientRecord, count: number, dataSource: DataSource) {
  // Common conditions by age group and gender
  const conditionsByDemographic: Record<string, Record<string, string[]>> = {
    "M": {
      "child": ["Asthma", "Otitis Media", "ADHD", "Eczema", "Upper Respiratory Infection"],
      "adolescent": ["Acne", "Sports Injury", "Anxiety", "Obesity", "Depression"],
      "young_adult": ["Hypertension", "Anxiety", "Depression", "Back Pain", "Obesity"],
      "middle_age": ["Hypertension", "Type 2 Diabetes", "Hyperlipidemia", "Obesity", "Back Pain", "GERD"],
      "senior": ["Hypertension", "Coronary Artery Disease", "Type 2 Diabetes", "Osteoarthritis", "BPH", "COPD"]
    },
    "F": {
      "child": ["Asthma", "Otitis Media", "UTI", "Eczema", "Upper Respiratory Infection"],
      "adolescent": ["Acne", "Anxiety", "Depression", "Iron Deficiency Anemia", "Menstrual Disorders"],
      "young_adult": ["Anxiety", "Depression", "Hypothyroidism", "Migraine", "PCOS"],
      "middle_age": ["Hypertension", "Hypothyroidism", "Anxiety", "Depression", "Fibromyalgia", "Migraine"],
      "senior": ["Hypertension", "Osteoporosis", "Hypothyroidism", "Osteoarthritis", "Depression", "Alzheimer's Disease"]
    }
  };

  // Common comorbidities
  const comorbidities: Record<string, string[]> = {
    "Hypertension": ["Hyperlipidemia", "Type 2 Diabetes", "Coronary Artery Disease", "Chronic Kidney Disease", "Obesity"],
    "Type 2 Diabetes": ["Hypertension", "Hyperlipidemia", "Obesity", "Coronary Artery Disease", "Diabetic Neuropathy"],
    "COPD": ["Hypertension", "Coronary Artery Disease", "Osteoporosis", "Depression", "Sleep Apnea"],
    "Asthma": ["Allergic Rhinitis", "Eczema", "GERD", "Obesity", "Sinusitis"],
    "Depression": ["Anxiety", "Insomnia", "Chronic Pain", "Substance Abuse", "Hypothyroidism"]
  };

  const patientDOB = new Date(patient.date_of_birth);
  const patientAge = Math.floor((new Date().getTime() - patientDOB.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  const gender = patient.gender === "M" ? "M" : "F";
  
  // Determine age group
  let ageGroup = "young_adult";
  if (patientAge < 13) ageGroup = "child";
  else if (patientAge < 20) ageGroup = "adolescent";
  else if (patientAge < 40) ageGroup = "young_adult";
  else if (patientAge < 65) ageGroup = "middle_age";
  else ageGroup = "senior";

  // Get potential conditions for this demographic
  const potentialConditions = conditionsByDemographic[gender][ageGroup];
  
  // Generate onset dates within a reasonable range
  const generateOnsetDate = () => {
    const now = new Date();
    // Random time between 0 and 15 years ago, but not before patient was born
    const maxYearsAgo = Math.min(15, patientAge);
    const yearsAgo = Math.random() * maxYearsAgo;
    const onsetDate = new Date(now.getFullYear() - yearsAgo, 
                              Math.floor(Math.random() * 12), 
                              Math.floor(Math.random() * 28) + 1);
    return onsetDate.toISOString().split('T')[0];
  };

  // Select primary conditions first
  const selectedConditions = [];
  for (let i = 0; i < Math.min(count, potentialConditions.length); i++) {
    if (Math.random() < 0.7) { // 70% chance to pick from age/gender appropriate list
      const condition = potentialConditions[Math.floor(Math.random() * potentialConditions.length)];
      if (!selectedConditions.includes(condition)) {
        selectedConditions.push(condition);
      }
    }
  }

  // Fill remaining slots with comorbidities or random conditions
  while (selectedConditions.length < count) {
    // Check if we can add comorbidities based on existing conditions
    let comorbidityAdded = false;
    for (const condition of selectedConditions) {
      if (comorbidities[condition] && Math.random() < 0.8) { // 80% chance to add comorbidity if available
        const possibleComorbidities = comorbidities[condition];
        const comorbidity = possibleComorbidities[Math.floor(Math.random() * possibleComorbidities.length)];
        if (!selectedConditions.includes(comorbidity)) {
          selectedConditions.push(comorbidity);
          comorbidityAdded = true;
          break;
        }
      }
    }

    // If no comorbidity was added, add a random condition
    if (!comorbidityAdded) {
      // List of common conditions across all demographics
      const commonConditions = [
        "Hypertension", "Hyperlipidemia", "Obesity", "GERD", "Allergic Rhinitis",
        "Insomnia", "Anxiety", "Depression", "Vitamin D Deficiency", "Migraine"
      ];
      const randomCondition = commonConditions[Math.floor(Math.random() * commonConditions.length)];
      if (!selectedConditions.includes(randomCondition)) {
        selectedConditions.push(randomCondition);
      }
    }

    // Break if we've tried too many times (avoid infinite loop)
    if (selectedConditions.length >= count) break;
  }

  // Store conditions in database
  for (const conditionName of selectedConditions) {
    const status = Math.random() < 0.7 ? "active" : "resolved";
    const onsetDate = generateOnsetDate();

    const { error } = await supabase
      .from("conditions")
      .insert({
        patient_id: patient.id,
        name: conditionName,
        status: status,
        onset_date: onsetDate
      });

    if (error) console.error(`Error creating condition: ${error.message}`);
  }
}
