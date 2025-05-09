
export interface StateData {
  name: string;
  abbreviation: string;
  region: string;
  populationData: {
    totalPopulation: number;
    medianAge: number;
    ethnicDistribution: {
      white: number;
      black: number;
      hispanic: number;
      asian: number;
      other: number;
    };
  };
  healthData: {
    heartDiseasePrevalence: number; // per 100k
    cancerPrevalence: number; // per 100k
    diabetesPrevalence: number; // percentage
    hypertensionPrevalence: number; // percentage
    obesityRate: number; // percentage
  };
}

export const US_STATES: StateData[] = [
  {
    name: "Alabama",
    abbreviation: "AL",
    region: "South",
    populationData: {
      totalPopulation: 5024279,
      medianAge: 39.2,
      ethnicDistribution: {
        white: 65.3,
        black: 26.8,
        hispanic: 4.6,
        asian: 1.5,
        other: 1.8
      }
    },
    healthData: {
      heartDiseasePrevalence: 223.2,
      cancerPrevalence: 163.5,
      diabetesPrevalence: 14.5,
      hypertensionPrevalence: 41.9,
      obesityRate: 39.9
    }
  },
  {
    name: "Alaska",
    abbreviation: "AK",
    region: "West",
    populationData: {
      totalPopulation: 733391,
      medianAge: 34.6,
      ethnicDistribution: {
        white: 60.3,
        black: 3.7,
        hispanic: 7.3,
        asian: 6.5,
        other: 22.2 // Includes Alaska Native
      }
    },
    healthData: {
      heartDiseasePrevalence: 147.3,
      cancerPrevalence: 153.7,
      diabetesPrevalence: 8.3,
      hypertensionPrevalence: 31.8,
      obesityRate: 31.6
    }
  },
  {
    name: "Arizona",
    abbreviation: "AZ",
    region: "West",
    populationData: {
      totalPopulation: 7278717,
      medianAge: 38.3,
      ethnicDistribution: {
        white: 54.1,
        black: 5.2,
        hispanic: 31.7,
        asian: 3.7,
        other: 5.3 // Includes Native American
      }
    },
    healthData: {
      heartDiseasePrevalence: 152.5,
      cancerPrevalence: 142.9,
      diabetesPrevalence: 10.6,
      hypertensionPrevalence: 32.5,
      obesityRate: 31.4
    }
  },
  // Add more states with their data...
  {
    name: "California",
    abbreviation: "CA",
    region: "West",
    populationData: {
      totalPopulation: 39538223,
      medianAge: 37.0,
      ethnicDistribution: {
        white: 36.5,
        black: 6.5,
        hispanic: 39.4,
        asian: 15.5,
        other: 2.1
      }
    },
    healthData: {
      heartDiseasePrevalence: 144.8,
      cancerPrevalence: 142.5,
      diabetesPrevalence: 9.8,
      hypertensionPrevalence: 28.4,
      obesityRate: 25.8
    }
  },
  {
    name: "Colorado",
    abbreviation: "CO",
    region: "West",
    populationData: {
      totalPopulation: 5773714,
      medianAge: 36.9,
      ethnicDistribution: {
        white: 67.7,
        black: 4.6,
        hispanic: 21.8,
        asian: 3.5,
        other: 2.4
      }
    },
    healthData: {
      heartDiseasePrevalence: 137.6,
      cancerPrevalence: 142.1,
      diabetesPrevalence: 7.4,
      hypertensionPrevalence: 26.9,
      obesityRate: 23.8
    }
  },
  {
    name: "Florida",
    abbreviation: "FL",
    region: "South",
    populationData: {
      totalPopulation: 21538187,
      medianAge: 42.2,
      ethnicDistribution: {
        white: 53.2,
        black: 16.9,
        hispanic: 26.4,
        asian: 2.9,
        other: 0.6
      }
    },
    healthData: {
      heartDiseasePrevalence: 152.7,
      cancerPrevalence: 154.8,
      diabetesPrevalence: 10.5,
      hypertensionPrevalence: 34.6,
      obesityRate: 30.7
    }
  },
  {
    name: "Massachusetts",
    abbreviation: "MA",
    region: "Northeast",
    populationData: {
      totalPopulation: 6892503,
      medianAge: 39.6,
      ethnicDistribution: {
        white: 70.3,
        black: 9.0,
        hispanic: 12.4,
        asian: 7.2,
        other: 1.1
      }
    },
    healthData: {
      heartDiseasePrevalence: 137.2,
      cancerPrevalence: 156.9,
      diabetesPrevalence: 8.9,
      hypertensionPrevalence: 29.6,
      obesityRate: 25.7
    }
  },
  {
    name: "New York",
    abbreviation: "NY",
    region: "Northeast",
    populationData: {
      totalPopulation: 19453561,
      medianAge: 39.0,
      ethnicDistribution: {
        white: 55.6,
        black: 17.6,
        hispanic: 19.3,
        asian: 9.0,
        other: 0.5
      }
    },
    healthData: {
      heartDiseasePrevalence: 177.3,
      cancerPrevalence: 151.8,
      diabetesPrevalence: 10.5,
      hypertensionPrevalence: 30.1,
      obesityRate: 27.6
    }
  },
  {
    name: "Texas",
    abbreviation: "TX",
    region: "South",
    populationData: {
      totalPopulation: 29145505,
      medianAge: 34.8,
      ethnicDistribution: {
        white: 41.2,
        black: 12.9,
        hispanic: 39.7,
        asian: 5.2,
        other: 1.0
      }
    },
    healthData: {
      heartDiseasePrevalence: 169.2,
      cancerPrevalence: 149.8,
      diabetesPrevalence: 12.3,
      hypertensionPrevalence: 32.5,
      obesityRate: 34.8
    }
  },
  {
    name: "Washington",
    abbreviation: "WA",
    region: "West",
    populationData: {
      totalPopulation: 7693612,
      medianAge: 37.7,
      ethnicDistribution: {
        white: 68.5,
        black: 4.2,
        hispanic: 13.0,
        asian: 8.9,
        other: 5.4
      }
    },
    healthData: {
      heartDiseasePrevalence: 134.8,
      cancerPrevalence: 154.6,
      diabetesPrevalence: 8.9,
      hypertensionPrevalence: 29.5,
      obesityRate: 28.3
    }
  }
];

export const getStateByName = (name: string): StateData | undefined => {
  return US_STATES.find(state => state.name === name);
};

export const getRegionalHealthData = (region: string) => {
  const statesInRegion = US_STATES.filter(state => state.region === region);
  if (statesInRegion.length === 0) return null;
  
  // Calculate regional averages
  const avgHealthData = {
    heartDiseasePrevalence: 0,
    cancerPrevalence: 0,
    diabetesPrevalence: 0,
    hypertensionPrevalence: 0,
    obesityRate: 0
  };
  
  statesInRegion.forEach(state => {
    avgHealthData.heartDiseasePrevalence += state.healthData.heartDiseasePrevalence;
    avgHealthData.cancerPrevalence += state.healthData.cancerPrevalence;
    avgHealthData.diabetesPrevalence += state.healthData.diabetesPrevalence;
    avgHealthData.hypertensionPrevalence += state.healthData.hypertensionPrevalence;
    avgHealthData.obesityRate += state.healthData.obesityRate;
  });
  
  Object.keys(avgHealthData).forEach(key => {
    avgHealthData[key as keyof typeof avgHealthData] /= statesInRegion.length;
  });
  
  return avgHealthData;
};
