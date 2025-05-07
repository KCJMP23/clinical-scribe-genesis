
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// CORS headers for browser requests
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text } = await req.json();

    if (!text) {
      throw new Error("Text parameter is required");
    }

    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      throw new Error("OpenAI API key is not configured");
    }

    // Call OpenAI API to extract clinical entities
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a clinical NLP system that extracts medical entities from clinical notes. 
            Extract the following entity types:
            - PROBLEM (medical conditions, diagnoses, symptoms)
            - TEST (diagnostic procedures, lab tests)
            - TREATMENT (therapies, interventions)
            - MEDICATION (drugs, dosages)
            - ANATOMY (body parts, organs)
            - PROCEDURE (surgical or medical procedures)
            - DEVICE (medical devices)
            
            For each entity, return:
            - The entity type (from the list above)
            - The exact word or phrase (as it appears in the text)
            - The start and end character indices in the original text
            - A confidence score (between 0 and 1)
            
            Format the entities as a JSON array.`
          },
          {
            role: "user",
            content: text,
          }
        ],
        temperature: 0.1,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const parsed = JSON.parse(content);
    
    // Process the entities to ensure they have all required fields and add an index
    const entities = Array.isArray(parsed.entities) ? parsed.entities.map((entity: any, index: number) => ({
      ...entity,
      index,
      start: typeof entity.start === 'number' ? entity.start : 0,
      end: typeof entity.end === 'number' ? entity.end : 0,
      score: typeof entity.score === 'number' ? entity.score : 0.95, // Default high confidence if not provided
    })) : [];

    return new Response(
      JSON.stringify({ entities }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error extracting clinical entities:", error);
    return new Response(
      JSON.stringify({ error: String(error) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
