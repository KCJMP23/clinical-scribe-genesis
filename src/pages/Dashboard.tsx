
import { Layout } from "@/components/layout/Layout";
import { QuickStats } from "@/components/dashboard/QuickStats";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { QuickActions } from "@/components/dashboard/QuickActions";

export default function Dashboard() {
  return (
    <Layout>
      <div className="page-container max-w-full">
        <div className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-description">
            Overview of your clinical notes generation activity
          </p>
        </div>
        
        <div className="space-y-6">
          <QuickStats />
          
          <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
            <div className="md:col-span-2">
              <RecentActivity />
            </div>
            <div className="md:col-span-1">
              <QuickActions />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
