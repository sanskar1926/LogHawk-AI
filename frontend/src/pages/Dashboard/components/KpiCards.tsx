import { Card } from "../../../components/ui/Card";
import { TrendingUp, TrendingDown, ArrowUpRight } from "lucide-react";
import { useDashboard } from "../../../hooks/query/useDashboard";
import { cn } from "../../../lib/utils";
import { useNavigate } from "react-router-dom";

export const KpiCards = () => {
  const { data, isLoading } = useDashboard();
  const navigate = useNavigate();
  if (isLoading || !data) return null;
  
  const mockKpis = data.kpis;

  const handleCardClick = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("critical")) {
      navigate("/incidents?severity=critical");
    } else if (l.includes("high")) {
      navigate("/incidents?severity=high");
    } else if (l.includes("health")) {
      navigate("/live");
    } else {
      navigate("/incidents");
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {mockKpis.map((kpi) => (
        <Card 
          key={kpi.id} 
          onClick={() => handleCardClick(kpi.label)}
          className="group hover:border-primary/80 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 cursor-pointer"
          title={`Click to filter incidents by ${kpi.label}`}
        >
          <div className="p-5">
            <div className="flex items-start justify-between mb-2">
              <span className="text-sm font-medium text-secondary-text group-hover:text-text transition-colors">{kpi.label}</span>
              <div className="p-2 bg-sidebar rounded-md border border-border group-hover:bg-primary/20 group-hover:text-primary group-hover:border-primary/40 transition-colors">
                <ArrowUpRight className="h-4 w-4 text-secondary-text group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-2xl font-bold tracking-tight text-text group-hover:text-primary transition-colors">{kpi.value}</h3>
              <span
                className={cn(
                  "flex items-center text-xs font-semibold",
                  kpi.isPositive ? "text-success" : "text-danger",
                  kpi.trend === "Active" && "text-primary"
                )}
              >
                {kpi.trend !== "Active" && (
                  kpi.isPositive ? <TrendingDown className="h-3 w-3 mr-1" /> : <TrendingUp className="h-3 w-3 mr-1" />
                )}
                {kpi.trend}
              </span>
            </div>
            <p className="text-xs text-secondary-text mt-2 opacity-80">{kpi.description}</p>
          </div>
        </Card>
      ))}
    </div>
  );
};

