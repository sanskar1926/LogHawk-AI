import { useState } from "react";
import { useNotifications, useNotificationSummary, useNotificationMutations } from "../../hooks/query/useNotifications";
import { NotificationHeader } from "./components/NotificationHeader";
import { NotificationMetrics } from "./components/NotificationMetrics";
import { NotificationFilters } from "./components/NotificationFilters";
import { NotificationList } from "./components/NotificationList";
import { NotificationDrawer } from "./components/NotificationDrawer";
import { RightPanel } from "./components/RightPanel";
import { PageContainer } from "../../layout/PageContainer";
import type { Notification } from "../../models";
import type { NotificationQueryParams } from "../../adapters/NotificationAdapter";

export default function NotificationsPage() {
  const [params, setParams] = useState<NotificationQueryParams>({
    page: 1,
    limit: 10,
    sortBy: "newest",
    search: "",
    severity: "all",
    status: "all",
    category: "all",
    timeRange: "all",
    readState: "all",
  });

  const { data: listResponse, isLoading: listLoading, isError: listError } = useNotifications(params);
  const { data: summaryResponse, isLoading: summaryLoading } = useNotificationSummary();
  const { markMultipleAsRead, markAllAsRead } = useNotificationMutations();

  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  if (listLoading || summaryLoading) {
    return (
      <PageContainer>
        <div className="flex h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </PageContainer>
    );
  }

  if (listError || !listResponse?.data || !summaryResponse?.data) {
    return (
      <PageContainer>
        <div className="flex h-[50vh] items-center justify-center text-destructive">
          Error loading notifications.
        </div>
      </PageContainer>
    );
  }

  const notifications = listResponse.data;
  const pagination = listResponse.pagination;
  const summary = summaryResponse.data;

  const handleParamChange = (newParams: Partial<NotificationQueryParams>) => {
    setParams(prev => ({ ...prev, ...newParams, page: newParams.page || 1 }));
  };

  const handleClearFilters = () => {
    setParams({
      page: 1,
      limit: 10,
      sortBy: "newest",
      search: "",
      severity: "all",
      status: "all",
      category: "all",
      timeRange: "all",
      readState: "all",
    });
  };

  return (
    <PageContainer>
      <NotificationHeader />
      
      <NotificationMetrics summary={summary} />

      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <NotificationFilters 
            params={params} 
            onChange={handleParamChange} 
            onClear={handleClearFilters}
            onMarkAllRead={() => markAllAsRead.mutate()}
          />
          <NotificationList 
            notifications={notifications} 
            pagination={pagination!}
            params={params}
            onChangeParams={handleParamChange}
            onSelect={setSelectedNotification} 
            onMarkMultipleRead={(ids) => markMultipleAsRead.mutate(ids)}
          />
        </div>
        
        <div className="w-full xl:w-80 shrink-0">
          <RightPanel notifications={notifications} />
        </div>
      </div>

      <NotificationDrawer 
        notification={selectedNotification} 
        isOpen={!!selectedNotification} 
        onClose={() => setSelectedNotification(null)} 
      />
    </PageContainer>
  );
}
