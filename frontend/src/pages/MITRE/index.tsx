import { useState } from "react";
import { PageContainer } from "../../layout/PageContainer";
import { useMITREData } from "../../hooks/query/useMITREData";
import { TopSummary } from "./components/TopSummary";
import { CoverageMetrics } from "./components/CoverageMetrics";
import { InteractiveMatrix } from "./components/InteractiveMatrix";
import { TechniqueExplorer } from "./components/TechniqueExplorer";
import { TechniqueDetailsDrawer } from "./components/TechniqueDetailsDrawer";
import { DetectionCoverage } from "./components/DetectionCoverage";
import { ThreatMapping } from "./components/ThreatMapping";
import { BottomAnalytics } from "./components/BottomAnalytics";
import { SidebarPanel } from "./components/SidebarPanel";
import { Loader2, AlertCircle } from "lucide-react";


export default function MITRE() {
  const { data: response, isLoading, isError } = useMITREData();
  const [selectedTechniqueId, setSelectedTechniqueId] = useState<string | null>(null);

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
          <h2 className="text-xl font-bold">Failed to load MITRE Intelligence</h2>
          <p className="text-secondary-text mt-2">Please check your connection and try again.</p>
        </div>
      </PageContainer>
    );
  }

  const data = response.data;
  
  const selectedTechnique = selectedTechniqueId 
    ? data.techniques.find((t: any) => t.id === selectedTechniqueId) || null
    : null;

  return (
    <PageContainer>
      <TopSummary data={data.topSummary} />
      
      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <CoverageMetrics data={data.coverageMetrics} />
          
          <div onClick={(e) => {
            const target = e.target as HTMLElement;
            const techniqueCard = target.closest('[title]');
            if (techniqueCard) {
              const title = techniqueCard.getAttribute('title');
              const technique = data.techniques.find((t: any) => t.name === title);
              if (technique) {
                setSelectedTechniqueId(technique.id);
              }
            }
          }}>
            <InteractiveMatrix data={data.matrix} />
          </div>

          <div onClick={(e) => {
            const target = e.target as HTMLElement;
            const row = target.closest('tr');
            if (row && row.children.length > 0) {
              const firstCell = row.children[0] as HTMLElement;
              const id = firstCell.textContent;
              if (id && id.startsWith('T')) {
                setSelectedTechniqueId(id);
              }
            }
          }}>
            <TechniqueExplorer data={data.techniques} />
          </div>

          <DetectionCoverage data={data.detectionCoverage} />
          
          <ThreatMapping data={data.threatMapping} />
          
          <BottomAnalytics data={data.analytics} />
        </div>

        <div className="w-full xl:w-80 flex-shrink-0">
          <div className="sticky top-6">
            <SidebarPanel data={data.sidebar} />
          </div>
        </div>
      </div>

      <TechniqueDetailsDrawer 
        technique={selectedTechnique}
        isOpen={!!selectedTechnique}
        onClose={() => setSelectedTechniqueId(null)}
      />
    </PageContainer>
  );
}
