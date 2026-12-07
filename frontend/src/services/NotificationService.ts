import { NotificationAdapter, type NotificationQueryParams } from "../adapters/NotificationAdapter";

export class NotificationService {
  static async getNotifications(params?: NotificationQueryParams) {
    return NotificationAdapter.getNotifications(params);
  }

  static async getNotification(id: string) {
    return NotificationAdapter.getNotification(id);
  }

  static async getSummary() {
    return NotificationAdapter.getSummary();
  }

  static async markAsRead(id: string) {
    return NotificationAdapter.markAsRead(id);
  }
  
  static async markMultipleAsRead(ids: string[]) {
    return NotificationAdapter.markMultipleAsRead(ids);
  }

  static async markAllAsRead() {
    return NotificationAdapter.markAllAsRead();
  }

  static async filterNotifications(filters: Omit<NotificationQueryParams, 'search'>) {
    return NotificationAdapter.getNotifications(filters);
  }

  static async searchNotifications(query: string) {
    return NotificationAdapter.getNotifications({ search: query });
  }
}
