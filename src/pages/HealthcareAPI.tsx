
import { Layout } from "@/components/layout/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HealthcareAPIDashboard } from "@/components/healthcare/HealthcareAPIDashboard";
import { DeidentificationService } from "@/components/healthcare/DeidentificationService";
import { FhirDataManager } from "@/components/healthcare/FhirDataManager";
import { DicomViewer } from "@/components/healthcare/DicomViewer";
import { HL7Manager } from "@/components/healthcare/HL7Manager";

export default function HealthcareAPI() {
  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Google Healthcare API</h1>
          <p className="page-description">
            Access healthcare data with industry-standard protocols and formats
          </p>
        </div>

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="mb-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="deidentification">De-identification</TabsTrigger>
            <TabsTrigger value="fhir">FHIR Data</TabsTrigger>
            <TabsTrigger value="dicom">DICOM Viewer</TabsTrigger>
            <TabsTrigger value="hl7">HL7v2 Messages</TabsTrigger>
          </TabsList>
          
          <TabsContent value="dashboard">
            <HealthcareAPIDashboard />
          </TabsContent>
          
          <TabsContent value="deidentification">
            <DeidentificationService />
          </TabsContent>
          
          <TabsContent value="fhir">
            <FhirDataManager />
          </TabsContent>
          
          <TabsContent value="dicom">
            <DicomViewer />
          </TabsContent>
          
          <TabsContent value="hl7">
            <HL7Manager />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
