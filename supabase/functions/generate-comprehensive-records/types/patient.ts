
// Type definitions for patient data structures

export type PatientRecord = {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  mrn: string;
};

export type DataSource = 'full' | 'templates' | 'ai';

export type EnhancedData = {
  conditions: number;
  medications: number;
  labs: number;
  imaging: number;
  notes: number;
};

export type RegionalHealthStatistics = {
  heartDiseasePrevalence: number;
  cancerPrevalence: number;
  diabetesPrevalence: number;
  hypertensionPrevalence: number;
  obesityRate: number;
  region?: string;
};
