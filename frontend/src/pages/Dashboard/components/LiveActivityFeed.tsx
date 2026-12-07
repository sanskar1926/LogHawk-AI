import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { useDashboard } from "../../../hooks/query/useDashboard";
import { ScrollableArea } from "../../../components/ui/utility";
import { TimelineItem } from "../../../components/ui/data-display";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export const LiveActivityFeed = () => {
  const { data, isLoading } = useDashboard();
  const navigate = useNavigate();
  if (isLoading || !data) return null;
  const mockLiveActivity = data.liveActivity;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
            </span>
            Live Activity
          </CardTitle>
          <button 
            onClick={() => navigate("/live")}
            className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-0.5 transition-colors group"
          >
            Live Stream
            <ArrowUpRight className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollableArea maxHeight="400px" className="p-4">
          <div className="space-y-1">
            {mockLiveActivity.map((activity, index) => (
              <div 
                key={activity.id}
                onClick={() => navigate("/live")}
                className="cursor-pointer hover:bg-sidebar/50 rounded-md transition-colors p-1"
                title="Click to view live stream"
              >
                <TimelineItem 
                  time={activity.time}
                  title={activity.title}
                  isLast={index === mockLiveActivity.length - 1}
                  description={`${activity.sourceIp} → ${activity.target}`}
                  className="animate-in slide-in-from-right-4 fade-in duration-500"
                  style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
                />
              </div>
            ))}
          </div>
        </ScrollableArea>
      </CardContent>
    </Card>
  );
};

