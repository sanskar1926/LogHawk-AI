import { Bot, User, Activity, AlertOctagon, ShieldAlert, BookOpen, Wrench, Search, Zap } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import type { ConversationMessage } from "../types";

export const MessageBubble = ({ message }: { message: ConversationMessage }) => {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex gap-4 justify-end">
        <div className="bg-primary/10 border border-primary/20 text-text rounded-2xl rounded-tr-sm px-4 py-3 max-w-[85%] text-sm leading-relaxed">
          {message.content}
        </div>
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-background border border-border flex items-center justify-center">
          <User className="h-4 w-4 text-secondary-text" />
        </div>
      </div>
    );
  }

  const c = message.structuredContent;
  
  if (!c) {
    // Fallback for raw assistant text if any
    return (
      <div className="flex gap-4">
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
          <Bot className="h-4 w-4 text-primary" />
        </div>
        <div className="bg-white/5 border border-white/5 text-text rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%] text-sm leading-relaxed">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center self-start mt-1 shadow-[0_0_10px_rgba(var(--primary),0.2)]">
        <Bot className="h-4 w-4 text-primary" />
      </div>
      
      <div className="flex-1 space-y-4 max-w-[90%]">
        {/* Summary Card */}
        {c.summary && (
          <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-md">
            <div className="bg-background/50 border-b border-border/50 px-4 py-2 flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-text">Summary</span>
            </div>
            <div className="p-4 text-sm text-text leading-relaxed bg-white/5">
              {c.summary}
            </div>
          </div>
        )}

        {/* Technical Analysis */}
        {c.technicalAnalysis && (
          <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-md">
            <div className="bg-background/50 border-b border-border/50 px-4 py-2 flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-text">Technical Analysis</span>
            </div>
            <div className="p-4 text-sm text-text leading-relaxed font-mono text-[13px] bg-black/40">
              {c.technicalAnalysis}
            </div>
          </div>
        )}
        
        {/* Row for Risk and MITRE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {c.riskAssessment && (
            <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-md">
              <div className="bg-background/50 border-b border-border/50 px-4 py-2 flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 text-destructive" />
                <span className="text-sm font-semibold text-text">Risk Assessment</span>
              </div>
              <div className="p-4 text-sm text-text bg-white/5">
                {c.riskAssessment}
              </div>
            </div>
          )}

          {c.mitreMapping && (
            <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-md">
              <div className="bg-background/50 border-b border-border/50 px-4 py-2 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-warning" />
                <span className="text-sm font-semibold text-text">MITRE Mapping</span>
              </div>
              <div className="p-4 text-sm text-primary font-mono bg-white/5">
                {c.mitreMapping}
              </div>
            </div>
          )}
        </div>

        {/* Indicators and Assets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {c.indicators && c.indicators.length > 0 && (
            <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-md">
              <div className="bg-background/50 border-b border-border/50 px-4 py-2 flex items-center gap-2">
                <Search className="h-4 w-4 text-accent" />
                <span className="text-sm font-semibold text-text">Indicators</span>
              </div>
              <div className="p-4 bg-white/5">
                <ul className="list-disc list-inside text-sm text-text space-y-1">
                  {c.indicators.map((i, idx) => (
                    <li key={idx} className="font-mono text-[13px]">{i}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          
          {c.affectedAssets && c.affectedAssets.length > 0 && (
            <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-md">
              <div className="bg-background/50 border-b border-border/50 px-4 py-2 flex items-center gap-2">
                <Wrench className="h-4 w-4 text-secondary-text" />
                <span className="text-sm font-semibold text-text">Affected Assets</span>
              </div>
              <div className="p-4 bg-white/5 flex flex-wrap gap-2">
                {c.affectedAssets.map((a, idx) => (
                  <Badge key={idx} variant="default">{a}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actionable Steps */}
        {(c.recommendedActions || c.investigationSteps) && (
          <div className="bg-card border border-primary/30 rounded-xl overflow-hidden shadow-md">
            <div className="bg-primary/10 border-b border-primary/20 px-4 py-2 flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Next Steps</span>
            </div>
            <div className="p-4 space-y-4 bg-white/5">
              {c.recommendedActions && c.recommendedActions.length > 0 && (
                <div>
                  <h4 className="text-xs uppercase text-secondary-text font-bold tracking-wider mb-2">Containment</h4>
                  <ul className="space-y-2">
                    {c.recommendedActions.map((a, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-text items-start">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {c.investigationSteps && c.investigationSteps.length > 0 && (
                <div>
                  <h4 className="text-xs uppercase text-secondary-text font-bold tracking-wider mb-2">Investigation</h4>
                  <ul className="space-y-2">
                    {c.investigationSteps.map((a, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-text items-start">
                        <div className="w-1.5 h-1.5 rounded-full bg-secondary-text mt-1.5 flex-shrink-0" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* References */}
        {c.references && c.references.length > 0 && (
          <div className="flex items-center gap-2 mt-4 text-xs text-secondary-text">
            <BookOpen className="h-3.5 w-3.5" />
            <span className="font-semibold uppercase tracking-wider">References:</span>
            {c.references.map((r, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-white/5 rounded-full border border-white/10 hover:text-text cursor-pointer transition-colors">
                {r}
              </span>
            ))}
          </div>
        )}

        <div className="text-[10px] text-secondary-text mt-2 font-mono ml-2">
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};
