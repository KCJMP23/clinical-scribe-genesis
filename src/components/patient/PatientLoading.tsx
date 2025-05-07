
import { Layout } from "@/components/layout/Layout";

export function PatientLoading() {
  return (
    <Layout>
      <div className="container py-8 flex justify-center items-center">
        <div className="text-center">
          <div className="text-lg font-medium">Loading patient data...</div>
        </div>
      </div>
    </Layout>
  );
}
