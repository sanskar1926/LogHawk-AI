import { useQuery } from "@tanstack/react-query";
import { ThreatIntelService } from "../../services/ThreatIntelService";
import { QueryKeys } from "../../query";

export const useThreatIntelData = () => {
  return useQuery({
    queryKey: QueryKeys.THREAT_INTEL.LIST, // Reuse existing or define new
    queryFn: () => ThreatIntelService.getThreatIntelData(),
    refetchInterval: 30000, // 30 seconds
  });
};
