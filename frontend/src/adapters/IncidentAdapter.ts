import axios from "axios";
import type { PaginatedResponse, Incident, ApiResponse } from "../models";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export const IncidentAdapter = {
  getIncidents: async (
    page: number = 1,
    pageSize: number = 20,
    search?: string,
    severity?: string,
    status?: string,
    attackType?: string,
    sortBy: string = "timestamp",
    sortOrder: string = "desc"
  ): Promise<PaginatedResponse<Incident>> => {
    
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
      sortBy,
      sortOrder
    });

    if (search) params.append("search", search);
    if (severity) params.append("severity", severity);
    if (status) params.append("status", status);
    if (attackType) params.append("attackType", attackType);

    const response = await axios.get(`${API_BASE_URL}/incidents?${params.toString()}`);
    return response.data;
  },

  getIncident: async (id: string): Promise<ApiResponse<Incident>> => {
    const response = await axios.get(`${API_BASE_URL}/incidents/${id}`);
    return response.data;
  }
};
