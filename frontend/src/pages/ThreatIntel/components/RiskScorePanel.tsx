import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { AlertTriangle } from "lucide-react";

export const RiskScorePanel = () => {
  return (
    <Card className="h-full bg-card/80 border-border/50 animate-in fade-in duration-700 delay-600">
      <CardHeader className="border-b border-border/50 pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Threat Index
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 flex flex-col items-center justify-center">
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Animated rings for visual effect */}
          <div className="absolute inset-0 rounded-full border-4 border-destructive/20 animate-[ping_3s_ease-in-out_infinite]" />
          <div className="absolute inset-2 rounded-full border-4 border-destructive/40 animate-[spin_10s_linear_infinite]" style={{ borderTopColor: 'transparent', borderLeftColor: 'transparent' }} />
          <div className="absolute inset-4 rounded-full border-4 border-destructive/60 animate-[spin_15s_linear_infinite_reverse]" style={{ borderBottomColor: 'transparent', borderRightColor: 'transparent' }} />
          
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-background border-4 border-destructive shadow-[0_0_30px_rgba(239,68,68,0.3)] z-10">
            <span className="text-5xl font-black text-destructive tracking-tighter">8.4</span>
            <span className="text-xs text-secondary-text font-bold uppercase mt-1">Critical</span>
          </div>
        </div>
        
        <p className="mt-8 text-center text-sm text-secondary-text max-w-xs leading-relaxed">
          The global threat index indicates a severe risk level. Sustained attacks observed targeting public-facing infrastructure.
        </p>
      </CardContent>
    </Card>
  );
};
