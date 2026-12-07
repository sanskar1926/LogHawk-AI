import axios from "axios";
import type { Notification, PaginatedResponse, ApiResponse } from "../models";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export interface NotificationQueryParams {
  search?: string;
  severity?: string;
  category?: string;
  status?: string;
  timeRange?: string; // We can ignore timeRange or add support later in backend
  readState?: string;
  sortBy?: "newest" | "oldest" | "severity";
  page?: number;
  limit?: number;
}

export const NotificationAdapter = {
  getNotifications: async (params?: NotificationQueryParams): Promise<PaginatedResponse<Notification>> => {
    try {
      // Backend expects: page, pageSize, search, severity, status
      // We map readState -> status if needed, though the UI may send readState. Let's map readState to status if it's "read" or "unread"
      
      const queryParams: Record<string, any> = {
        page: params?.page || 1,
        pageSize: params?.limit || 10,
      };

      if (params?.search) queryParams.search = params.search;
      if (params?.severity && params.severity !== 'all') queryParams.severity = params.severity;
      
      // If UI sends readState, backend handles "status" as read/unread in our current API design
      if (params?.readState && params.readState !== 'all') {
         queryParams.status = params.readState;
      } else if (params?.status && params.status !== 'all') {
         queryParams.status = params.status;
      }
      
      const response = await axios.get(`${API_BASE_URL}/notifications`, { params: queryParams });
      
      // Map backend response structure to expected paginated response structure
      // Our backend returns { success, data: { summary, notifications, pagination } }
      // PaginatedResponse expects: success, data, pagination
      return {
        success: response.data.success,
        data: response.data.data.notifications,
        pagination: {
          page: response.data.data.pagination.page,
          limit: response.data.data.pagination.pageSize,
          total: response.data.data.pagination.total,
          totalPages: response.data.data.pagination.totalPages,
        }
      };
    } catch (error) {
      console.error("Error fetching notifications:", error);
      throw error;
    }
  },

  getNotification: async (id: string): Promise<ApiResponse<Notification | undefined>> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/notifications/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching notification ${id}:`, error);
      throw error;
    }
  },

  markAsRead: async (id: string): Promise<ApiResponse<boolean>> => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/notifications/${id}/read`);
      return response.data;
    } catch (error) {
      console.error(`Error marking notification ${id} as read:`, error);
      throw error;
    }
  },
  
  markMultipleAsRead: async (ids: string[]): Promise<ApiResponse<boolean>> => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/notifications/read`, { notificationIds: ids });
      return response.data;
    } catch (error) {
      console.error(`Error marking multiple notifications as read:`, error);
      throw error;
    }
  },

  markAllAsRead: async (): Promise<ApiResponse<boolean>> => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/notifications/read/all`);
      return response.data;
    } catch (error) {
      console.error(`Error marking all notifications as read:`, error);
      throw error;
    }
  },
  
  getSummary: async () => {
    try {
      // Just hit the main list endpoint which includes summary
      const response = await axios.get(`${API_BASE_URL}/notifications`, { params: { page: 1, pageSize: 1 } });
      return {
        success: response.data.success,
        data: response.data.data.summary
      };
    } catch (error) {
      console.error("Error fetching notification summary:", error);
      throw error;
    }
  }
};
