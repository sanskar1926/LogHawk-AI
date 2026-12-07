import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Activity } from "lucide-react";
import type { InvestigationData } from "../types";

export const InvestigationTimeline = ({ timeline }: { timeline: InvestigationData['timeline'] }) => {
  return (
    <Card className="animate-in fade-in duration-500 delay-300">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="h-4 w-4" /> Activity Timeline
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-border/50 before:via-border before:to-transparent">
          {timeline.map((event) => (
            <div key={event.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-primary bg-background shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ml-3.5 md:ml-0 z-10" />
              <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] bg-white/5 p-4 rounded-md border border-white/5 hover:border-white/10 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-text text-sm">{event.title}</span>
                  <span className="font-mono text-xs text-secondary-text">{new Date(event.time).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm text-secondary-text mb-2 leading-relaxed">
                  {event.description}
                </p>
                <div className="text-xs text-secondary-text flex justify-between">
                  <span>Type: <span className="text-text">{event.type}</span></span>
                  <span>Actor: <span className="text-text">{event.actor}</span></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
