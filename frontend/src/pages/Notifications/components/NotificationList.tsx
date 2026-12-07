import { Card, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { MoreHorizontal, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import type { Notification, Pagination } from "../../../models";
import type { NotificationQueryParams } from "../../../adapters/NotificationAdapter";
import { useState } from "react";

interface Props {
  notifications: Notification[];
  pagination: Pagination;
  params: NotificationQueryParams;
  onChangeParams: (params: Partial<NotificationQueryParams>) => void;
  onSelect: (notification: Notification) => void;
  onMarkMultipleRead: (ids: string[]) => void;
}

export const NotificationList = ({ notifications, pagination, params, onChangeParams, onSelect, onMarkMultipleRead }: Props) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelectAll = () => {
    if (selectedIds.size === notifications.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(notifications.map(n => n.id)));
    }
  };

  const toggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleMarkSelectedRead = () => {
    if (selectedIds.size > 0) {
      onMarkMultipleRead(Array.from(selectedIds));
      setSelectedIds(new Set());
    }
  };

  return (
    <Card className="animate-in fade-in duration-500 delay-300">
      <CardContent className="p-0 flex flex-col h-full">
        {selectedIds.size > 0 && (
          <div className="bg-primary/10 border-b border-primary/20 p-2 px-4 flex items-center justify-between">
            <span className="text-sm font-medium text-primary">{selectedIds.size} selected</span>
            <button 
              onClick={handleMarkSelectedRead}
              className="flex items-center gap-1 text-sm text-primary hover:text-primary-foreground hover:bg-primary px-3 py-1.5 rounded transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" /> Mark as Read
            </button>
          </div>
        )}
        
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-secondary-text uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-4 py-3 font-medium w-10">
                  <input 
                    type="checkbox" 
                    checked={notifications.length > 0 && selectedIds.size === notifications.length}
                    onChange={toggleSelectAll}
                    className="rounded border-border bg-background text-primary focus:ring-primary focus:ring-offset-background cursor-pointer" 
                  />
                </th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">
                  <div className="flex items-center gap-2">
                    Time
                    <select 
                      className="bg-transparent border-none text-xs outline-none cursor-pointer hover:text-text"
                      value={params.sortBy}
                      onChange={(e) => onChangeParams({ sortBy: e.target.value as any })}
                    >
                      <option value="newest">Newest</option>
                      <option value="oldest">Oldest</option>
                      <option value="severity">Severity</option>
                    </select>
                  </div>
                </th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {notifications.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-secondary-text">
                    No notifications match your filters.
                  </td>
                </tr>
              ) : (
                notifications.map((notif) => (
                  <tr 
                    key={notif.id} 
                    onClick={() => onSelect(notif)}
                    className={`group cursor-pointer transition-colors ${notif.read ? 'hover:bg-white/5 bg-transparent' : 'bg-primary/5 hover:bg-primary/10'}`}
                  >
                    <td className="px-4 py-3" onClick={(e) => toggleSelect(notif.id, e)}>
                      <input 
                        type="checkbox" 
                        checked={selectedIds.has(notif.id)}
                        readOnly
                        className="rounded border-border bg-background text-primary focus:ring-primary focus:ring-offset-background cursor-pointer" 
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {!notif.read && <span className="w-2 h-2 rounded-full bg-primary" />}
                        <span className={`font-medium ${notif.read ? 'text-text' : 'text-primary'}`}>{notif.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={notif.severity === 'critical' ? 'critical' : notif.severity === 'high' ? 'high' : notif.severity === 'medium' ? 'medium' : 'low'}>
                        {notif.severity}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-secondary-text">{notif.category}</td>
                    <td className="px-4 py-3 text-secondary-text">{notif.source}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs ${notif.status === 'Resolved' ? 'text-success' : notif.status === 'Investigating' ? 'text-warning' : 'text-text'}`}>
                        {notif.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-secondary-text text-xs font-mono">
                      {new Date(notif.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <button className="p-1.5 rounded text-secondary-text hover:text-text hover:bg-white/10 transition-colors">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-border/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm text-secondary-text">
            Showing <span className="font-medium text-text">{(pagination.page - 1) * pagination.limit + (notifications.length > 0 ? 1 : 0)}</span> to <span className="font-medium text-text">{(pagination.page - 1) * pagination.limit + notifications.length}</span> of <span className="font-medium text-text">{pagination.total}</span> notifications
          </div>
          <div className="flex items-center gap-4">
            <select 
              value={pagination.limit}
              onChange={(e) => onChangeParams({ limit: Number(e.target.value) })}
              className="bg-background border border-border rounded-md px-2 py-1 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="5">5 per page</option>
              <option value="10">10 per page</option>
              <option value="20">20 per page</option>
              <option value="50">50 per page</option>
            </select>
            
            <div className="flex items-center gap-1">
              <button 
                onClick={() => onChangeParams({ page: Math.max(1, pagination.page - 1) })}
                disabled={pagination.page <= 1}
                className="p-1 rounded-md hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="text-sm font-medium px-2">Page {pagination.page} of {pagination.totalPages}</span>
              <button 
                onClick={() => onChangeParams({ page: Math.min(pagination.totalPages, pagination.page + 1) })}
                disabled={pagination.page >= pagination.totalPages}
                className="p-1 rounded-md hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
