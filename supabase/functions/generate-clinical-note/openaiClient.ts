
import { OpenAIError, corsHeaders } from "./utils.ts";

/**
 * Generate clinical note content using OpenAI
 */
export async function generateNoteWithOpenAI(
  systemPrompt: string, 
  userMessage: string, 
  apiKey: string
): Promise<string> {
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        frequency_penalty: 0.5, // Add some variability to avoid repetitive phrasing
        presence_penalty: 0.3   // Encourage diverse content
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new OpenAIError(`OpenAI API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new OpenAIError("Unexpected response format from OpenAI");
    }

    return data.choices[0].message.content;
  } catch (error) {
    if (error instanceof OpenAIError) {
      throw error;
    }
    throw new OpenAIError(`OpenAI API error: ${error.message}`);
  }
}
