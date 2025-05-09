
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

// Type for age distribution data
export type AgeDistribution = {
  ageGroup: string;
  percentage: number;
}[];

// Type for gender distribution data
export type GenderDistribution = {
  gender: string;
  percentage: number;
}[];

// Type for ethnicity distribution data
export type EthnicityDistribution = {
  ethnicity: string;
  percentage: number;
}[];

// Type for regional demographic data
export type RegionalDemographics = {
  region: string;
  ageDistribution: AgeDistribution;
  genderDistribution: GenderDistribution;
  ethnicityDistribution: EthnicityDistribution;
  healthStatistics?: RegionalHealthStatistics;
};
