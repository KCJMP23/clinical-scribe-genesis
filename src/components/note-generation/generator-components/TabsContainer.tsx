
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BasicTab } from "./BasicTab";
import { TemplatesTab } from "./TemplatesTab";
import { AdvancedTab } from "./AdvancedTab";
import { NoteTemplate } from "@/services/NoteTemplateService";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

interface TabsContainerProps {
  selectedNoteType: string;
  onNoteTypeChange: (noteType: string) => void;
  useAdvancedOptions: boolean;
  onAdvancedOptionsChange: (value: boolean) => void;
  customInstructions: string;
  onCustomInstructionsChange: (value: string) => void;
  selectedTemplate: NoteTemplate | null;
  onSelectTemplate: (template: NoteTemplate) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  patientId: string;
}

export function TabsContainer({
  selectedNoteType,
  onNoteTypeChange,
  useAdvancedOptions,
  onAdvancedOptionsChange,
  customInstructions,
  onCustomInstructionsChange,
  selectedTemplate,
  onSelectTemplate,
  isGenerating,
  onGenerate,
  patientId
}: TabsContainerProps) {
  const [activeTab, setActiveTab] = useState("basic");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate Clinical Note</CardTitle>
        <CardDescription>
          Create an AI-generated clinical note for this patient
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic">
            <BasicTab 
              selectedNoteType={selectedNoteType}
              onNoteTypeChange={onNoteTypeChange}
              useAdvancedOptions={useAdvancedOptions}
              onAdvancedOptionsChange={onAdvancedOptionsChange}
              isGenerating={isGenerating}
              onGenerate={onGenerate}
            />
          </TabsContent>
          
          <TabsContent value="templates">
            <TemplatesTab 
              selectedTemplate={selectedTemplate}
              onSelectTemplate={onSelectTemplate}
              selectedNoteType={selectedNoteType}
              isGenerating={isGenerating}
              onGenerate={onGenerate}
            />
          </TabsContent>
          
          <TabsContent value="advanced">
            <AdvancedTab 
              customInstructions={customInstructions}
              onCustomInstructionsChange={onCustomInstructionsChange}
              selectedNoteType={selectedNoteType}
              isGenerating={isGenerating}
              onGenerate={onGenerate}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
