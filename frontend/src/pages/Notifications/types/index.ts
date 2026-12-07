import type { Notification } from "../../../models";

export interface NotificationCenterData {
  summary: {
    total: number;
    critical: number;
    unread: number;
    resolved: number;
  };
  notifications: Notification[];
}
