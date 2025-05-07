
import { Layout } from "@/components/layout/Layout";

export function PatientNotFound() {
  return (
    <Layout>
      <div className="container py-8 flex justify-center items-center">
        <div className="text-center">
          <h2 className="text-xl font-bold">Patient Not Found</h2>
          <p className="text-muted-foreground mt-2">
            The patient record you're looking for doesn't exist or you don't have permission to view it.
          </p>
        </div>
      </div>
    </Layout>
  );
}
