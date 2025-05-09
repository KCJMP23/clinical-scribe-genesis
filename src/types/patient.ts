
export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  mrn: string;
}

export interface PatientFilter {
  gender?: string[];
  ageRange?: [number, number];
  conditions?: string[];
  mrn?: string;
}
