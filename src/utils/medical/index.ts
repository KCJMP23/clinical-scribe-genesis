
// Export all utilities from a single entry point
export * from './abbreviations';
export * from './phrases';
export * from './formatters';
export * from './shorthand';
export * from './vitals';

/**
 * Calculate age from date of birth
 */
export function calculateAge(dateOfBirth: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const m = today.getMonth() - dateOfBirth.getMonth();
  
  if (m < 0 || (m === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  
  return age;
}
