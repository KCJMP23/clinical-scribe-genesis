
/**
 * Utility functions for note generation
 */

import { PatientRecord } from "../../types/patient.ts";

/**
 * Calculate age based on date of birth and target date
 */
export function calculateAge(dateOfBirth: Date, targetDate: Date): number {
  return Math.floor((targetDate.getTime() - dateOfBirth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
}

/**
 * Generate vital signs with minor variations for clinical realism
 */
export function generateVitalSigns(): string {
  return `BP ${Math.floor(Math.random() * 40 + 110)}/${Math.floor(Math.random() * 20 + 70)}, HR ${Math.floor(Math.random() * 30 + 60)}, RR ${Math.floor(Math.random() * 8 + 12)}, Temp ${(Math.random() * 1.5 + 97).toFixed(1)}°F, SpO2 ${Math.floor(Math.random() * 4 + 96)}%`;
}

/**
 * Create pronouns object based on gender
 */
export function getPronouns(gender: string): { subj: string, obj: string, poss: string } {
  return gender === "male" ? 
    { subj: "he", obj: "him", poss: "his" } : 
    { subj: "she", obj: "her", poss: "her" };
}

/**
 * Get random doctor name
 */
export function getRandomDoctorName(): string {
  const doctorLastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"];
  return doctorLastNames[Math.floor(Math.random() * doctorLastNames.length)];
}

/**
 * Determine earliest date for patient record based on conditions
 */
export function determineEarliestRecordDate(conditions: any[] | null): Date {
  if (conditions && conditions.length > 0) {
    const onsetDates = conditions
      .map(c => new Date(c.onset_date))
      .filter(d => !isNaN(d.getTime()));
    
    if (onsetDates.length > 0) {
      // Find earliest onset date
      const earliestDate = new Date(Math.min(...onsetDates.map(d => d.getTime())));
      // Add some randomness to the earliest date
      const randomOffsetDays = Math.floor(Math.random() * 90);
      earliestDate.setDate(earliestDate.getDate() + randomOffsetDays);
      return earliestDate;
    }
  }
  
  // Default to 5 years ago
  const fiveYearsAgo = new Date();
  fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
  return fiveYearsAgo;
}
