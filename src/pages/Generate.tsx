
import { Layout } from "@/components/layout/Layout";
import { GenerateForm } from "@/components/generate/GenerateForm";

export default function Generate() {
  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Generate Clinical Data</h1>
          <p className="page-description">
            Configure and generate synthetic patient data and clinical notes
          </p>
        </div>
        
        <GenerateForm />
      </div>
    </Layout>
  );
}
