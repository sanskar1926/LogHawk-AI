import { WelcomeSection } from "./components/WelcomeSection";
import { TopActionBar } from "./components/TopActionBar";
import { KpiCards } from "./components/KpiCards";
import { Charts } from "./components/Charts";
import { LiveActivityFeed } from "./components/LiveActivityFeed";
import { RecentIncidentsTable } from "./components/RecentIncidentsTable";
import { SystemHealth } from "./components/SystemHealth";
import { QuickStats } from "./components/QuickStats";
import { ThreatScore } from "./components/ThreatScore";
import { WorldMap } from "./components/WorldMap";
import { RightSidebar } from "./components/RightSidebar";

import { useDashboard } from "../../hooks/query/useDashboard";
import { AlertTriangle } from "lucide-react";

const Dashboard = () => {
  const { isError, error } = useDashboard();

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-[50vh] text-danger gap-4">
        <AlertTriangle className="w-12 h-12" />
        <h2 className="text-xl font-bold">Failed to load Dashboard Data</h2>
        <p className="text-secondary-text">{error instanceof Error ? error.message : "Backend unavailable"}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 overflow-x-hidden">
      {/* Top Welcome Section and Actions */}
      <div className="flex flex-col gap-4 border-b border-border/50 pb-6">
        <WelcomeSection />
        <TopActionBar />
      </div>

      {/* Quick Stats Mini Cards */}
      <QuickStats />

      {/* KPI Cards */}
      <KpiCards />

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column (Spans 3 on large screens) */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <Charts />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 h-full">
               <ThreatScore />
            </div>
            <div className="md:col-span-2">
               <WorldMap />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="md:col-span-2">
                <RecentIncidentsTable />
             </div>
             <div className="md:col-span-1">
                <LiveActivityFeed />
             </div>
          </div>
          
          <SystemHealth />
        </div>

        {/* Right Sidebar (Spans 1 on large screens) */}
        <div className="lg:col-span-1">
          <RightSidebar />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
