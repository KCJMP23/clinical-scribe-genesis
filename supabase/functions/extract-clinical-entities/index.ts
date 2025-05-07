
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const HUGGING_FACE_API_KEY = Deno.env.get('HUGGING_FACE_ACCESS_TOKEN');

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse request data
    const { text } = await req.json();
    
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'No text provided for entity extraction' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // If we have a Hugging Face API key, use their inference API for better models
    if (HUGGING_FACE_API_KEY) {
      // Call the Hugging Face inference API for clinical NER
      const response = await fetch('https://api-inference.huggingface.co/models/bvanaken/clinical-assertion-negation-biobert', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HUGGING_FACE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: text.slice(0, 5000) }), // Truncate to avoid token limits
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Hugging Face API error: ${JSON.stringify(error)}`);
      }

      const result = await response.json();
      
      // Format the entities for our UI
      const entities = Array.isArray(result) ? formatHuggingFaceEntities(result) : [];
      
      return new Response(
        JSON.stringify({ entities }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      // Without a Hugging Face key, use a simpler regex-based extraction
      const entities = extractEntitiesWithRegex(text);
      
      return new Response(
        JSON.stringify({ entities }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error: any) {
    console.error('Error during entity extraction:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An error occurred during entity extraction' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

/**
 * Format entities from the Hugging Face API response
 */
function formatHuggingFaceEntities(apiResponse: any[]): any[] {
  const entities: any[] = [];
  let index = 0;
  
  apiResponse.forEach((item) => {
    if (item?.entity_group && item?.word && item?.entity_group !== 'O') {
      entities.push({
        entity: mapEntityType(item.entity_group),
        word: item.word,
        score: item.score || 0,
        index: index++,
        start: item.start,
        end: item.end
      });
    }
  });
  
  return entities;
}

/**
 * Map entity types to standardized format
 */
function mapEntityType(entityType: string): string {
  const typeMap: Record<string, string> = {
    'PROBLEM': 'PROBLEM',
    'DX': 'PROBLEM',
    'DIAGNOSIS': 'PROBLEM',
    'CONDITION': 'PROBLEM',
    'SYMPTOM': 'PROBLEM',
    'TEST': 'TEST',
    'PROCEDURE': 'PROCEDURE',
    'TREATMENT': 'TREATMENT',
    'DRUG': 'MEDICATION',
    'MEDICATION': 'MEDICATION',
    'MED': 'MEDICATION',
    'ANATOMY': 'ANATOMY',
    'BODY': 'ANATOMY',
  };
  
  const normalized = entityType.toUpperCase();
  return typeMap[normalized] || normalized;
}

/**
 * Extract entities using regex patterns when no ML model is available
 */
function extractEntitiesWithRegex(text: string): any[] {
  const entities: any[] = [];
  let index = 0;
  
  // Define common medical terminology patterns
  const patterns = [
    { entity: 'MEDICATION', pattern: /\b(?:aspirin|lisinopril|metoprolol|furosemide|metformin|atorvastatin|albuterol|insulin|warfarin|prednisone|gabapentin|hydrochlorothiazide|omeprazole|amlodipine)\b/gi },
    { entity: 'PROBLEM', pattern: /\b(?:hypertension|diabetes|asthma|COPD|CHF|CAD|depression|anxiety|pneumonia|UTI|fracture|stroke|MI|seizure|arthritis)\b/gi },
    { entity: 'TEST', pattern: /\b(?:CBC|BMP|CMP|A1C|MRI|CT scan|ultrasound|x-ray|ECG|EKG|echo|stress test|colonoscopy)\b/gi },
    { entity: 'ANATOMY', pattern: /\b(?:heart|lung|kidney|liver|spleen|brain|colon|stomach|pancreas|thyroid|chest|abdomen|spine)\b/gi },
    { entity: 'PROCEDURE', pattern: /\b(?:surgery|intubation|IV|catheter|biopsy|resection|amputation|transplant|injection|aspiration)\b/gi }
  ];
  
  patterns.forEach(({ entity, pattern }) => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      entities.push({
        entity,
        word: match[0],
        score: 0.8,  // Default confidence score for regex matches
        index: index++,
        start: match.index,
        end: match.index + match[0].length
      });
    }
  });
  
  return entities;
}
