import { Card, CardContent } from "../../../components/ui/Card";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";
import type { ThreatIntelData } from "../types";
import { cn } from "../../../lib/utils";

export const ThreatMetrics = ({ data }: { data: ThreatIntelData['metrics'] }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
      {data.map((metric, i) => (
        <Card key={i} className="bg-card hover:bg-card/80 transition-colors">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <span className="text-sm font-medium text-secondary-text">{metric.label}</span>
              {metric.trend === "Stable" ? (
                <Activity className="h-4 w-4 text-secondary-text" />
              ) : metric.isPositive ? (
                <TrendingDown className="h-4 w-4 text-success" />
              ) : (
                <TrendingUp className="h-4 w-4 text-destructive" />
              )}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-text">{metric.value}</span>
              <span className={cn(
                "text-xs font-medium",
                metric.trend === "Stable" ? "text-secondary-text" :
                metric.isPositive ? "text-success" : "text-destructive"
              )}>
                {metric.trend}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
