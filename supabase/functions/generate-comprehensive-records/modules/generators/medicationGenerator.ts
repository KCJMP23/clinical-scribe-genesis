
import { PatientRecord, DataSource } from "../../types/patient.ts";

/**
 * Generate medications for a patient based on their conditions
 */
export async function generateMedications(supabase: any, patient: PatientRecord, count: number, dataSource: DataSource) {
  // First, fetch patient's conditions
  const { data: conditions, error: conditionsError } = await supabase
    .from("conditions")
    .select("*")
    .eq("patient_id", patient.id);

  if (conditionsError) {
    console.error(`Error fetching conditions: ${conditionsError.message}`);
    return;
  }

  // Medication options by condition
  const medicationsByCondition: Record<string, string[]> = {
    "Hypertension": ["Lisinopril 10mg daily", "Losartan 50mg daily", "Amlodipine 5mg daily", "Hydrochlorothiazide 25mg daily", "Metoprolol 50mg twice daily"],
    "Type 2 Diabetes": ["Metformin 500mg twice daily", "Glipizide 10mg daily", "Januvia 100mg daily", "Jardiance 10mg daily", "Ozempic 0.5mg weekly"],
    "Hyperlipidemia": ["Atorvastatin 20mg daily", "Simvastatin 40mg daily", "Pravastatin 40mg daily", "Rosuvastatin 10mg daily", "Ezetimibe 10mg daily"],
    "Asthma": ["Albuterol HFA 90mcg 2 puffs q4-6h PRN", "Fluticasone/Salmeterol 250/50 1 puff twice daily", "Montelukast 10mg daily", "Budesonide/Formoterol 160/4.5mcg 2 puffs twice daily"],
    "COPD": ["Tiotropium 18mcg 1 capsule daily", "Fluticasone/Salmeterol 250/50 1 puff twice daily", "Albuterol HFA 90mcg 2 puffs q4-6h PRN", "Ipratropium/Albuterol 0.5/2.5mg nebulizer q6h PRN"],
    "Depression": ["Sertraline 50mg daily", "Fluoxetine 20mg daily", "Escitalopram 10mg daily", "Bupropion XL 150mg daily", "Venlafaxine XR 75mg daily"],
    "Anxiety": ["Sertraline 50mg daily", "Escitalopram 10mg daily", "Buspirone 10mg twice daily", "Venlafaxine XR 75mg daily", "Lorazepam 0.5mg PRN anxiety"],
    "GERD": ["Omeprazole 20mg daily", "Pantoprazole 40mg daily", "Famotidine 20mg twice daily", "Ranitidine 150mg twice daily", "Esomeprazole 40mg daily"],
    "Hypothyroidism": ["Levothyroxine 50mcg daily", "Levothyroxine 75mcg daily", "Levothyroxine 88mcg daily", "Levothyroxine 100mcg daily", "Levothyroxine 112mcg daily"],
    "Osteoarthritis": ["Acetaminophen 500mg 2 tablets q6h PRN pain", "Ibuprofen 600mg three times daily with food", "Meloxicam 7.5mg daily", "Diclofenac 1% gel apply to affected area four times daily", "Celecoxib 200mg daily"],
    "Migraine": ["Sumatriptan 50mg PRN at migraine onset", "Rizatriptan 10mg PRN at migraine onset", "Propranolol 80mg daily", "Topiramate 100mg daily", "Amitriptyline 25mg at bedtime"],
    "Allergic Rhinitis": ["Cetirizine 10mg daily", "Loratadine 10mg daily", "Fluticasone nasal spray 50mcg 2 sprays each nostril daily", "Fexofenadine 180mg daily", "Montelukast 10mg daily"],
    "Insomnia": ["Trazodone 50mg at bedtime PRN", "Zolpidem 5mg at bedtime PRN", "Eszopiclone 2mg at bedtime PRN", "Melatonin 3mg at bedtime", "Diphenhydramine 25mg at bedtime PRN"],
    "Pain": ["Acetaminophen 500mg 2 tablets q6h PRN pain", "Ibuprofen 600mg three times daily with food", "Gabapentin 300mg three times daily", "Tramadol 50mg q6h PRN pain", "Duloxetine 60mg daily"],
    "Seizure Disorder": ["Levetiracetam 500mg twice daily", "Lamotrigine 100mg twice daily", "Valproic acid 500mg twice daily", "Carbamazepine 200mg twice daily", "Phenytoin 100mg three times daily"],
    "Atrial Fibrillation": ["Apixaban 5mg twice daily", "Warfarin 5mg daily", "Metoprolol 50mg twice daily", "Diltiazem CD 120mg daily", "Amiodarone 200mg daily"],
    "BPH": ["Tamsulosin 0.4mg daily", "Finasteride 5mg daily", "Alfuzosin 10mg daily", "Dutasteride 0.5mg daily", "Silodosin 8mg daily"],
    "Osteoporosis": ["Alendronate 70mg weekly", "Calcium carbonate 500mg + Vitamin D 400 IU twice daily", "Risedronate 35mg weekly", "Ibandronate 150mg monthly", "Denosumab 60mg subcutaneously every 6 months"],
    "Obesity": ["Phentermine 37.5mg daily", "Contrave 8/90mg 2 tablets twice daily", "Orlistat 120mg with meals", "Liraglutide 3mg subcutaneously daily", "Wegovy 0.25mg subcutaneously weekly"]
  };

  // Common maintenance medications
  const commonMedications = [
    "Aspirin 81mg daily",
    "Multivitamin daily", 
    "Vitamin D3 2000IU daily",
    "Calcium 500mg + Vitamin D 400 IU daily",
    "Fish Oil 1000mg daily",
    "Melatonin 3mg at bedtime"
  ];

  // Generate start dates for medications
  const generateStartDate = (conditionOnset: string | null) => {
    if (conditionOnset) {
      // Start medication within 3 months after condition onset
      const onsetDate = new Date(conditionOnset);
      const daysAfterOnset = Math.floor(Math.random() * 90); // 0-90 days
      const startDate = new Date(onsetDate);
      startDate.setDate(onsetDate.getDate() + daysAfterOnset);
      return startDate.toISOString().split('T')[0];
    } else {
      // Random date within last 5 years if no condition onset
      const now = new Date();
      const daysAgo = Math.floor(Math.random() * 365 * 5); // 0-5 years
      const startDate = new Date(now);
      startDate.setDate(now.getDate() - daysAgo);
      return startDate.toISOString().split('T')[0];
    }
  };

  // Generate end dates for some medications
  const generateEndDate = (startDate: string) => {
    if (Math.random() < 0.8) return null; // 80% of medications are still active

    const start = new Date(startDate);
    const now = new Date();
    const maxDaysAfterStart = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    const daysAfterStart = Math.floor(Math.random() * maxDaysAfterStart);
    
    const endDate = new Date(start);
    endDate.setDate(start.getDate() + daysAfterStart);
    return endDate.toISOString().split('T')[0];
  };

  // Function to parse medication string into name, dosage, frequency
  const parseMedication = (medicationString: string) => {
    const regex = /(.+?)\s+(\d+(?:\.\d+)?(?:mg|mcg|g|mL|%)?(?:\/\d+(?:\.\d+)?(?:mg|mcg|g|mL|%)?)?)(?:\s+(.+))?$/;
    const match = medicationString.match(regex);
    
    if (match) {
      return {
        name: match[1].trim(),
        dosage: match[2].trim(),
        frequency: match[3] ? match[3].trim() : "daily"
      };
    }
    
    // Fallback if regex doesn't match
    const parts = medicationString.split(' ');
    return {
      name: parts[0],
      dosage: parts.length > 1 ? parts[1] : "",
      frequency: parts.length > 2 ? parts.slice(2).join(' ') : "daily"
    };
  };

  // Compile list of possible medications based on conditions
  const possibleMedications = [];
  
  // Add condition-specific medications
  for (const condition of conditions || []) {
    if (medicationsByCondition[condition.name]) {
      for (const med of medicationsByCondition[condition.name]) {
        possibleMedications.push({
          medicationString: med,
          conditionName: condition.name,
          onsetDate: condition.onset_date
        });
      }
    }
  }
  
  // Add some common medications
  for (const med of commonMedications) {
    possibleMedications.push({
      medicationString: med,
      conditionName: "Health Maintenance",
      onsetDate: null
    });
  }

  // Shuffle the array
  for (let i = possibleMedications.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [possibleMedications[i], possibleMedications[j]] = [possibleMedications[j], possibleMedications[i]];
  }

  // Generate medications up to the requested count
  const generatedCount = Math.min(count, possibleMedications.length);
  for (let i = 0; i < generatedCount; i++) {
    const medication = possibleMedications[i];
    const parsed = parseMedication(medication.medicationString);
    
    const startDate = generateStartDate(medication.onsetDate);
    const endDate = generateEndDate(startDate);
    
    const { error } = await supabase
      .from("medications")
      .insert({
        patient_id: patient.id,
        name: parsed.name,
        dosage: parsed.dosage,
        frequency: parsed.frequency,
        start_date: startDate,
        end_date: endDate,
        active: endDate === null
      });

    if (error) console.error(`Error creating medication: ${error.message}`);
  }
}
