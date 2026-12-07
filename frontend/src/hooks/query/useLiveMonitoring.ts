import { useQuery } from "@tanstack/react-query";
import { LiveMonitoringService } from "../../services/LiveMonitoringService";
import { QueryKeys } from "../../query";

export const useLiveMonitoring = () => {
  return useQuery({
    queryKey: QueryKeys.LIVE_MONITORING.DATA,
    queryFn: () => LiveMonitoringService.getLiveMonitoringData(),
    refetchInterval: 1500, // Live real-time polling every 1.5 seconds
  });
};
