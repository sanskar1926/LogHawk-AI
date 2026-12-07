import { Card, CardContent } from "../../../components/ui/Card";
import type { MITREData } from "../types";

export const TopSummary = ({ data }: { data: MITREData['topSummary'] }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 animate-in fade-in slide-in-from-top-4 duration-700">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text">MITRE ATT&CK Intelligence Center</h1>
        <p className="text-secondary-text mt-1">Analyze adversary techniques, tactics and detection coverage.</p>
      </div>
      <div className="flex gap-4">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 flex flex-col justify-center items-center">
            <span className="text-xs text-secondary-text font-medium uppercase tracking-wider mb-1">Observed</span>
            <span className="text-xl font-bold text-primary">{data.observedTechniques}</span>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 flex flex-col justify-center items-center">
            <span className="text-xs text-secondary-text font-medium uppercase tracking-wider mb-1">High-Risk</span>
            <span className="text-xl font-bold text-destructive">{data.highRiskTechniques}</span>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 flex flex-col justify-center items-center">
            <span className="text-xs text-secondary-text font-medium uppercase tracking-wider mb-1">Coverage</span>
            <span className="text-xl font-bold text-success">{data.detectionCoverage}%</span>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
