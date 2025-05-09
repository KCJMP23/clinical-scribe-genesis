
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionButton } from "@/components/ui/action-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult
} from "@hello-pangea/dnd";
import { PlusCircle, X, GripVertical, LayoutTemplate, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

export interface TemplateField {
  id: string;
  type: "text" | "number" | "date" | "select" | "checkbox" | "heading" | "divider" | "chart" | "patient_field";
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  patientField?: string;
  size?: "small" | "medium" | "large";
  chartType?: "bar" | "line" | "pie";
  dataSource?: string;
  [key: string]: any; // Add index signature to make compatible with Json type
}

export interface ReportTemplate {
  id?: string;
  name: string;
  description: string;
  fields: TemplateField[];
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

interface ReportTemplateBuilderProps {
  initialTemplate?: ReportTemplate;
  onSave?: (template: ReportTemplate) => void;
  onPreview?: (template: ReportTemplate) => void;
}

const FIELD_TYPES = [
  { value: "heading", label: "Heading" },
  { value: "text", label: "Text Field" },
  { value: "number", label: "Number Field" },
  { value: "date", label: "Date Field" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
  { value: "divider", label: "Divider" },
  { value: "chart", label: "Chart" },
  { value: "patient_field", label: "Patient Data" },
];

const PATIENT_FIELDS = [
  { value: "full_name", label: "Full Name" },
  { value: "date_of_birth", label: "Date of Birth" },
  { value: "age", label: "Age" },
  { value: "gender", label: "Gender" },
  { value: "mrn", label: "MRN" },
  { value: "diagnoses", label: "Diagnoses" },
  { value: "medications", label: "Medications" },
  { value: "allergies", label: "Allergies" },
  { value: "vitals", label: "Vital Signs" },
];

const CHART_TYPES = [
  { value: "bar", label: "Bar Chart" },
  { value: "line", label: "Line Chart" },
  { value: "pie", label: "Pie Chart" },
];

const DATA_SOURCES = [
  { value: "lab_results", label: "Lab Results" },
  { value: "vital_signs", label: "Vital Signs" },
  { value: "medications", label: "Medications" },
  { value: "conditions", label: "Conditions" },
];

export function ReportTemplateBuilder({ initialTemplate, onSave, onPreview }: ReportTemplateBuilderProps) {
  const [template, setTemplate] = useState<ReportTemplate>(
    initialTemplate || {
      name: "New Report Template",
      description: "Description of this report template",
      fields: []
    }
  );
  const [saving, setSaving] = useState<boolean>(false);
  const [fieldType, setFieldType] = useState<TemplateField["type"]>("text");
  const { toast } = useToast();
  const { user } = useAuth();

  // Handle adding a new field
  const handleAddField = () => {
    const newField: TemplateField = {
      id: `field-${Date.now()}`,
      type: fieldType,
      label: getDefaultLabel(fieldType),
      required: false
    };
    
    // Add additional field properties based on type
    switch (fieldType) {
      case "select":
        newField.options = ["Option 1", "Option 2", "Option 3"];
        break;
      case "patient_field":
        newField.patientField = "full_name";
        break;
      case "chart":
        newField.chartType = "bar";
        newField.dataSource = "lab_results";
        break;
    }
    
    setTemplate({
      ...template,
      fields: [...template.fields, newField]
    });
  };

  // Get default label based on field type
  const getDefaultLabel = (type: TemplateField["type"]): string => {
    switch (type) {
      case "heading":
        return "Section Heading";
      case "divider":
        return "Section Divider";
      case "patient_field":
        return "Patient Information";
      case "chart":
        return "Data Visualization";
      default:
        return `New ${type} field`;
    }
  };

  // Handle removing a field
  const handleRemoveField = (id: string) => {
    setTemplate({
      ...template,
      fields: template.fields.filter(field => field.id !== id)
    });
  };

  // Handle updating a field
  const handleFieldUpdate = (id: string, updatedProps: Partial<TemplateField>) => {
    setTemplate({
      ...template,
      fields: template.fields.map(field => 
        field.id === id ? { ...field, ...updatedProps } : field
      )
    });
  };

  // Handle drag and drop reordering
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    
    const items = Array.from(template.fields);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    setTemplate({
      ...template,
      fields: items
    });
  };

  // Save template to database
  const handleSaveTemplate = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "You need to be logged in to save templates.",
        variant: "destructive"
      });
      return;
    }
    
    if (!template.name.trim()) {
      toast({
        title: "Template name required",
        description: "Please provide a name for your report template.",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setSaving(true);
      
      const templateData = {
        name: template.name,
        description: template.description,
        fields: template.fields,
        user_id: user.id,
        updated_at: new Date().toISOString()
      };
      
      if (template.id) {
        // Update existing template - use filter_data as storage for the template fields
        const { error } = await supabase
          .from('saved_filters')
          .update({
            name: templateData.name,
            filter_data: {
              fields: JSON.parse(JSON.stringify(templateData.fields)), // Serialize to make compatible with Json type
              description: templateData.description
            },
            updated_at: new Date().toISOString()
          })
          .eq('id', template.id);
          
        if (error) throw error;
      } else {
        // Create new template - store as a saved_filter with type="report_template"
        const { data, error } = await supabase
          .from('saved_filters')
          .insert({
            name: templateData.name,
            filter_type: "report_template",
            user_id: user.id,
            filter_data: {
              fields: JSON.parse(JSON.stringify(templateData.fields)), // Serialize to make compatible with Json type
              description: templateData.description
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single();
          
        if (error) throw error;
        
        if (data) {
          setTemplate({
            ...template,
            id: data.id,
          });
        }
      }
      
      toast({
        title: "Template saved",
        description: "Your report template has been saved successfully.",
      });
      
      if (onSave) {
        onSave(template);
      }
    } catch (error: any) {
      console.error("Error saving template:", error);
      toast({
        title: "Failed to save template",
        description: error.message || "An unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  // Preview template
  const handlePreviewTemplate = () => {
    if (onPreview) {
      onPreview(template);
    }
  };

  // Render field configuration based on field type
  const renderFieldConfig = (field: TemplateField) => {
    switch (field.type) {
      case "heading":
        return (
          <div className="space-y-2">
            <Input 
              value={field.label} 
              onChange={(e) => handleFieldUpdate(field.id, { label: e.target.value })}
              placeholder="Section Heading" 
            />
            <Select
              value={field.size || "medium"}
              onValueChange={(value) => handleFieldUpdate(field.id, { size: value as "small" | "medium" | "large" })}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );
      case "select":
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <Label htmlFor={`label-${field.id}`}>Label</Label>
                <Input 
                  id={`label-${field.id}`}
                  value={field.label} 
                  onChange={(e) => handleFieldUpdate(field.id, { label: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`required-${field.id}`}>Required</Label>
                <Select
                  value={field.required ? "yes" : "no"}
                  onValueChange={(value) => handleFieldUpdate(field.id, { required: value === "yes" })}
                >
                  <SelectTrigger id={`required-${field.id}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Options (one per line)</Label>
              <textarea
                className="w-full h-20 p-2 border rounded-md"
                value={field.options?.join("\n")}
                onChange={(e) => handleFieldUpdate(field.id, { options: e.target.value.split("\n") })}
              />
            </div>
          </div>
        );
      case "patient_field":
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor={`label-${field.id}`}>Label</Label>
                <Input 
                  id={`label-${field.id}`}
                  value={field.label} 
                  onChange={(e) => handleFieldUpdate(field.id, { label: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`patient-field-${field.id}`}>Patient Field</Label>
                <Select
                  value={field.patientField}
                  onValueChange={(value) => handleFieldUpdate(field.id, { patientField: value })}
                >
                  <SelectTrigger id={`patient-field-${field.id}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PATIENT_FIELDS.map(option => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );
      case "chart":
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor={`label-${field.id}`}>Chart Title</Label>
                <Input 
                  id={`label-${field.id}`}
                  value={field.label} 
                  onChange={(e) => handleFieldUpdate(field.id, { label: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`chart-type-${field.id}`}>Chart Type</Label>
                <Select
                  value={field.chartType}
                  onValueChange={(value) => handleFieldUpdate(field.id, { chartType: value as "bar" | "line" | "pie" })}
                >
                  <SelectTrigger id={`chart-type-${field.id}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHART_TYPES.map(option => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor={`data-source-${field.id}`}>Data Source</Label>
              <Select
                value={field.dataSource}
                onValueChange={(value) => handleFieldUpdate(field.id, { dataSource: value })}
              >
                <SelectTrigger id={`data-source-${field.id}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DATA_SOURCES.map(option => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <Label htmlFor={`label-${field.id}`}>Label</Label>
                <Input 
                  id={`label-${field.id}`}
                  value={field.label} 
                  onChange={(e) => handleFieldUpdate(field.id, { label: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`required-${field.id}`}>Required</Label>
                <Select
                  value={field.required ? "yes" : "no"}
                  onValueChange={(value) => handleFieldUpdate(field.id, { required: value === "yes" })}
                >
                  <SelectTrigger id={`required-${field.id}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor={`placeholder-${field.id}`}>Placeholder</Label>
              <Input 
                id={`placeholder-${field.id}`}
                value={field.placeholder || ""} 
                onChange={(e) => handleFieldUpdate(field.id, { placeholder: e.target.value })}
              />
            </div>
          </div>
        );
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LayoutTemplate className="h-5 w-5 text-brand-bright-blue" />
          Report Template Builder
        </CardTitle>
        <CardDescription>
          Create customized report templates for patient data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="template-name">Template Name</Label>
              <Input 
                id="template-name"
                value={template.name} 
                onChange={(e) => setTemplate({...template, name: e.target.value})}
                placeholder="Enter template name" 
              />
            </div>
            <div>
              <Label htmlFor="template-description">Description</Label>
              <Input 
                id="template-description"
                value={template.description} 
                onChange={(e) => setTemplate({...template, description: e.target.value})}
                placeholder="Enter template description" 
              />
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">Template Fields</h3>
            <div className="flex items-center gap-2">
              <Select value={fieldType} onValueChange={(value) => setFieldType(value as TemplateField["type"])}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Field type" />
                </SelectTrigger>
                <SelectContent>
                  {FIELD_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAddField} size="sm" variant="outline">
                <PlusCircle className="h-4 w-4 mr-1" />
                Add Field
              </Button>
            </div>
          </div>

          <div className="border rounded-md p-1">
            {template.fields.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                <FileText className="h-8 w-8 mb-2 opacity-40" />
                <p>No fields added yet</p>
                <p className="text-sm">Add fields to build your report template</p>
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="fields">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-1"
                    >
                      {template.fields.map((field, index) => (
                        <Draggable key={field.id} draggableId={field.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="border rounded-md p-3 bg-background"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center">
                                  <div {...provided.dragHandleProps} className="mr-2 p-1 rounded hover:bg-muted cursor-grab">
                                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                  <span className="font-medium">
                                    {FIELD_TYPES.find(t => t.value === field.type)?.label || field.type}
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveField(field.id)}
                                  className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="pl-6">
                                {renderFieldConfig(field)}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t pt-4">
          <ActionButton
            color="secondary"
            onClick={handlePreviewTemplate}
            disabled={template.fields.length === 0}
          >
            Preview Template
          </ActionButton>
          <ActionButton
            isLoading={saving}
            loadingText="Saving..."
            onClick={handleSaveTemplate}
            disabled={template.name.trim() === ""}
          >
            Save Template
          </ActionButton>
        </div>
      </CardContent>
    </Card>
  );
}
