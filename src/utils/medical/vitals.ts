
/**
 * Generate realistic vital signs for clinical documentation
 * @param variation How much the vitals should vary from normal (0-1)
 */
export function generateVitalSigns(variation: number = 0.2): {
  bloodPressure: string;
  heartRate: string;
  respiratoryRate: string;
  temperature: string;
  oxygenSaturation: string;
} {
  // Normal baseline values
  const baselineSystolic = 120;
  const baselineDiastolic = 80;
  const baselineHeartRate = 72;
  const baselineRespRate = 16;
  const baselineTemp = 98.6;
  const baselineO2 = 98;
  
  // Calculate variation range
  const systolicVar = Math.floor(baselineSystolic * variation);
  const diastolicVar = Math.floor(baselineDiastolic * variation);
  const hrVar = Math.floor(baselineHeartRate * variation);
  const rrVar = Math.floor(baselineRespRate * variation * 0.5); // Less variation for resp
  const tempVar = baselineTemp * variation * 0.1; // Less variation for temp
  const o2Var = Math.floor(baselineO2 * variation * 0.05); // Very small variation for O2
  
  // Generate random variations
  const randomSystolic = baselineSystolic + Math.floor(Math.random() * systolicVar * 2) - systolicVar;
  const randomDiastolic = baselineDiastolic + Math.floor(Math.random() * diastolicVar * 2) - diastolicVar;
  const randomHeartRate = baselineHeartRate + Math.floor(Math.random() * hrVar * 2) - hrVar;
  const randomRespRate = baselineRespRate + Math.floor(Math.random() * rrVar * 2) - rrVar;
  const randomTemp = baselineTemp + (Math.random() * tempVar * 2) - tempVar;
  const randomO2 = baselineO2 - Math.floor(Math.random() * o2Var); // O2 usually only goes down
  
  return {
    bloodPressure: `${randomSystolic}/${randomDiastolic}`,
    heartRate: `${randomHeartRate}`,
    respiratoryRate: `${randomRespRate}`,
    temperature: `${randomTemp.toFixed(1)}°F`,
    oxygenSaturation: `${randomO2}%`
  };
}
