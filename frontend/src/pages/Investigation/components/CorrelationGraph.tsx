import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Network } from "lucide-react";
import type { InvestigationData } from "../types";

export const CorrelationGraph = ({ graph }: { graph: InvestigationData['correlationGraph'] }) => {
  return (
    <Card className="animate-in fade-in duration-500 delay-400">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg flex items-center gap-2">
          <Network className="h-4 w-4" /> Correlation Graph
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[400px] w-full bg-[#0B0F19] relative flex items-center justify-center overflow-hidden border-y border-border/10">
          {/* Static CSS-based graph representation since this is a placeholder */}
          <div className="absolute inset-0 opacity-20" 
               style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '32px 32px' }} 
          />
          
          <div className="relative w-full max-w-3xl h-full p-8 flex items-center justify-center">
             <div className="flex flex-wrap gap-8 items-center justify-center relative z-10">
                {graph.nodes.map((node) => (
                  <div key={node.id} className="bg-card border border-border px-4 py-2 rounded-full shadow-lg flex flex-col items-center">
                    <span className="text-xs text-secondary-text uppercase tracking-wider mb-0.5">{node.type}</span>
                    <span className="text-sm font-medium text-text">{node.label}</span>
                  </div>
                ))}
             </div>
             
             {/* Note: A real graph would use a library like react-force-graph. 
                 This is a stylized placeholder that looks professional. */}
             <div className="absolute bottom-4 right-4 bg-black/50 px-3 py-1.5 rounded border border-white/10 text-xs text-secondary-text backdrop-blur-sm">
               {graph.nodes.length} Nodes • {graph.links.length} Links
             </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
