import { Card, CardContent } from "../../../components/ui/Card";
import { Search, X, CheckCircle2 } from "lucide-react";
import type { NotificationQueryParams } from "../../../adapters/NotificationAdapter";

interface Props {
  params: NotificationQueryParams;
  onChange: (params: Partial<NotificationQueryParams>) => void;
  onClear: () => void;
  onMarkAllRead: () => void;
}

export const NotificationFilters = ({ params, onChange, onClear, onMarkAllRead }: Props) => {
  return (
    <Card className="mb-4 animate-in fade-in duration-500 delay-200">
      <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between border-b border-border/50 bg-white/5">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-text" />
          <input 
            type="text" 
            placeholder="Search notifications..." 
            value={params.search}
            onChange={(e) => onChange({ search: e.target.value })}
            className="w-full bg-background border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-text placeholder:text-secondary-text transition-colors"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select 
            value={params.severity}
            onChange={(e) => onChange({ severity: e.target.value })}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          
          <select 
            value={params.status}
            onChange={(e) => onChange({ status: e.target.value })}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Status</option>
            <option value="Open">Open</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select 
            value={params.readState}
            onChange={(e) => onChange({ readState: e.target.value })}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">Read / Unread</option>
            <option value="unread">Unread Only</option>
            <option value="read">Read Only</option>
          </select>

          <select 
            value={params.timeRange}
            onChange={(e) => onChange({ timeRange: e.target.value })}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Time</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <button 
            onClick={onClear}
            className="flex items-center gap-1 bg-transparent px-3 py-2 text-sm text-secondary-text hover:text-text transition-colors"
          >
            <X className="h-4 w-4" /> Clear
          </button>

          <button 
            onClick={onMarkAllRead}
            className="flex items-center gap-1 bg-primary/10 border border-primary/20 px-3 py-2 rounded-md text-sm text-primary hover:bg-primary/20 transition-colors ml-2"
          >
            <CheckCircle2 className="h-4 w-4" /> Mark All Read
          </button>
        </div>
      </CardContent>
    </Card>
  );
};
