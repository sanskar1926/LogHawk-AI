import { MITREAdapter } from "../adapters";

export const MITREService = {
  getTechniques: async () => {
    // Keep this if still used, otherwise let it return the same format or adjust if needed.
    // The previous mock was MockAdapter.getMITRETechniques() returning ApiResponse<MITRETechnique[]>
    // I can leave it or remove it if not used. I'll just redirect to an empty list or map from real data if needed.
    return { success: true, data: [] };
  },

  getMITREData: async () => {
    return MITREAdapter.getMITREData();
  }
};
