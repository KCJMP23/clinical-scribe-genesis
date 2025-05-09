
import { supabase } from "@/integrations/supabase/client";
import { NoteTemplate } from "@/services/NoteTemplateService";
import { useToast } from "@/hooks/use-toast";

interface GenerateNoteParams {
  patientId: string;
  noteType: string;
  detailLevel?: string;
  template?: NoteTemplate | null;
  customInstructions?: string;
}

/**
 * Send a request to generate a clinical note
 */
export async function generateNoteRequest({
  patientId,
  noteType,
  detailLevel = "medium",
  template = null,
  customInstructions = ""
}: GenerateNoteParams): Promise<any> {
  // Prepare the request payload
  const requestPayload: any = {
    patientId,
    noteType,
    detailLevel
  };
  
  // Add template information if selected
  if (template) {
    requestPayload.template = {
      id: template.id,
      name: template.name
    };
  }
  
  // Add advanced options if provided
  if (customInstructions.trim()) {
    requestPayload.customInstructions = customInstructions.trim();
  }
  
  // Call the edge function
  const { data, error } = await supabase.functions.invoke("generate-clinical-note", {
    body: requestPayload,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data;
}
