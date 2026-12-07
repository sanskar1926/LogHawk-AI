import { PageContainer } from "../../layout/PageContainer";
import { useInvestigation } from "../../hooks/query/useInvestigation";
import { Loader2, AlertCircle } from "lucide-react";

import { InvestigationSummary } from "./components/InvestigationSummary";
import { CaseDetails } from "./components/CaseDetails";
import { EvidencePanel } from "./components/EvidencePanel";
import { InvestigationTimeline } from "./components/InvestigationTimeline";
import { CorrelationGraph } from "./components/CorrelationGraph";
import { AnalystNotes } from "./components/AnalystNotes";
import { RelatedIncidents } from "./components/RelatedIncidents";
import { SidebarActions } from "./components/SidebarActions";

export default function Investigation() {
  const { data: response, isLoading, isError } = useInvestigation();

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageContainer>
    );
  }

  if (isError || !response?.data) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center h-[60vh] text-destructive">
          <AlertCircle className="h-12 w-12 mb-4 opacity-80" />
          <h2 className="text-xl font-bold">Failed to load investigation</h2>
          <p className="text-secondary-text mt-2">Please check your connection and try again.</p>
        </div>
      </PageContainer>
    );
  }

  const data = response.data;

  return (
    <PageContainer>
      <InvestigationSummary summary={data.summary} />
      
      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0 space-y-6">
          <CaseDetails details={data.caseDetails} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InvestigationTimeline timeline={data.timeline} />
            <EvidencePanel evidence={data.evidence} />
          </div>

          <CorrelationGraph graph={data.correlationGraph} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalystNotes />
            <RelatedIncidents incidents={data.relatedIncidents} />
          </div>
        </div>

        <div className="w-full xl:w-80 flex-shrink-0">
          <div className="sticky top-6">
            <SidebarActions actions={data.recommendedActions} />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
