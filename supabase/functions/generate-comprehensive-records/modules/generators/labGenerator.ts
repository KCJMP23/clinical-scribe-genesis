
import { PatientRecord, DataSource } from "../../types/patient.ts";

/**
 * Generate lab results for a patient
 */
export async function generateLabs(supabase: any, patient: PatientRecord, count: number, dataSource: DataSource) {
  const commonLabs = [
    {
      name: "Complete Blood Count",
      tests: [
        { test: "WBC", result: () => (Math.random() * 5 + 4).toFixed(1), range: "4.5-11.0 10^3/uL" },
        { test: "Hemoglobin", result: () => (Math.random() * 3 + 12).toFixed(1), range: "12.0-16.0 g/dL" },
        { test: "Hematocrit", result: () => (Math.random() * 9 + 35).toFixed(1), range: "36.0-46.0 %" },
        { test: "Platelets", result: () => Math.floor(Math.random() * 150 + 150), range: "150-450 10^3/uL" }
      ]
    },
    {
      name: "Basic Metabolic Panel",
      tests: [
        { test: "Sodium", result: () => Math.floor(Math.random() * 10 + 135), range: "135-145 mmol/L" },
        { test: "Potassium", result: () => (Math.random() * 1.5 + 3.5).toFixed(1), range: "3.5-5.0 mmol/L" },
        { test: "Chloride", result: () => Math.floor(Math.random() * 10 + 97), range: "97-107 mmol/L" },
        { test: "CO2", result: () => Math.floor(Math.random() * 6 + 22), range: "22-30 mmol/L" },
        { test: "BUN", result: () => Math.floor(Math.random() * 15 + 7), range: "7-20 mg/dL" },
        { test: "Creatinine", result: () => (Math.random() * 0.8 + 0.6).toFixed(2), range: "0.6-1.2 mg/dL" },
        { test: "Glucose", result: () => Math.floor(Math.random() * 40 + 70), range: "70-100 mg/dL" }
      ]
    },
    {
      name: "Lipid Panel",
      tests: [
        { test: "Total Cholesterol", result: () => Math.floor(Math.random() * 100 + 130), range: "<200 mg/dL" },
        { test: "Triglycerides", result: () => Math.floor(Math.random() * 100 + 50), range: "<150 mg/dL" },
        { test: "HDL Cholesterol", result: () => Math.floor(Math.random() * 30 + 40), range: ">40 mg/dL" },
        { test: "LDL Cholesterol", result: () => Math.floor(Math.random() * 50 + 70), range: "<100 mg/dL" }
      ]
    },
    {
      name: "Liver Function Tests",
      tests: [
        { test: "AST", result: () => Math.floor(Math.random() * 20 + 10), range: "8-33 U/L" },
        { test: "ALT", result: () => Math.floor(Math.random() * 30 + 7), range: "7-40 U/L" },
        { test: "Alkaline Phosphatase", result: () => Math.floor(Math.random() * 60 + 40), range: "40-150 U/L" },
        { test: "Total Bilirubin", result: () => (Math.random() * 0.8 + 0.1).toFixed(1), range: "0.1-1.2 mg/dL" }
      ]
    },
    {
      name: "Thyroid Panel",
      tests: [
        { test: "TSH", result: () => (Math.random() * 3 + 0.5).toFixed(2), range: "0.4-4.0 mIU/L" },
        { test: "Free T4", result: () => (Math.random() * 0.8 + 0.8).toFixed(2), range: "0.8-1.8 ng/dL" },
        { test: "Free T3", result: () => (Math.random() * 1 + 2.3).toFixed(1), range: "2.3-4.2 pg/mL" }
      ]
    },
    {
      name: "Hemoglobin A1C",
      tests: [
        { test: "HbA1c", result: () => (Math.random() * 2 + 4.5).toFixed(1), range: "4.0-5.6 %" }
      ]
    },
    {
      name: "Vitamin D",
      tests: [
        { test: "25-OH Vitamin D", result: () => Math.floor(Math.random() * 40 + 20), range: "30-100 ng/mL" }
      ]
    },
    {
      name: "Urinalysis",
      tests: [
        { test: "Specific Gravity", result: () => (Math.random() * 0.020 + 1.005).toFixed(3), range: "1.005-1.030" },
        { test: "pH", result: () => (Math.random() * 3 + 4.5).toFixed(1), range: "4.5-8.0" },
        { test: "Protein", result: () => "Negative", range: "Negative" },
        { test: "Glucose", result: () => "Negative", range: "Negative" },
        { test: "Ketones", result: () => "Negative", range: "Negative" },
        { test: "Blood", result: () => "Negative", range: "Negative" }
      ]
    }
  ];

  // Function to generate a random date within the past 5 years
  const generateTestDate = () => {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 365 * 5); // 0-5 years
    const testDate = new Date(now);
    testDate.setDate(now.getDate() - daysAgo);
    return testDate.toISOString().split('T')[0];
  };

  // Generate lab tests
  const generatedCount = Math.min(count, commonLabs.length * 3); // Allow multiple instances of common tests
  
  for (let i = 0; i < generatedCount; i++) {
    // Select a random lab panel
    const labPanel = commonLabs[Math.floor(Math.random() * commonLabs.length)];
    
    // Generate a test date
    const testDate = generateTestDate();
    
    // Generate each test in the panel
    for (const test of labPanel.tests) {
      const { error } = await supabase
        .from("labs")
        .insert({
          patient_id: patient.id,
          test_name: `${labPanel.name} - ${test.test}`,
          result: test.result(),
          reference_range: test.range,
          test_date: testDate
        });

      if (error) console.error(`Error creating lab: ${error.message}`);
    }
  }
}
