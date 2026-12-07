import { Card, CardContent } from "../../../components/ui/Card";
import type { ThreatIntelData } from "../types";

export const TopSummary = ({ data }: { data: ThreatIntelData['topSummary'] }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 animate-in fade-in slide-in-from-top-4 duration-700">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text">Threat Intelligence Center</h1>
        <p className="text-secondary-text mt-1">Real-time threat overview and attacker intelligence</p>
      </div>
      <div className="flex gap-4">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 flex flex-col justify-center items-center">
            <span className="text-xs text-secondary-text font-medium uppercase tracking-wider mb-1">Current Threat Level</span>
            <span className="text-xl font-bold text-destructive">{data.threatLevel}</span>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 flex flex-col justify-center items-center">
            <span className="text-xs text-secondary-text font-medium uppercase tracking-wider mb-1">Today's Threats</span>
            <span className="text-xl font-bold text-primary">{data.todayThreatCount}</span>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 flex flex-col justify-center items-center">
            <span className="text-xs text-secondary-text font-medium uppercase tracking-wider mb-1">Last Updated</span>
            <span className="text-sm font-medium text-text">{new Date(data.lastUpdated).toLocaleTimeString()}</span>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
