import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import type { MITREData } from "../types";
import { cn } from "../../../lib/utils";

export const InteractiveMatrix = ({ data }: { data: MITREData['matrix'] }) => {
  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-200 overflow-hidden">
      <CardHeader className="border-b border-border/50 bg-card/40">
        <CardTitle className="text-lg">Interactive ATT&CK Matrix</CardTitle>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <div className="flex w-max min-w-full divide-x divide-border/50">
          {data.tactics.map((tactic) => (
            <div key={tactic.id} className="w-[200px] flex-shrink-0">
              <div className="p-3 bg-white/5 border-b border-border/50 font-medium text-sm text-text text-center sticky top-0">
                {tactic.name}
              </div>
              <div className="p-2 space-y-2">
                {tactic.techniques.map((tech) => (
                  <div
                    key={tech.id}
                    className={cn(
                      "p-2 text-xs rounded border transition-all cursor-pointer hover:-translate-y-0.5",
                      tech.status === 'Critical' ? "bg-destructive/10 border-destructive/30 text-destructive hover:bg-destructive/20" :
                      tech.status === 'Observed' ? "bg-warning/10 border-warning/30 text-warning hover:bg-warning/20" :
                      tech.status === 'Detected' ? "bg-success/10 border-success/30 text-success hover:bg-success/20" :
                      "bg-white/5 border-white/10 text-secondary-text hover:bg-white/10"
                    )}
                    title={tech.name}
                  >
                    <div className="font-mono mb-1 opacity-70">{tech.id}</div>
                    <div className="line-clamp-2 leading-tight">{tech.name}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
