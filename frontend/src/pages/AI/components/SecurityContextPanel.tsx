import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Shield, Target, Server, Clock, AlertTriangle, Fingerprint } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import type { SecurityContext } from "../types";

export const SecurityContextPanel = ({ context }: { context?: SecurityContext }) => {
  return (
    <Card className="h-[calc(100vh-8rem)] flex flex-col border-border/50 animate-in fade-in duration-500 slide-in-from-right-4">
      <CardHeader className="p-4 border-b border-border/50 flex-shrink-0">
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          Security Context
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-6">
        {!context ? (
          <div className="text-center text-sm text-secondary-text mt-8 flex flex-col items-center gap-2">
            <Shield className="h-8 w-8 text-border" />
            <p>No active security context.</p>
            <p className="text-xs">Context will be loaded automatically when investigating specific alerts.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-xs text-secondary-text uppercase tracking-wider mb-1">Incident</div>
                  <div className="font-mono text-sm text-text font-medium">{context.incidentId || 'Unknown'}</div>
                </div>
                {context.severity && (
                  <Badge variant={context.severity as any} className="uppercase px-2 py-0.5 text-[10px]">
                    {context.severity}
                  </Badge>
                )}
              </div>

              {context.status && (
                <div className="flex items-center justify-between py-2 border-b border-border/50">
                  <span className="text-xs text-secondary-text">Status</span>
                  <span className="text-sm font-medium text-warning">{context.status}</span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="text-xs uppercase text-secondary-text font-semibold tracking-wider">Analysis Data</h4>
              
              {context.mitreTechnique && (
                <div className="bg-white/5 rounded-lg p-3 flex gap-3 items-start border border-white/5 hover:border-primary/20 transition-colors">
                  <Target className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-secondary-text mb-0.5">MITRE Technique</div>
                    <div className="text-sm text-text font-medium">{context.mitreTechnique}</div>
                  </div>
                </div>
              )}

              {context.asset && (
                <div className="bg-white/5 rounded-lg p-3 flex gap-3 items-start border border-white/5 hover:border-primary/20 transition-colors">
                  <Server className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-secondary-text mb-0.5">Affected Asset</div>
                    <div className="text-sm text-text font-mono">{context.asset}</div>
                  </div>
                </div>
              )}

              {context.relatedIoc && (
                <div className="bg-white/5 rounded-lg p-3 flex gap-3 items-start border border-white/5 hover:border-primary/20 transition-colors">
                  <Fingerprint className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-secondary-text mb-0.5">Related IOC</div>
                    <div className="text-sm text-text font-mono">{context.relatedIoc}</div>
                  </div>
                </div>
              )}

              {context.detectionTime && (
                <div className="bg-white/5 rounded-lg p-3 flex gap-3 items-start border border-white/5 hover:border-primary/20 transition-colors">
                  <Clock className="h-4 w-4 text-secondary-text flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-secondary-text mb-0.5">Detection Time</div>
                    <div className="text-sm text-text font-mono">{new Date(context.detectionTime).toLocaleString()}</div>
                  </div>
                </div>
              )}
            </div>

            {context.recommendedAction && (
              <div className="mt-6 bg-primary/10 border border-primary/20 rounded-lg p-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                <div className="flex gap-2 items-center mb-2">
                  <AlertTriangle className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">Playbook Action</span>
                </div>
                <div className="text-sm text-text">
                  {context.recommendedAction}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
