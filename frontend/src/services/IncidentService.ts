import { IncidentAdapter } from "../adapters/IncidentAdapter";

export const IncidentService = {
  getIncidents: async (page = 1, pageSize = 20, search?: string, severity?: string, status?: string) => {
    return IncidentAdapter.getIncidents(page, pageSize, search, severity, status);
  }
};
