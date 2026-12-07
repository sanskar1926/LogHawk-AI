import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { NotificationService } from "../../services/NotificationService";
import { QueryKeys } from "../../query";
import type { NotificationQueryParams } from "../../adapters/NotificationAdapter";

export function useNotifications(params?: NotificationQueryParams) {
  return useQuery({
    queryKey: [...QueryKeys.NOTIFICATIONS.ALL, params],
    queryFn: () => NotificationService.getNotifications(params),
    refetchInterval: 1500,
  });
}

export function useNotificationSummary() {
  return useQuery({
    queryKey: [...QueryKeys.NOTIFICATIONS.ALL, 'summary'],
    queryFn: () => NotificationService.getSummary(),
    refetchInterval: 1500,
  });
}

export function useNotificationMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: QueryKeys.NOTIFICATIONS.ALL });
  };

  const markAsRead = useMutation({
    mutationFn: (id: string) => NotificationService.markAsRead(id),
    onSuccess: invalidate,
  });

  const markMultipleAsRead = useMutation({
    mutationFn: (ids: string[]) => NotificationService.markMultipleAsRead(ids),
    onSuccess: invalidate,
  });

  const markAllAsRead = useMutation({
    mutationFn: () => NotificationService.markAllAsRead(),
    onSuccess: invalidate,
  });

  return {
    markAsRead,
    markMultipleAsRead,
    markAllAsRead
  };
}
