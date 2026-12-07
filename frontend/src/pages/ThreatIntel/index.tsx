import { useThreatIntelData } from "../../hooks/query";
import { TopSummary } from "./components/TopSummary";
import { ThreatMetrics } from "./components/ThreatMetrics";
import { AttackSourceAnalysis } from "./components/AttackSourceAnalysis";
import { IOCIntelligence } from "./components/IOCIntelligence";
import { TopAttackers } from "./components/TopAttackers";
import { ThreatTimeline } from "./components/ThreatTimeline";
import { ThreatDistribution } from "./components/ThreatDistribution";
import { RiskScorePanel } from "./components/RiskScorePanel";
import { RecommendedActions } from "./components/RecommendedActions";

export default function ThreatIntel() {
  const { data, isLoading, isError } = useThreatIntelData();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4 text-secondary-text">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-current border-t-transparent" />
          <p>Loading Threat Intelligence Data...</p>
        </div>
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="flex flex-col items-center gap-2 text-destructive">
          <p className="font-medium text-lg">Failed to load Threat Intelligence</p>
          <p className="text-sm text-secondary-text">Please try again later.</p>
        </div>
      </div>
    );
  }

  const threatData = data.data;

  return (
    <div className="min-h-screen p-4 md:p-6 space-y-6">
      <TopSummary data={threatData.topSummary} />
      <ThreatMetrics data={threatData.metrics} />
      <AttackSourceAnalysis data={threatData.sourceAnalysis} />
      <IOCIntelligence data={threatData.iocs} />
      <TopAttackers data={threatData.topAttackers} />
      <ThreatTimeline data={threatData.timeline} />
      
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="xl:col-span-2">
          <ThreatDistribution data={threatData.distribution} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">
          <RiskScorePanel />
          <RecommendedActions actions={threatData.recommendedActions} />
        </div>
      </div>
    </div>
  );
}
