import { useState } from "react";
import { PageContainer } from "../../layout/PageContainer";
import { useLiveMonitoring } from "../../hooks/query/useLiveMonitoring";
import { TopSummary } from "./components/TopSummary";
import { LiveMetricCards } from "./components/LiveMetricCards";
import { RealTimeEventTable } from "./components/RealTimeEventTable";
import { RawLogStream } from "./components/RawLogStream";
import { EventDetailsDrawer } from "./components/EventDetailsDrawer";
import { SOCAnalytics } from "./components/SOCAnalytics";
import { SidebarWidgets } from "./components/SidebarWidgets";
import { Loader2, AlertCircle, ShieldAlert, Terminal } from "lucide-react";

export default function LiveMonitoring() {
  const { data: response, isLoading, isError } = useLiveMonitoring();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"split" | "detections" | "raw">("split");

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageContainer>
    );
  }

  if (isError || !response?.data) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center h-[60vh] text-destructive">
          <AlertCircle className="h-12 w-12 mb-4 opacity-80" />
          <h2 className="text-xl font-bold">Failed to connect to event stream</h2>
          <p className="text-secondary-text mt-2">Please check your connection and try again.</p>
        </div>
      </PageContainer>
    );
  }

  const data = response.data;
  
  const selectedEvent = selectedEventId 
    ? data.events.find((e: any) => e.id === selectedEventId) || null
    : null;

  return (
    <PageContainer>
      <TopSummary data={data.topSummary} />
      
      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <LiveMetricCards data={data.metrics} />
          
          {/* Stream Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2 mb-4 border-b border-border/50 pb-2">
            <button
              onClick={() => setActiveTab("split")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === "split"
                  ? "bg-primary/20 text-primary border border-primary/40 font-semibold shadow-sm"
                  : "text-secondary-text hover:text-text hover:bg-white/5"
              }`}
            >
              <Terminal className="h-3.5 w-3.5 text-primary" />
              <span>Live Split View (Alerts + Raw Stream)</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            </button>
            <button
              onClick={() => setActiveTab("detections")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === "detections"
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-secondary-text hover:text-text hover:bg-white/5"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>SIEM Incident Detections</span>
              <span className="bg-primary/20 text-primary px-1.5 py-0.2 rounded-full text-[10px] font-mono">
                {data.events.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("raw")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === "raw"
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-secondary-text hover:text-text hover:bg-white/5"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Live Ingested Raw Logs Only</span>
            </button>
          </div>

          {activeTab === "split" ? (
            <div className="space-y-6">
              <div onClick={(e) => {
                const target = e.target as HTMLElement;
                const row = target.closest('tr');
                if (row && row.hasAttribute('data-id')) {
                  setSelectedEventId(row.getAttribute('data-id'));
                }
              }}>
                <RealTimeEventTable data={data.events} />
              </div>
              <RawLogStream />
            </div>
          ) : activeTab === "detections" ? (
            <div onClick={(e) => {
              const target = e.target as HTMLElement;
              const row = target.closest('tr');
              if (row && row.hasAttribute('data-id')) {
                setSelectedEventId(row.getAttribute('data-id'));
              }
            }}>
              <RealTimeEventTable data={data.events} />
            </div>
          ) : (
            <RawLogStream />
          )}

          <SOCAnalytics data={data.analytics} />
        </div>

        <div className="w-full xl:w-80 flex-shrink-0">
          <div className="sticky top-6">
            <SidebarWidgets data={data.sidebar} />
          </div>
        </div>
      </div>

      <EventDetailsDrawer 
        event={selectedEvent}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEventId(null)}
      />
    </PageContainer>
  );
}
