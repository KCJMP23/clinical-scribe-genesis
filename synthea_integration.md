
# Synthea Integration Guide

## Overview

This document provides a step-by-step guide for integrating Synthea, an open-source synthetic patient generator, into your clinical notes application. Synthea creates realistic but completely fictional patient data for development, testing, and training purposes.

## Table of Contents

1. [Introduction to Synthea](#introduction-to-synthea)
2. [Architecture Overview](#architecture-overview)
3. [Setting Up Synthea](#setting-up-synthea)
4. [Configuring the Supabase Edge Function](#configuring-the-supabase-edge-function)
5. [Frontend Integration](#frontend-integration)
6. [Data Processing Pipeline](#data-processing-pipeline)
7. [Fallback Mechanism](#fallback-mechanism)
8. [Testing and Troubleshooting](#testing-and-troubleshooting)
9. [Advanced Customization](#advanced-customization)
10. [References and Resources](#references-and-resources)

## Introduction to Synthea

Synthea™ is an open-source synthetic patient generator that models the medical history of synthetic patients. Using Synthea, you can generate realistic patient data without compromising patient privacy or security.

### Key Features

- Generation of complete, synthetic patient histories
- Population-level statistics based on real-world demographics
- Support for various export formats (FHIR, C-CDA)
- Configurable disease modules and population characteristics
- No real patient data is used or compromised

## Architecture Overview

The integration architecture consists of several components:

1. **Synthea Service**: A standalone service that runs the Synthea generator
2. **Supabase Edge Function**: Handles communication between the frontend and Synthea
3. **Database**: Stores the generated patient data
4. **Frontend Application**: Provides the user interface for generating and viewing data

```
┌───────────┐       ┌──────────────┐       ┌────────────┐
│  Frontend │──────▶│ Edge Function│──────▶│  Synthea   │
│ Application│◀─────│   (Supabase) │◀─────│  Service   │
└───────────┘       └──────────────┘       └────────────┘
       ▲                    ▲
       │                    │
       ▼                    ▼
  ┌─────────────────────────────┐
  │          Database           │
  │        (Supabase)           │
  └─────────────────────────────┘
```

## Setting Up Synthea

### Prerequisites

- Java Runtime Environment (JRE) 1.8 or later
- At least 4GB of RAM for running Synthea
- Docker (optional, for containerized deployment)

### Installation Steps

1. **Clone the Synthea Repository**
   ```bash
   git clone https://github.com/synthetichealth/synthea.git
   cd synthea
   ```

2. **Build Synthea**
   ```bash
   ./gradlew build
   ```

3. **Create a Configuration File**
   Create a `synthea.properties` file based on the example provided in the repository.

4. **Set Up as a Service**
   
   Option 1: Using Docker
   ```bash
   # Create a Dockerfile
   cat > Dockerfile << 'EOF'
   FROM openjdk:11-jre-slim
   WORKDIR /app
   COPY . /app
   EXPOSE 7777
   CMD ["java", "-jar", "build/libs/synthea-with-dependencies.jar"]
   EOF
   
   # Build and run the Docker image
   docker build -t synthea-service .
   docker run -p 7777:7777 synthea-service
   ```
   
   Option 2: As a Standalone Service
   Create a wrapper script that exposes Synthea as a REST API service.

5. **Verify Installation**
   ```bash
   # Generate a test patient
   java -jar build/libs/synthea-with-dependencies.jar -p 1
   ```

### API Endpoints

Create a simple REST API wrapper around Synthea with the following endpoints:

- `POST /generate`: Generates patient data based on provided parameters
- `GET /status`: Returns the status of the Synthea service

## Configuring the Supabase Edge Function

### Environment Configuration

Set the following environment variables in your Supabase project:

- `SYNTHEA_SERVICE_URL`: URL of your Synthea service
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: The service role key for your Supabase project

### Edge Function Implementation

The `generate-synthetic-data` edge function serves as a bridge between your frontend and the Synthea service. Key responsibilities include:

1. Validating input parameters
2. Transforming frontend parameters into Synthea CLI arguments
3. Calling the Synthea service
4. Processing and storing the generated data
5. Providing fallback functionality if Synthea is unavailable

### Tables Required in Supabase

Ensure the following tables exist in your Supabase database:

- `patients`: Stores basic patient information
- `conditions`: Stores patient conditions/diagnoses
- `medications`: Stores prescribed medications
- `labs`: Stores laboratory test results
- `imaging`: Stores imaging study results
- `medical_notes`: Stores clinical notes

## Frontend Integration

### User Interface Components

Implement the following UI components:

1. **Generator Form**: Allows users to specify parameters
   - Location (state or city)
   - Number of records to generate
   - Output format (FHIR, C-CDA)
   - Types of data to include (notes, labs, imaging, etc.)

2. **Status Indicator**: Shows the status of the Synthea service (available/unavailable)

3. **Progress Tracker**: Shows generation progress

4. **Results Display**: Shows generated patients and allows navigation to details

### Example API Calls

```typescript
// Check Synthea status
const checkSyntheaStatus = async () => {
  const { data, error } = await supabase.functions.invoke('generate-synthetic-data', {
    body: { action: 'status' }
  });
  
  if (!error && data?.status === 'available') {
    setSyntheaStatus('available');
  } else {
    setSyntheaStatus('unavailable');
  }
};

// Generate data
const generateData = async (params) => {
  const { data, error } = await supabase.functions.invoke('generate-synthetic-data', {
    body: params
  });
  
  if (error) {
    // Handle error
  } else {
    // Process results
  }
};
```

## Data Processing Pipeline

The following pipeline processes Synthea output and stores it in your database:

1. **Data Generation**: Synthea produces patient data in FHIR or C-CDA format

2. **Data Transformation**: The edge function transforms the output format into database structures

3. **Data Enrichment**: Additional data (like clinical notes) may be generated based on the patient data

4. **Data Storage**: Transformed data is stored in the appropriate database tables

5. **Result Return**: A summary of generated patients is returned to the frontend

### Patient Data Processing Functions

Implement these processing functions in the edge function:

- `extractPatientInfo`: Extracts basic patient information from Synthea output
- `processConditions`: Processes and stores patient conditions
- `processMedications`: Processes and stores medications
- `processLabs`: Processes and stores laboratory results
- `processImaging`: Processes and stores imaging studies
- `generatePatientNotes`: Generates clinical notes based on patient data

## Fallback Mechanism

The integration includes a fallback mechanism for when the Synthea service is unavailable:

1. **Detection**: The edge function tries to call the Synthea service and detects failure
2. **Mock Data Generation**: If Synthea is unavailable, mock data is generated instead
3. **User Notification**: Users are informed that fallback mode is being used
4. **Consistent Interface**: The same data structure is returned regardless of the data source

### Mock Data Generation Functions

Implement these mock data generators in the edge function:

- `generateMockPatients`: Creates basic patient records
- `generatePatientConditions`: Creates realistic health conditions
- `generatePatientMedications`: Creates medication records
- `generatePatientLabs`: Creates laboratory test results
- `generatePatientImaging`: Creates imaging study records
- `generatePatientNotes`: Creates clinical notes

## Testing and Troubleshooting

### Testing Your Integration

1. **Start Synthea Service**: Ensure your Synthea service is running
2. **Check Status**: Use the dashboard to verify that the service is available
3. **Generate Test Data**: Generate a small number of records
4. **Verify Database**: Check that records are properly stored in the database
5. **Test Fallback**: Temporarily shut down the Synthea service and verify that fallback works

### Common Issues and Solutions

1. **Connection Issues**:
   - Check that the Synthea service URL is correct
   - Verify network connectivity between the edge function and Synthea
   - Check Synthea service logs for errors

2. **Data Generation Issues**:
   - Verify that Synthea has enough memory allocated
   - Check for valid parameters (location, format, etc.)
   - Examine edge function logs for transformation errors

3. **Database Issues**:
   - Verify database table structures
   - Check for schema validation errors
   - Ensure the edge function has appropriate database permissions

## Advanced Customization

### Customizing Synthea Output

1. **Module Selection**: Choose which Synthea modules to enable for specific conditions
2. **Custom Modules**: Develop custom disease modules for specific scenarios
3. **Population Configuration**: Adjust demographic distributions to match target populations

### Scaling the Integration

1. **Batch Processing**: Implement batch processing for larger data generation requests
2. **Parallel Processing**: Process multiple patients simultaneously
3. **Background Jobs**: Use background processing for large generation tasks

### Enhancing Generated Notes

1. **Template Customization**: Modify note templates for different clinical contexts
2. **Integration with LLMs**: Use language models to enhance note realism
3. **Specialty-Specific Templates**: Create templates for different medical specialties

## References and Resources

- [Synthea GitHub Repository](https://github.com/synthetichealth/synthea)
- [Synthea Wiki and Documentation](https://github.com/synthetichealth/synthea/wiki)
- [FHIR Standard Documentation](https://www.hl7.org/fhir/)
- [C-CDA Implementation Guide](http://www.hl7.org/implement/standards/product_brief.cfm?product_id=492)
- [Supabase Edge Functions Documentation](https://supabase.com/docs/guides/functions)

## Appendix: Example Configurations

### Example Synthea Properties

```properties
# Population demographics
generate.demographics.default_file = src/main/resources/geography/demographics.csv

# Generation customization
generate.only.alive_patients = false
generate.max_attempts_to_keep_patient = 10

# Export configuration
exporter.fhir.export = true
exporter.fhir.transaction_bundle = true
exporter.ccda.export = false

# Output customization
exporter.clinical_note.export = true
```

### Example Docker Compose

```yaml
version: '3'
services:
  synthea:
    build: ./synthea
    ports:
      - "7777:7777"
    volumes:
      - ./output:/app/output
    environment:
      - JAVA_OPTS=-Xmx4g

  supabase:
    image: supabase/supabase
    ports:
      - "54321:54321"
    environment:
      - SYNTHEA_SERVICE_URL=http://synthea:7777
```

---

This integration guide provides a comprehensive approach to incorporating Synthea into your clinical notes application. By following these steps, you can generate realistic patient data for development and testing while maintaining a fallback mechanism for reliability.
