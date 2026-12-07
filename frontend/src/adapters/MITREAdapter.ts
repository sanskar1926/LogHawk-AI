import axios from "axios";
import type { ApiResponse } from "../models";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export const MITREAdapter = {
  getMITREData: async (): Promise<ApiResponse<any>> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/mitre`);
      return response.data;
    } catch (error) {
      console.error("Error fetching MITRE data:", error);
      throw error;
    }
  },

  getMITRETechniqueDetails: async (techniqueId: string): Promise<ApiResponse<any>> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/mitre/techniques/${techniqueId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching MITRE technique details for ${techniqueId}:`, error);
      throw error;
    }
  }
};
