import { ThreatIntelAdapter } from "../adapters";

export const ThreatIntelService = {
  // Existing getThreats (keeping as mock if it's used elsewhere, otherwise we can update if needed, but phase says "Connect Threat Intelligence Center", which uses getThreatIntelData)
  getThreats: async () => {
    // keeping this as it is if it's required somewhere else, but typically we want to remove mock dependencies.
    // However, I'll update getThreatIntelData to use the real backend.
    return ThreatIntelAdapter.getThreatIntelData();
  },
  
  getThreatIntelData: async () => {
    return ThreatIntelAdapter.getThreatIntelData();
  }
};
