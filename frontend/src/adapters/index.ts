import type {
  Threat, 
  MITRETechnique, 
  Settings,
  ApiResponse
} from "../models";


import { mockInvestigationData } from "../pages/Investigation/mock/investigation.mock";
export { DashboardAdapter } from "./DashboardAdapter";
export { ThreatIntelAdapter } from "./ThreatIntelAdapter";
export { MITREAdapter } from "./MITREAdapter";
export { NotificationAdapter } from "./NotificationAdapter";

export const MockAdapter = {

  getThreatIntel: async (): Promise<ApiResponse<Threat[]>> => {
    return Promise.resolve({
      success: true,
      data: []
    });
  },

  getMITRETechniques: async (): Promise<ApiResponse<MITRETechnique[]>> => {
    return Promise.resolve({
      success: true,
      data: []
    });
  },



  getInvestigationData: async () => {
    return Promise.resolve({
      success: true,
      data: mockInvestigationData
    });
  },

  getSettings: async (): Promise<ApiResponse<Settings>> => {
    return Promise.resolve({
      success: true,
      data: {
        id: "sys-settings",
        theme: "system",
        retentionDays: 90,
        logLevel: "info",
        alertingEnabled: true
      }
    });
  }
};
