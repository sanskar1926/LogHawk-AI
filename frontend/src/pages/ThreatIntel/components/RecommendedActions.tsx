import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { ShieldCheck, ArrowRight } from "lucide-react";
import type { ThreatIntelData } from "../types";

export const RecommendedActions = ({ actions }: { actions: ThreatIntelData['recommendedActions'] }) => {
  return (
    <Card className="h-full animate-in fade-in duration-700 delay-600">
      <CardHeader className="border-b border-border/50 pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          Recommended Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ul className="divide-y divide-border/50">
          {actions.map((action, i) => (
            <li key={i} className="flex items-start gap-3 p-4 hover:bg-white/5 transition-colors cursor-pointer group">
              <div className="mt-0.5 bg-primary/20 p-1 rounded-full text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <ArrowRight className="h-3 w-3" />
              </div>
              <p className="text-sm text-text leading-snug">{action}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};
