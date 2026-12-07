import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { FileText, ShieldAlert, Image, Paperclip, TerminalSquare } from "lucide-react";
import type { InvestigationData } from "../types";

export const EvidencePanel = ({ evidence }: { evidence: InvestigationData['evidence'] }) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'Log': return <TerminalSquare className="h-4 w-4" />;
      case 'IOC': return <ShieldAlert className="h-4 w-4" />;
      case 'Screenshot': return <Image className="h-4 w-4" />;
      case 'Attachment': return <Paperclip className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <Card className="animate-in fade-in duration-500 delay-200">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg flex items-center gap-2">
          Evidence Panel
          <Badge variant="default">{evidence.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/50 max-h-[600px] overflow-y-auto">
          {evidence.map((item) => (
            <div key={item.id} className="p-4 hover:bg-white/5 transition-colors group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-white/10 rounded text-secondary-text">
                    {getIcon(item.type)}
                  </span>
                  <span className="font-medium text-text">{item.title}</span>
                  {item.isKeyEvidence && (
                    <Badge variant="critical">Key Evidence</Badge>
                  )}
                </div>
                <span className="text-xs text-secondary-text font-mono">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="mt-3 bg-black/40 p-3 rounded-md border border-white/5 font-mono text-xs text-secondary-text whitespace-pre-wrap leading-relaxed">
                {item.content}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
