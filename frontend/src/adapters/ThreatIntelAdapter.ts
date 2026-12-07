import axios from "axios";
import type { ApiResponse } from "../models";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export const ThreatIntelAdapter = {
  getThreatIntelData: async (): Promise<ApiResponse<any>> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/threat-intel`);
      return response.data;
    } catch (error) {
      console.error("Error fetching threat intel data:", error);
      throw error;
    }
  }
};
