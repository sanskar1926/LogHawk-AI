import axios from "axios";
import type { InvestigationData } from "../pages/Investigation/types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export class InvestigationService {
  static async getInvestigationData(): Promise<{ success: boolean; data: InvestigationData }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/investigation/overview`);
      return response.data;
    } catch (error) {
      console.error("Error fetching investigation data:", error);
      throw error;
    }
  }
}
