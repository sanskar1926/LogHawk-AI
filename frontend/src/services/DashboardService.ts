import { DashboardAdapter } from "../adapters";

export const DashboardService = {
  getDashboardData: async () => {
    return DashboardAdapter.getDashboardData();
  }
};
