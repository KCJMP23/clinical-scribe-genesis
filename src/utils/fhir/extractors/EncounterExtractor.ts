
import { Encounter } from 'fhir/r4';

/**
 * Utility for extracting encounter information
 */
export class EncounterExtractor {
  /**
   * Process encounters for chronological context
   */
  static processEncounters(encounters: Encounter[]): any {
    const sortedEncounters = [...encounters].sort((a, b) => {
      const dateA = a.period?.start ? new Date(a.period.start).getTime() : 0;
      const dateB = b.period?.start ? new Date(b.period.start).getTime() : 0;
      return dateB - dateA; // Most recent first
    });
    
    return {
      recent: sortedEncounters.slice(0, 5).map(e => this.formatEncounter(e)),
      all: sortedEncounters.map(e => this.formatEncounter(e)),
      mostRecent: sortedEncounters.length > 0 ? this.formatEncounter(sortedEncounters[0]) : null,
      byType: this.groupEncountersByType(sortedEncounters)
    };
  }

  /**
   * Format encounter for readability
   */
  static formatEncounter(encounter: Encounter): any {
    return {
      type: encounter.type?.[0]?.coding?.[0]?.display || 'Unspecified visit',
      date: encounter.period?.start ? new Date(encounter.period.start).toLocaleDateString() : 'Unknown date',
      location: encounter.location?.[0]?.location?.display || 'Unknown location',
      reason: encounter.reasonCode?.[0]?.text || '',
      id: encounter.id,
      class: encounter.class?.code || '',
      raw: encounter
    };
  }

  /**
   * Group encounters by type
   */
  static groupEncountersByType(encounters: Encounter[]): Record<string, any[]> {
    const grouped: Record<string, any[]> = {};
    
    encounters.forEach(encounter => {
      const encType = encounter.type?.[0]?.coding?.[0]?.display || 'Other';
      if (!grouped[encType]) {
        grouped[encType] = [];
      }
      grouped[encType].push(this.formatEncounter(encounter));
    });
    
    return grouped;
  }
}
